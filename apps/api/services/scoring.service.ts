import { Report, type InterviewSetup, type Line, type Plan } from "@repo/contracts";
import { planForGrader, reportSystem } from "../lib/prompts";
import { untrusted } from "../lib/untrusted";
import { askForJson } from "../lib/llm";

// Grades the saved transcript. The voice agent has no say in the score.
export async function scoreInterview(setup: InterviewSetup, plan: Plan, lines: Line[]): Promise<Report> {
  const transcript = lines
    .map((l) => `${l.speaker === "candidate" ? "CANDIDATE" : "INTERVIEWER"}: ${l.text}`)
    .join("\n");

  const input = `Planned questions:\n${planForGrader(plan)}\n\n${untrusted("transcript", transcript, 40_000)}`;
  return askForJson("interview_report", Report, reportSystem(setup), input);
}
