import { ipKeyGenerator, rateLimit } from "express-rate-limit";
import { HttpError } from "../lib/http-error";

/*
 * Request limits, kept in memory (fine for one server instance).
 * Behind requireAuth they count per signed-in user, so people sharing an IP (an office, a phone
 * network) don't use up each other's limits; elsewhere (sign-in, the /api catch-all) per IP.
 * Cheap reads get a loose limit; routes that cost money (GitHub, OpenAI, Fish) get tight ones.
 * The caps in services/budget.service.ts are separate, stricter, and counted in the database.
 */

const MINUTE = 60_000;

function limiter(name: string, limit: number, windowMs: number) {
  return rateLimit({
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
export const githubLimit = limiter("GitHub lookup", 10, 10 * MINUTE);

/** POST /me/linkedin: an LLM vision call on up to 4 images. */
export const linkedinLimit = limiter("LinkedIn upload", 5, 30 * MINUTE);

/** POST /me/resume: parses a PDF of up to 5 MB in memory. */
export const resumeLimit = limiter("resume upload", 10, 30 * MINUTE);

/** POST /interviews and /interviews/:id/retest: GitHub reads plus two OpenAI calls. */
export const prepareLimit = limiter("interview setup", 6, 30 * MINUTE);

/** POST /interviews/:id/call: creates a paid voice session. */
export const callLimit = limiter("call", 5, 30 * MINUTE);
