import type { RequestHandler } from "express";
import multer from "multer";
import { UPLOADS_ENABLED } from "@repo/contracts/uploads";
import { HttpError } from "../lib/http-error";

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

/* Uploads are kept in memory only, never written to disk. */

/** Goes before the upload parsers, so a refused file is never read. */
export const uploadsEnabled: RequestHandler = (_req, _res, next) => {
  next(UPLOADS_ENABLED ? undefined : new HttpError(403, "uploads_disabled", "Resume and LinkedIn uploads are turned off right now. Connect GitHub instead."));
};

/** Up to 4 LinkedIn screenshots. */
export const screenshotUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 4 },
  fileFilter: (_req, file, done) => {
    if (IMAGE_TYPES.has(file.mimetype)) done(null, true);
    else done(new HttpError(400, "invalid_upload", "Screenshots must be PNG, JPEG, or WebP."));
  },
}).array("screenshots", 4);

/** One resume PDF. */
export const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (_req, file, done) => {
    if (file.mimetype === "application/pdf") done(null, true);
    else done(new HttpError(400, "invalid_upload", "The resume must be a PDF."));
  },
}).single("resume");
