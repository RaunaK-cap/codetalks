import { Router } from "express";
import * as me from "../controllers/me.controller";
import { githubLimit, linkedinLimit } from "../middleware/rate-limit";
import { screenshotUpload } from "../middleware/upload";

// The signed-in user's own profile.
export const meRouter = Router();

meRouter.get("/", me.show);
meRouter.post("/github", githubLimit, me.github);
meRouter.delete("/github", me.removeGithub);
meRouter.post("/linkedin", linkedinLimit, screenshotUpload, me.linkedin);
meRouter.get("/interviews", me.interviews);
