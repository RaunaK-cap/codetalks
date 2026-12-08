import type { Request, Response } from "express";
import { AppendLineBody, CreateInterviewBody } from "@repo/contracts";
import { appendLine, createInterview, endInterview, getInterview, startCall } from "../services/interview.service";

// A bad body throws a ZodError, which the error handler turns into a 400.

export async function create(req: Request, res: Response) {
  const body = CreateInterviewBody.parse(req.body ?? {});
  const interview = await createInterview(req.userId, body.role, body.repo, req.ip ?? "unknown");
  res.status(202).json(interview);
}

export async function show(req: Request<{ id: string }>, res: Response) {
  res.json(await getInterview(req.params.id, req.userId));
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
  res.json(await endInterview(req.params.id, req.userId));
}
