import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { HttpError } from "../lib/http-error";
import { PostgresStore } from "../lib/rate-limit-store";

/*
 * Request limits. The ones on routes that cost money are counted in Postgres, so a container that
 * restarts or sleeps doesn't hand out fresh limits. The loose catch-all stays in memory: it runs on
 * every request, and losing a 5-minute count costs nothing.
 * Behind requireAuth they count per signed-in user, so people sharing an IP (an office, a phone
 * network) don't use up each other's limits; elsewhere (sign-in, the /api catch-all) per IP.
 * Cheap reads get a loose limit; routes that cost money (GitHub, OpenAI, Fish) get tight ones.
 * The caps in services/budget.service.ts are separate, stricter, and counted in the database.
 */

const MINUTE = 60_000;

// `storeKey` counts in Postgres under that name. Without it, in memory.
function limiter(name: string, limit: number, windowMs: number, storeKey?: string) {
  return rateLimit({
    store: storeKey ? new PostgresStore(`${storeKey}:`) : undefined,
    // If the count can't be read, let the request through: the caps in budget.service.ts still apply.
    passOnStoreError: true,
    windowMs,
    limit,
    keyGenerator: (req) => (req.userId ? `user:${req.userId}` : ipKeyGenerator(req.ip ?? "")),
    standardHeaders: "draft-8", // RateLimit + RateLimit-Policy headers
    legacyHeaders: false,
    handler: (_req, _res, next, options) => {
      const minutes = Math.ceil(options.windowMs / MINUTE);
      next(new HttpError(429, "rate_limited", `Too many ${name} requests. Try again in ${minutes} min.`));
    },
  });
}

/** Everything under /api: polling, lines, reads. */
export const apiLimit = limiter("API", 300, 5 * MINUTE);

/** POST /me/github: hits the GitHub API (60 req/hour without a token). */
export const githubLimit = limiter("GitHub lookup", 10, 10 * MINUTE, "github");

/** POST /me/linkedin: an LLM vision call on up to 4 images. */
export const linkedinLimit = limiter("LinkedIn upload", 5, 30 * MINUTE, "linkedin");

/** POST /me/resume: parses a PDF of up to 5 MB in memory. */
export const resumeLimit = limiter("resume upload", 10, 30 * MINUTE, "resume");

/** POST /interviews and /interviews/:id/retest: GitHub reads plus two OpenAI calls. */
export const prepareLimit = limiter("interview setup", 6, 30 * MINUTE, "prepare");

/** POST /interviews/:id/call: creates a paid voice session. */
export const callLimit = limiter("call", 5, 30 * MINUTE, "call");
