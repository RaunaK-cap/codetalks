import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth";
import { HttpError } from "../lib/http-error";

declare global {
  namespace Express {
    interface Request {
      // Set by requireAuth, so routes behind it can trust it.
      userId: string;
    }
  }
}

// Lets the request through only with a valid Better Auth session.
export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new HttpError(401, "unauthorized", "Please sign in.");
  req.userId = session.user.id;
  next();
}
