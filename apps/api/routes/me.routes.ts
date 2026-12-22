import { Router } from "express";
import * as me from "../controllers/me.controller";
import { githubLimit, linkedinLimit, resumeLimit } from "../middleware/rate-limit";
import { resumeUpload, screenshotUpload, uploadsEnabled } from "../middleware/upload";

// The signed-in user's own profile.
export const meRouter = Router();

meRouter.get("/", me.show);
meRouter.post("/github", githubLimit, me.github);
meRouter.delete("/github", me.removeGithub);
meRouter.post("/linkedin", uploadsEnabled, linkedinLimit, screenshotUpload, me.linkedin);
meRouter.post("/resume", uploadsEnabled, resumeLimit, resumeUpload, me.resume);
meRouter.delete("/resume", me.removeResume);
meRouter.get("/interviews", me.interviews);
