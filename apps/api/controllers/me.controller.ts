import type { Request, Response } from "express";
import { ConnectGithubBody } from "@repo/contracts";
import { HttpError } from "../lib/http-error";
import { attachLinkedin, attachResume, connectGithub, detachResume, disconnectGithub, getMe } from "../services/candidate.service";
import { listInterviews } from "../services/interview.service";

export async function show(req: Request, res: Response) {
  res.json(await getMe(req.userId));
}

export async function github(req: Request, res: Response) {
  const body = ConnectGithubBody.parse(req.body ?? {});
  res.json(await connectGithub(req.userId, body.github));
}

export async function removeGithub(req: Request, res: Response) {
  res.json(await disconnectGithub(req.userId));
}

export async function linkedin(req: Request, res: Response) {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0) {
    throw new HttpError(400, "invalid_upload", "Attach at least one screenshot as `screenshots`.");
  }
  const screenshots = files.map((f) => ({ mime: f.mimetype, data: f.buffer }));
  res.json(await attachLinkedin(req.userId, screenshots));
}

export async function resume(req: Request, res: Response) {
  if (!req.file) throw new HttpError(400, "invalid_upload", "Attach a PDF as `resume`.");
  res.json(await attachResume(req.userId, req.file.originalname, req.file.buffer));
}

export async function removeResume(req: Request, res: Response) {
  res.json(await detachResume(req.userId));
}

export async function interviews(req: Request, res: Response) {
  res.json(await listInterviews(req.userId));
}
