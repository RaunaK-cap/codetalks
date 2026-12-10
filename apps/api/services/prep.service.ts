import { FactSheet, Plan, type GithubProfile, type InterviewSetup, type LinkedinProfile, type ResumeProfile } from "@repo/contracts";
import { factSheetSystem, factsForPlanner, planSystem } from "../lib/prompts";
import { untrusted } from "../lib/untrusted";
import { askForJson } from "../lib/llm";
import type { RepoMaterial } from "./github.service";

// Step 1 turns the candidate's sources into a fact sheet. Step 2 turns the fact sheet into questions.

/** Everything we know about the candidate. Any one source may be missing, but not all of them. */
export type Sources = {
  github: GithubProfile | null;
  materials: RepoMaterial[];
  linkedin: LinkedinProfile | null;
  resume: ResumeProfile | null;
};

// The model writes everything except the code samples, which we copy in ourselves.
const FactSheetDraft = FactSheet.omit({ codeSamples: true });

function profileText(github: GithubProfile, covered: string[]): string {
  const otherRepos = github.repos
    .filter((r) => !r.isFork && !covered.includes(r.fullName))
    .slice(0, 8)
    .map((r) => (r.language ? `${r.name} (${r.language})` : r.name));

  const lines = [`GitHub: @${github.login}${github.name ? ` (${github.name})` : ""}`];
  if (github.bio) lines.push(`Bio: ${github.bio}`);
  if (github.company) lines.push(`Company: ${github.company}`);
  lines.push(
    `Public repos: ${github.publicRepos}. Followers: ${github.followers}. On GitHub since ${github.createdAt.slice(0, 4)}.`,
  );
  if (otherRepos.length) lines.push(`Other repos: ${otherRepos.join(", ")}`);
  return lines.join("\n");
}

function repoText(m: RepoMaterial, readmeChars: number): string[] {
  const name = m.repo.fullName;
  const about =
    `${name}: ${m.repo.description ?? "no description"}\n` +
    `Languages: ${m.languages.join(", ") || "unknown"}. Stars: ${m.repo.stars}. Last push: ${m.repo.pushedAt.slice(0, 10)}.`;

  const parts = [
    untrusted(`repo:${name}`, about),
    untrusted(`readme:${name}`, m.readme ?? "(no README)", readmeChars),
  ];
  for (const file of m.files) {
    parts.push(untrusted(`code:${name}/${file.path}`, file.excerpt));
  }
  return parts;
}

export async function buildFactSheet(setup: InterviewSetup, sources: Sources): Promise<FactSheet> {
  const { github, materials, linkedin, resume } = sources;
  const covered = materials.map((m) => m.repo.fullName);
  // Split the README budget so one long README can't crowd out the others.
  const readmeChars = Math.floor(18_000 / Math.max(1, materials.length));

  const parts: string[] = [];
  if (github) parts.push(untrusted("github_profile", profileText(github, covered)));
  for (const m of materials) parts.push(...repoText(m, readmeChars));
  if (resume) parts.push(untrusted("resume", resume.text));
  if (linkedin) parts.push(untrusted("linkedin", JSON.stringify(linkedin), 6_000));

  const draft = await askForJson("fact_sheet", FactSheetDraft, factSheetSystem(setup, materials.length), parts.join("\n\n"));

  const codeSamples = materials.flatMap((m) =>
    m.files.map((f) => ({ path: `${m.repo.fullName}/${f.path}`, excerpt: f.excerpt })),
  );
  return { ...draft, codeSamples };
}

export async function writePlan(setup: InterviewSetup, repos: string[], factSheet: FactSheet): Promise<Plan> {
  const codePaths = factSheet.codeSamples.map((c) => c.path).join("\n") || "none";
  const input = [
    `Projects: ${repos.join(", ") || "none on GitHub"}`,
    untrusted("fact_sheet", factsForPlanner(factSheet)),
    untrusted("code_paths", codePaths),
  ].join("\n\n");

  const plan = await askForJson("question_plan", Plan, planSystem(setup, repos.length), input);
  // The call has time for one question a minute; drop any extra the model wrote.
  plan.questions = plan.questions.slice(0, setup.minutes);

  // Drop fact ids the model made up, so the report only links to real evidence.
  const realIds = factSheet.facts.map((f) => f.id);
  for (const q of plan.questions) {
    q.factIds = q.factIds.filter((id) => realIds.includes(id));
  }
  return plan;
}
