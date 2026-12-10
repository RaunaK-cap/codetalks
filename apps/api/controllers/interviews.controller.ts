import type { Request, Response } from "express";
import { AppendLineBody, CreateInterviewBody } from "@repo/contracts";
import { appendLine, createInterview, endInterview, getInterview, retestInterview, startCall } from "../services/interview.service";
import { kickWorker } from "../services/worker.service";

// A bad body throws a ZodError, which the error handler turns into a 400.

export async function create(req: Request, res: Response) {
  const body = CreateInterviewBody.parse(req.body ?? {});
  const interview = await createInterview(req.userId, body, req.ip ?? "unknown");
  kickWorker(); // so preparing starts now
  res.status(202).json(interview);
}

export async function retest(req: Request<{ id: string }>, res: Response) {
  const interview = await retestInterview(req.params.id, req.userId, req.ip ?? "unknown");
  kickWorker();
  res.status(202).json(interview);
}

export async function show(req: Request<{ id: string }>, res: Response) {
  const interview = await getInterview(req.params.id, req.userId);
  // A page waiting on a job also wakes the worker, in case a restart left the job behind.
  if (interview.status === "preparing" || interview.status === "finishing") kickWorker();
  res.json(interview);
}

export async function call(req: Request<{ id: string }>, res: Response) {
  res.json(await startCall(req.params.id, req.userId, req.ip ?? "unknown"));
}

export async function addLine(req: Request<{ id: string }>, res: Response) {
  const line = AppendLineBody.parse(req.body ?? {});
  await appendLine(req.params.id, req.userId, line);
  res.status(204).end();
}

export async function end(req: Request<{ id: string }>, res: Response) {
  const interview = await endInterview(req.params.id, req.userId);
  kickWorker(); // so scoring starts now
  res.json(interview);
}
