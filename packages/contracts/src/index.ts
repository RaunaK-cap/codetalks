import { z } from "zod";

/*
 * Shapes shared by apps/api and apps/web.
 * The API validates every request and every model output against these.
 */

export const Role = z.enum(["backend", "frontend", "fullstack", "new_grad"]);
export type Role = z.infer<typeof Role>;

export const Dimension = z.enum(["depth", "correctness", "ownership", "communication", "tradeoffs"]);
export type Dimension = z.infer<typeof Dimension>;

export const Speaker = z.enum(["candidate", "interviewer"]);
export type Speaker = z.infer<typeof Speaker>;

/* What the candidate picks on the New interview page. */

export const InterviewType = z.enum(["project", "system_design", "behavioural"]);
export type InterviewType = z.infer<typeof InterviewType>;

export const Difficulty = z.enum(["junior", "mid", "senior"]);
export type Difficulty = z.infer<typeof Difficulty>;

/** Call length in minutes. Both cost one credit. */
export const CallMinutes = z.union([z.literal(3), z.literal(5)]);
export type CallMinutes = z.infer<typeof CallMinutes>;

/** Everything that shapes an interview's prompts. `focus` is the weak dimension a retest targets. */
export type InterviewSetup = {
  role: Role;
  type: InterviewType;
  difficulty: Difficulty;
  minutes: CallMinutes;
  focus: Dimension | null;
};

/* GitHub: accepts "octocat", "@octocat", or "github.com/octocat" with or without https. */

const GITHUB_LOGIN = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export function parseGithubLogin(input: string): string | null {
  const login =
    input
      .trim()
      .replace(/^@/, "")
      .replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "")
      .split(/[/?#]/)[0] ?? "";
  return GITHUB_LOGIN.test(login) ? login : null;
}

export const GithubRepo = z.object({
  name: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  stars: z.number().int(),
  forks: z.number().int(),
  topics: z.array(z.string()),
  isFork: z.boolean(),
  pushedAt: z.string(),
  defaultBranch: z.string(),
  url: z.string(),
});
export type GithubRepo = z.infer<typeof GithubRepo>;

export const GithubProfile = z.object({
  login: z.string(),
  name: z.string().nullable(),
  avatarUrl: z.string(),
  bio: z.string().nullable(),
  company: z.string().nullable(),
  location: z.string().nullable(),
  blog: z.string().nullable(),
  publicRepos: z.number().int(),
  followers: z.number().int(),
  createdAt: z.string(),
  url: z.string(),
  repos: z.array(GithubRepo),
  fetchedAt: z.string(),
});
export type GithubProfile = z.infer<typeof GithubProfile>;

/* LinkedIn: extracted from profile screenshots by a vision model. Unknown fields are null. */

export const LinkedinProfile = z.object({
  name: z.string().nullable(),
  headline: z.string().nullable(),
  location: z.string().nullable(),
  about: z.string().nullable(),
  experience: z.array(
    z.object({
      title: z.string(),
      company: z.string(),
      start: z.string().nullable(),
      end: z.string().nullable(),
      description: z.string().nullable(),
    }),
  ),
  education: z.array(
    z.object({
      school: z.string(),
      degree: z.string().nullable(),
      start: z.string().nullable(),
      end: z.string().nullable(),
    }),
  ),
  skills: z.array(z.string()),
  certifications: z.array(z.string()),
});
export type LinkedinProfile = z.infer<typeof LinkedinProfile>;

/* Resume: the plain text of an uploaded PDF. No model reads it until an interview is prepared. */

export const ResumeProfile = z.object({
  fileName: z.string(),
  text: z.string(),
  uploadedAt: z.string(),
});
export type ResumeProfile = z.infer<typeof ResumeProfile>;

/* Interview content */

export const Fact = z.object({
  id: z.string(),
  claim: z.string(),
  evidence: z.string(),
  source: z.enum(["github", "readme", "code", "linkedin", "resume"]),
  repo: z.string().nullable(),
});
export type Fact = z.infer<typeof Fact>;

export const FactSheet = z.object({
  summary: z.string(),
  facts: z.array(Fact),
  codeSamples: z.array(z.object({ path: z.string(), excerpt: z.string() })),
});
export type FactSheet = z.infer<typeof FactSheet>;

export const PlannedQuestion = z.object({
  id: z.string(),
  ask: z.string(),
  factIds: z.array(z.string()),
  dimension: Dimension,
  strongAnswerMentions: z.array(z.string()),
});
export type PlannedQuestion = z.infer<typeof PlannedQuestion>;

export const Plan = z.object({
  opener: z.string(),
  questions: z.array(PlannedQuestion).min(3).max(6),
});
export type Plan = z.infer<typeof Plan>;

export const ScreenVerdict = z.enum(["strong_yes", "yes", "maybe", "not_yet"]);
export type ScreenVerdict = z.infer<typeof ScreenVerdict>;

export const Report = z.object({
  overall: z.string(),
  screen: ScreenVerdict,
  strongest: z.string(),
  weakest: z.string(),
  scores: z.array(
    z.object({
      dimension: Dimension,
      score: z.number().int().min(1).max(5),
      quote: z.string(),
      gap: z.string(),
    }),
  ),
  perQuestion: z.array(
    z.object({
      questionId: z.string(),
      askedAs: z.string().nullable(),
      answered: z.boolean(),
      score: z.number().int().min(1).max(5).nullable(),
      verdict: z.string(),
      quote: z.string().nullable(),
      missing: z.array(z.string()),
    }),
  ),
  nextFocus: z.array(z.string()),
});
export type Report = z.infer<typeof Report>;

/** The lowest-scoring dimension (the first one on a tie). A retest targets it. */
export function weakestDimension(report: Report): Dimension | null {
  return [...report.scores].sort((a, b) => a.score - b.score)[0]?.dimension ?? null;
}

export const Line = z.object({
  seq: z.number().int().min(0),
  speaker: Speaker,
  text: z.string().min(1).max(4000),
});
export type Line = z.infer<typeof Line>;

/* Request bodies */

export const ConnectGithubBody = z.object({
  github: z.string().min(1).max(200),
});

/**
 * Without `repo`, the interview covers the candidate's latest projects. With it, one repo in depth.
 * The defaults keep older clients, which only sent a role, working.
 */
export const CreateInterviewBody = z.object({
  role: Role,
  type: InterviewType.default("project"),
  difficulty: Difficulty.default("mid"),
  minutes: CallMinutes.default(5),
  repo: z.string().min(1).max(200).optional(),
});
export type CreateInterviewBody = z.infer<typeof CreateInterviewBody>;

export const AppendLineBody = Line;

/* Interview lifecycle, as the web page sees it */

export const InterviewStatus = z.enum([
  "preparing",
  "ready",
  "live",
  "finishing",
  "reported",
  "report_failed",
  "failed",
]);
export type InterviewStatus = z.infer<typeof InterviewStatus>;

export const PrepareStep = z.enum(["reading_repos", "building_fact_sheet", "writing_plan"]);
export type PrepareStep = z.infer<typeof PrepareStep>;

/* Responses, as the API sends them */

/** Each source is optional, but an interview needs at least one. */
export type CandidateView = {
  id: string;
  /** null until connected, and after the user disconnects GitHub. Interviews and other sources are kept. */
  github: GithubProfile | null;
  linkedin: LinkedinProfile | null;
  resume: ResumeProfile | null;
  updatedAt: string;
};

export type UserView = {
  id: string;
  name: string;
  email: string;
  username: string | null;
  image: string | null;
  isAdmin: boolean;
};

/** Interviews an account can take. A credit is spent when a call starts. */
/** Calls today. Admins have no daily limit, so `unlimited` is true for them. */
export type Credits = { total: number; used: number; left: number; unlimited: boolean };

/** The signed-in user, and their interview profile once they add a source. */
export type MeView = {
  user: UserView;
  candidate: CandidateView | null;
  credits: Credits;
  /** True when the user signed in with GitHub, so the profile can connect without typing a username. */
  hasGithubAccount: boolean;
};

export type ProvidersView = { github: boolean; google: boolean };

/** The plan without the grader's answer key; safe to show before and during the call. */
export type PlanPreview = {
  opener: string;
  questions: Pick<PlannedQuestion, "id" | "ask" | "dimension" | "factIds">[];
};

export type Failure = { stage: "prepare" | "call" | "report"; reason: string };

type ViewBase = InterviewSetup & {
  id: string;
  candidateId: string;
  /** "owner/name" of each repo the interview covers. One repo means a deep dive, none means no GitHub. */
  repos: string[];
  createdAt: string;
};

export type InterviewView = ViewBase &
  (
    | { status: "preparing"; step: PrepareStep | null }
    | { status: "ready" | "live"; summary: string; plan: PlanPreview; startedAt: string | null }
    | { status: "finishing"; startedAt: string; endedAt: string }
    | { status: "reported"; plan: Plan; report: Report; lines: Line[]; startedAt: string; endedAt: string }
    | { status: "report_failed"; failure: Failure | null; lines: Line[] }
    | { status: "failed"; failure: Failure | null }
  );

export type InterviewSummary = InterviewSetup & {
  id: string;
  status: InterviewStatus;
  repos: string[];
  createdAt: string;
  startedAt: string | null;
  endedAt: string | null;
  scores: { dimension: Dimension; score: number }[] | null;
};

/** Passed unchanged to AgentSession.start({ sessionToken }). */
export type VoiceSessionToken = {
  transport: "livekit";
  session_id: string;
  token: string;
  livekit_url: string;
  expires_at: string;
  max_duration_seconds: number;
};

export type StartCallResponse = { session: VoiceSessionToken; interview: InterviewView };

export type ApiErrorBody = { error: { code: string; message: string } };
