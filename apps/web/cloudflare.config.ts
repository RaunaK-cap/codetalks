import { bindings, defineConfig, defineWorker } from "cf/config";

/*
 * The web app as a Cloudflare Worker, built with vinext. `next dev` and `next build` still work.
 * In production /api/* never gets here: the route in apps/api-worker/wrangler.jsonc takes it first.
 */
export default defineConfig({
  worker: defineWorker({
    name: "codetalks-web",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-22",
    domains: ["codetalks.raunakk.xyz"],
    workersDev: false, // sign-in only works on the real domain
    previewUrls: false,
    observability: { enabled: true },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      // The Worker answers every page, so proxy.ts can redirect signed-out visitors. Built files skip it.
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
    },
  }),
});
