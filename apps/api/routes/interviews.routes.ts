import { Router } from "express";
import * as interviews from "../controllers/interviews.controller";
import { callLimit, prepareLimit } from "../middleware/rate-limit";

export const interviewsRouter = Router();

interviewsRouter.post("/", prepareLimit, interviews.create);
interviewsRouter.get("/:id", interviews.show);
interviewsRouter.post("/:id/retest", prepareLimit, interviews.retest);
interviewsRouter.post("/:id/call", callLimit, interviews.call);
interviewsRouter.post("/:id/lines", interviews.addLine);
interviewsRouter.post("/:id/end", interviews.end);
