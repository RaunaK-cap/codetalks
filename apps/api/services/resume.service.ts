import type { ResumeProfile } from "@repo/contracts";
import { HttpError } from "../lib/http-error";

/* A resume PDF, read in memory. Only its text is kept, and no model sees it until an interview is prepared. */

const MAX_PAGES = 10; // a resume is a page or two; this stops a long PDF from tying up the server
export const RESUME_CHARS = 20_000;

/** Squeezes the PDF's spacing and caps the length. */
export function cleanResumeText(raw: string): string {
  return raw
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .slice(0, RESUME_CHARS)
    .trim();
}

export async function readResume(fileName: string, data: Buffer): Promise<ResumeProfile> {
  const { PDFParse } = await import("pdf-parse"); // heavy, so only when a PDF arrives; keeps startup quick
  const parser = new PDFParse({ data });
  let raw: string;
  try {
    raw = (await parser.getText({ first: MAX_PAGES, pageJoiner: "" })).text;
  } catch {
    throw new HttpError(400, "invalid_upload", "That file couldn't be read as a PDF.");
  } finally {
    await parser.destroy();
  }

  const text = cleanResumeText(raw);
  if (!text) {
    throw new HttpError(400, "empty_resume", "No text found in that PDF. If it is a scan, export it from your editor instead.");
  }
  return { fileName: fileName.slice(0, 200), text, uploadedAt: new Date().toISOString() };
}
