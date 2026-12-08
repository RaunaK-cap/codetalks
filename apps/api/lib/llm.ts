import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";
import { env } from "./env";
import { HttpError } from "./http-error";

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 120_000, maxRetries: 2 });

type TextPart = { type: "input_text"; text: string };
type ImagePart = { type: "input_image"; image_url: string; detail: "auto" };

export function imagePart(mime: string, data: Buffer): ImagePart {
  return { type: "input_image", image_url: `data:${mime};base64,${data.toString("base64")}`, detail: "auto" };
}

// Sends a prompt and gets back JSON that already matches `schema`.
export async function askForJson<T extends z.ZodType>(
  name: string,
  schema: T,
  instructions: string,
  input: string | (TextPart | ImagePart)[],
): Promise<z.infer<T>> {
  let result: z.infer<T> | null;
  try {
    const response = await openai.responses.parse({
      model: env.OPENAI_MODEL,
      reasoning: { effort: "low" },
      instructions,
      input: typeof input === "string" ? input : [{ role: "user", content: input }],
      text: { format: zodTextFormat(schema, name) },
    });
    result = response.output_parsed as z.infer<T> | null; // already checked against `schema`
  } catch (error) {
    // Log the real reason, but don't show OpenAI's error text to the user.
    console.error(`OpenAI ${name} failed:`, error);
    throw new HttpError(502, "llm_error", "The AI model didn't respond. Please try again in a minute.");
  }

  if (!result) throw new HttpError(502, "llm_bad_output", `${name}: the model returned nothing`);
  return result;
}
