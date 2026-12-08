import { LinkedinProfile } from "@repo/contracts";
import { LINKEDIN_SYSTEM } from "../lib/prompts";
import { askForJson, imagePart } from "../lib/llm";

export type Screenshot = { mime: string; data: Buffer };

// Reads LinkedIn profile screenshots with the model's image input.
export async function extractLinkedinProfile(screenshots: Screenshot[]): Promise<LinkedinProfile> {
  const content = [
    ...screenshots.map((s) => imagePart(s.mime, s.data)),
    { type: "input_text" as const, text: "Extract the LinkedIn profile shown in these screenshots." },
  ];
  return askForJson("linkedin_profile", LinkedinProfile, LINKEDIN_SYSTEM, content);
}
