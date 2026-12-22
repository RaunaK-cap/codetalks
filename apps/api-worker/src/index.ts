import { DurableObject } from "cloudflare:workers";

/*
 * The door to the API on Cloudflare. Requests to /api/* go through one Durable Object, which starts
 * the Express container when needed, waits until it answers, and forwards the request.
 */

const PORT = 4000; // set in apps/api/Dockerfile
const SLEEP_AFTER_MS = 10 * 60_000; // without requests; longer than any background job
const READY_TIMEOUT_MS = 30_000;
const START_ATTEMPTS = 3;
const STOP_TIMEOUT_MS = 15_000; // the API needs up to 8s to finish its jobs

// Settings with a default or an off switch in apps/api/lib/env.ts. Passed on only when set.
type OptionalSettings = Partial<
  Record<
    | "GITHUB_CLIENT_ID"
    | "GITHUB_CLIENT_SECRET"
    | "GOOGLE_CLIENT_ID"
    | "GOOGLE_CLIENT_SECRET"
    | "GITHUB_TOKEN"
    | "OPENAI_MODEL"
    | "CALL_MINUTES_PER_DAY"
    | "PREPARES_PER_USER_PER_DAY"
    | "OPEN_INTERVIEWS_PER_USER",
    string
  >
>;

function containerEnv(env: Env & OptionalSettings): Record<string, string> {
  const settings: Record<string, string | undefined> = {
    TRUST_PROXY: "1", // this Worker, which sets X-Forwarded-For below
    WEB_ORIGIN: env.WEB_ORIGIN,
    BETTER_AUTH_URL: env.BETTER_AUTH_URL,
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
    DATABASE_URL: env.DATABASE_URL,
    OPENAI_API_KEY: env.OPENAI_API_KEY,
    FISH_API_KEY: env.FISH_API_KEY,
    FISH_AGENT_ID: env.FISH_AGENT_ID,
    GITHUB_CLIENT_ID: env.GITHUB_CLIENT_ID,
    GITHUB_CLIENT_SECRET: env.GITHUB_CLIENT_SECRET,
    GOOGLE_CLIENT_ID: env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: env.GOOGLE_CLIENT_SECRET,
    GITHUB_TOKEN: env.GITHUB_TOKEN,
    OPENAI_MODEL: env.OPENAI_MODEL,
    CALL_MINUTES_PER_DAY: env.CALL_MINUTES_PER_DAY,
    PREPARES_PER_USER_PER_DAY: env.PREPARES_PER_USER_PER_DAY,
    OPEN_INTERVIEWS_PER_USER: env.OPEN_INTERVIEWS_PER_USER,
  };
  return Object.fromEntries(Object.entries(settings).filter((e): e is [string, string] => !!e[1]));
}

export class ApiContainer extends DurableObject<Env> {
  private starting: Promise<void> | undefined;
  private checked = false; // running, answering, and on this version

  async fetch(request: Request): Promise<Response> {
    await this.ready();
    try {
      return await this.forward(request);
    } catch (error) {
      this.checked = false; // the container may have just died, so look again before the next request
      // Reading twice is harmless. Repeating a write might not be, so the browser gets an error instead.
      if (request.method !== "GET" && request.method !== "HEAD") throw error;
      await this.ready();
      return this.forward(request);
    }
  }

  private async ready() {
    if (this.checked && this.ctx.container!.running) return;
    // Requests that arrive while the container starts all wait for the same start.
    this.starting ??= this.ensureRunning().finally(() => (this.starting = undefined));
    await this.starting;
  }

  private forward(request: Request) {
    const url = new URL(request.url);
    return this.ctx.container!.getTcpPort(PORT).fetch(new Request(`http://container${url.pathname}${url.search}`, request));
  }

  private async ensureRunning() {
    const container = this.ctx.container!;
    const version = this.env.VERSION.id;

    // A running container keeps its old code and secrets after a deploy until it is replaced.
    if (container.running && (await container.inspect())?.labels.version !== version) await this.stop();

    // A start can fail while the previous container is still being cleaned up, so try a few times.
    for (let attempt = 1; ; attempt++) {
      if (!container.running) this.start(version);
      try {
        await container.setInactivityTimeout(SLEEP_AFTER_MS);
        await this.waitUntilReady();
        this.checked = true;
        return;
      } catch (error) {
        if (attempt === START_ATTEMPTS) throw error;
        await scheduler.wait(1_000);
      }
    }
  }

  private start(version: string) {
    const container = this.ctx.container!;
    container.start({
      image: container.images!.api!,
      instance: { vcpu: 0.5, memoryMib: 512, diskMb: 2000 },
      enableInternet: true, // Neon, OpenAI, Fish Audio, GitHub
      env: containerEnv(this.env),
      labels: { version },
    });
    container.monitor().then(
      () => console.log("API container stopped"),
      (error) => console.error("API container crashed:", error),
    );
  }

  // Asks nicely first, so the API can hand its background jobs back (apps/api/index.ts).
  private async stop() {
    const container = this.ctx.container!;
    container.signal(15);
    const deadline = Date.now() + STOP_TIMEOUT_MS;
    while (container.running && Date.now() < deadline) await scheduler.wait(100);
    if (container.running) await container.destroy();
  }

  private async waitUntilReady() {
    const port = this.ctx.container!.getTcpPort(PORT);
    const deadline = Date.now() + READY_TIMEOUT_MS;
    while (Date.now() < deadline) {
      try {
        const res = await port.fetch("http://container/api/health", { signal: AbortSignal.timeout(2_000) });
        await res.body?.cancel();
        if (res.ok) return;
      } catch {
        // Not listening yet.
      }
      if (!this.ctx.container!.running) break; // it exited, usually over a bad setting; see its logs
      await scheduler.wait(200);
    }
    throw new Error("The API container didn't start.");
  }
}

export default {
  async fetch(request, env) {
    // Rate limits and sign-in protection count per IP, so send the one address Cloudflare vouches for
    // and drop whatever the client put in this header.
    const forwarded = new Request(request);
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) forwarded.headers.set("X-Forwarded-For", ip);
    else forwarded.headers.delete("X-Forwarded-For");

    try {
      // Always the same object, so one container. "enam" is eastern North America, near the Neon database.
      return await env.API.get(env.API.idFromName("api"), { locationHint: "enam" }).fetch(forwarded);
    } catch (error) {
      console.error("API container unavailable:", error);
      return Response.json(
        { error: { code: "api_starting", message: "The server is waking up. Please try again in a moment." } },
        { status: 503, headers: { "Retry-After": "5", "Cache-Control": "no-store" } },
      );
    }
  },
} satisfies ExportedHandler<Env>;
