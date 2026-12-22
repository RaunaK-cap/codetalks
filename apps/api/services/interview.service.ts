import {
  FactSheet,
  GithubProfile,
  LinkedinProfile,
  Plan,
  Report,
  ResumeProfile,
  weakestDimension,
  type CallMinutes,
  type CreateInterviewBody,
  type Difficulty,
  type Dimension,
  type Failure,
  type InterviewSetup,
  type InterviewStatus,
  type InterviewType,
  type InterviewSummary,
  type InterviewView,
  type Line,
  type PrepareStep,
  type Role,
  type StartCallResponse,
  type VoiceSessionToken,
} from "@repo/contracts";
import { UPLOADS_ENABLED } from "@repo/contracts/uploads";
import { prisma, type Interview as InterviewRow, type Prisma } from "@repo/db";
import * as fish from "../lib/fish";
import { HttpError } from "../lib/http-error";
import { interviewerPrompt } from "../lib/prompts";
import { assertCallBudget, assertCanPrepare, assertCreditLeft } from "./budget.service";
import { candidateOf, githubTokenOf } from "./candidate.service";
import { loadRepoMaterial, pickRepos, reposByName } from "./github.service";
import { buildFactSheet, writePlan } from "./prep.service";
import { scoreInterview } from "./scoring.service";

/*
 * Every status change of an interview happens in this file:
 *
 *   preparing → ready → live → finishing → reported
 *       │         │                  └────→ report_failed (transcript kept)
 *       └─────────┴──→ failed
 *
 * `preparing` and `finishing` are background jobs: services/worker.service.ts claims them from
 * the database and calls runJob() below, retrying a few times before giveUpJob().
 * The page polls getInterview() to see progress.
 */

// A call lasts its interview's minutes. A minute after that, the browser is gone.
const maxLiveMs = (minutes: number) => (minutes + 1) * 60_000;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

// ---------- Loading ----------

async function load(id: string): Promise<InterviewRow> {
  const row = await prisma.interview.findUnique({ where: { id } });
  if (!row) throw new HttpError(404, "not_found", "Interview not found");
  return row;
}

// Someone else's interview looks the same as a missing one.
async function loadOwned(id: string, userId: string): Promise<InterviewRow> {
  const row = await prisma.interview.findFirst({ where: { id, candidate: { userId } } });
  if (!row) throw new HttpError(404, "not_found", "Interview not found");
  return row;
}

// Changes the status only if it is still `from`, so two requests can never both win.
async function move(id: string, from: InterviewStatus, to: InterviewStatus, data: Prisma.InterviewUpdateManyMutationInput = {}, db: Prisma.TransactionClient = prisma) {
  const { count } = await db.interview.updateMany({ where: { id, status: from }, data: { ...data, status: to } });
  if (count === 0) throw new HttpError(409, "stale_state", `Interview is no longer ${from}.`);
}

function fail(stage: Failure["stage"], reason: string): { failure: Failure } {
  return { failure: { stage, reason } };
}

// ---------- What the page sees ----------

// The columns are only ever written from parsed request bodies, so they are safe to narrow here.
function setupOf(row: Pick<InterviewRow, "role" | "type" | "difficulty" | "minutes" | "focus">): InterviewSetup {
  return {
    role: row.role as Role,
    type: row.type as InterviewType,
    difficulty: row.difficulty as Difficulty,
    minutes: row.minutes as CallMinutes,
    focus: row.focus as Dimension | null,
  };
}

// The provider's transcript when we have it, otherwise the lines the browser saved live.
async function transcript(interviewId: string): Promise<Line[]> {
  const rows = await prisma.line.findMany({
    where: { interviewId },
    orderBy: { seq: "asc" },
    select: { origin: true, seq: true, speaker: true, text: true },
  });
  const fromProvider = rows.filter((r) => r.origin === "provider");
  const chosen = fromProvider.length > 0 ? fromProvider : rows.filter((r) => r.origin === "live");
  return chosen.map((r) => ({ seq: r.seq, speaker: r.speaker as Line["speaker"], text: r.text }));
}

export async function toView(row: InterviewRow): Promise<InterviewView> {
  const status = row.status as InterviewStatus;
  const base = {
    ...setupOf(row),
    id: row.id,
    candidateId: row.candidateId,
    repos: row.repos,
    createdAt: row.createdAt.toISOString(),
  };
  const failure = (row.failure as Failure | null) ?? null;

  if (status === "preparing") {
    return { ...base, status, step: row.step as PrepareStep | null };
  }

  if (status === "ready" || status === "live") {
    const plan = Plan.parse(row.plan);
    return {
      ...base,
      status,
      summary: FactSheet.parse(row.factSheet).summary,
      // strongAnswerMentions is the grader's answer key, so it stays on the server during the call.
      plan: {
        opener: plan.opener,
        questions: plan.questions.map((q) => ({ id: q.id, ask: q.ask, dimension: q.dimension, factIds: q.factIds })),
      },
      startedAt: row.startedAt?.toISOString() ?? null,
    };
  }

  if (status === "finishing") {
    return { ...base, status, startedAt: row.startedAt!.toISOString(), endedAt: row.endedAt!.toISOString() };
  }

  if (status === "reported") {
    return {
      ...base,
      status,
      plan: Plan.parse(row.plan), // the call is over, so the answer key can be shown
      report: Report.parse(row.report),
      lines: await transcript(row.id),
      startedAt: row.startedAt!.toISOString(),
      endedAt: row.endedAt!.toISOString(),
    };
  }

  if (status === "report_failed") {
    return { ...base, status, failure, lines: await transcript(row.id) };
  }

  return { ...base, status: "failed", failure };
}

// ---------- Create and prepare ----------

// The saved resume and LinkedIn, or null for both while uploads are off.
function uploadsOf(candidate: { resume: unknown; linkedin: unknown }) {
  return {
    resume: UPLOADS_ENABLED && candidate.resume ? ResumeProfile.parse(candidate.resume) : null,
    linkedin: UPLOADS_ENABLED && candidate.linkedin ? LinkedinProfile.parse(candidate.linkedin) : null,
  };
}

// An interview needs a repo, a resume or LinkedIn to ask about.
function assertHasSource(candidate: { github: unknown; resume: unknown; linkedin: unknown }, repos: string[]) {
  const { resume, linkedin } = uploadsOf(candidate);
  if (repos.length || resume || linkedin) return;
  const orUpload = UPLOADS_ENABLED ? ", or add a resume or LinkedIn" : "";
  throw new HttpError(
    400,
    "no_sources",
    candidate.github ? `Your GitHub has no public repos of its own. Push one${orUpload}.` : `Connect GitHub first${orUpload}.`,
  );
}

export async function createInterview(userId: string, body: CreateInterviewBody, ip: string) {
  const candidate = await candidateOf(userId);
  const github = candidate.github ? GithubProfile.parse(candidate.github) : null;
  if (body.repo && !github) throw new HttpError(400, "no_github", "Connect GitHub to interview on a repo.");
  const repos = github ? pickRepos(github, body.repo) : [];
  assertHasSource(candidate, repos.map((r) => r.fullName));

  return queuePrepare(userId, {
    candidateId: candidate.id,
    role: body.role,
    type: body.type,
    difficulty: body.difficulty,
    minutes: body.minutes,
    repos: repos.map((r) => r.fullName),
    clientIp: ip,
  });
}

/** Same role, type, level and repos as a reported interview, 3 minutes long, aimed at its weakest dimension. */
export async function retestInterview(id: string, userId: string, ip: string) {
  const source = await loadOwned(id, userId);
  if (source.status !== "reported") {
    throw new HttpError(409, "not_reported", `Interview is ${source.status}; only a scored interview can be retested.`);
  }
  const focus = weakestDimension(Report.parse(source.report));
  if (!focus) throw new HttpError(409, "no_scores", "This report has no scores to retest.");
  const candidate = await candidateOf(userId);
  if (source.repos.length && !candidate.github) {
    throw new HttpError(409, "no_github", "Reconnect GitHub to retest an interview about your repos.");
  }
  assertHasSource(candidate, source.repos);

  return queuePrepare(userId, {
    candidateId: source.candidateId,
    role: source.role,
    type: source.type,
    difficulty: source.difficulty,
    minutes: 3,
    focus,
    retestOf: source.id,
    repos: source.repos,
    clientIp: ip,
  });
}

// Every new interview starts as a preparing job, within the user's prep caps. The worker takes it from there.
async function queuePrepare(userId: string, data: Omit<Prisma.InterviewUncheckedCreateInput, "status" | "step">) {
  await assertCanPrepare(userId);
  const row = await prisma.interview.create({ data: { ...data, status: "preparing", step: "reading_repos" } });
  return toView(row);
}

async function setStep(id: string, step: PrepareStep) {
  await prisma.interview.updateMany({ where: { id, status: "preparing" }, data: { step } });
}

// A job (see the bottom of this file). Throws to be retried; each try starts over.
async function prepare(id: string) {
  await setStep(id, "reading_repos");
  const row = await prisma.interview.findUniqueOrThrow({ where: { id }, include: { candidate: true } });
  const { candidate } = row;
  const github = candidate.github ? GithubProfile.parse(candidate.github) : null;
  const { resume, linkedin } = uploadsOf(candidate);
  // GitHub may have been disconnected since the interview was created.
  if (row.repos.length && !github) throw new HttpError(409, "no_github", "Reconnect GitHub to prepare this interview.");
  const repos = github ? reposByName(github, row.repos) : [];
  const token = repos.length > 0 ? await githubTokenOf(candidate.userId) : null;
  const setup = setupOf(row);

  // How many code files to read per repo: 3 for a single-repo deep dive,
  // otherwise 2 from the newest repo and none from the rest, to keep GitHub calls low.
  const materials = await Promise.all(
    repos.map((repo, i) => {
      const codeFiles = repos.length === 1 ? 3 : i === 0 ? 2 : 0;
      return loadRepoMaterial(repo, codeFiles, token);
    }),
  );

  await setStep(id, "building_fact_sheet");
  const factSheet = await buildFactSheet(setup, { github, materials, linkedin, resume });

  await setStep(id, "writing_plan");
  const plan = await writePlan(setup, row.repos, factSheet);

  await move(id, "preparing", "ready", { factSheet, plan, step: null });
}

// ---------- The call ----------

export async function startCall(id: string, userId: string, ip: string): Promise<StartCallResponse> {
  const row = await prisma.interview.findFirst({
    where: { id, candidate: { userId } },
    include: { candidate: { include: { user: true } } },
  });
  if (!row) throw new HttpError(404, "not_found", "Interview not found");
  if (row.status !== "ready") {
    throw new HttpError(409, "not_ready", `Interview is ${row.status}; a call can only start when it is ready.`);
  }

  await assertCallBudget(userId, row.minutes);

  const github = row.candidate.github ? GithubProfile.parse(row.candidate.github) : null;
  const candidateName = github?.name ?? row.candidate.user.name;
  const plan = Plan.parse(row.plan);
  const repoNames = row.repos.map((r) => r.split("/")[1]).join(", ");

  const session = await fish.createSession({
    name: `${candidateName} · ${repoNames || row.type}`,
    endUserId: row.candidateId,
    systemPrompt: interviewerPrompt({
      setup: setupOf(row),
      candidateName,
      repos: row.repos,
      plan,
      factSheet: FactSheet.parse(row.factSheet),
    }),
    firstMessage: plan.opener,
    metadata: { interviewId: id },
  });

  try {
    // Two different ready interviews can race for one credit. Serialize the final
    // check and start per account, keeping the network call outside the lock.
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "user" WHERE id = ${userId} FOR UPDATE`;
      await assertCreditLeft(userId, tx);
      await move(id, "ready", "live", { providerSessionId: session.session_id, startedAt: new Date(), clientIp: ip }, tx);
    }, { isolationLevel: "ReadCommitted" });
  } catch (error) {
    // Never hand out a session if the credit or the interview was already claimed.
    await fish.endSession(session.session_id).catch(() => {});
    throw error;
  }

  // The session token goes to the browser unchanged.
  return { session: session as VoiceSessionToken, interview: await toView(await load(id)) };
}

// Saves one finished line from the browser. A retry with the same seq is ignored.
export async function appendLine(id: string, userId: string, line: Line) {
  const row = await loadOwned(id, userId);
  if (row.status !== "live" && row.status !== "finishing") {
    throw new HttpError(409, "not_live", `Interview is ${row.status}; lines can only be added during the call.`);
  }
  await prisma.line.upsert({
    where: { interviewId_origin_seq: { interviewId: id, origin: "live", seq: line.seq } },
    create: { interviewId: id, origin: "live", seq: line.seq, speaker: line.speaker, text: line.text, at: new Date() },
    update: {},
  });
}

// Ends the call. Safe to call more than once.
export async function endInterview(id: string, userId: string) {
  return endCall(await loadOwned(id, userId));
}

async function endCall(row: InterviewRow) {
  const { id } = row;

  if (row.status === "live") {
    try {
      // A new job, so its tries start from zero. The worker scores it.
      await move(id, "live", "finishing", { endedAt: new Date(), attempts: 0, lockedUntil: null });
    } catch (error) {
      // Another request ended it first. That's fine.
      if (!(error instanceof HttpError && error.code === "stale_state")) throw error;
    }
    return toView(await load(id));
  }
  if (row.status !== "finishing" && row.status !== "reported" && row.status !== "report_failed") {
    throw new HttpError(409, "not_live", `Interview is ${row.status}; there is no call to end.`);
  }

  return toView(row);
}

// Swaps the browser's live lines for Fish's own transcript, when Fish has one.
async function saveProviderTranscript(id: string, sessionId: string) {
  const messages = await fish.getHistory(sessionId);
  if (messages.length === 0) return;

  const lines = messages.map((m, seq) => ({
    interviewId: id,
    origin: "provider",
    seq,
    speaker: m.role === "user" ? "candidate" : "interviewer",
    text: m.content,
    at: m.createdAt,
  }));

  await prisma.$transaction([
    prisma.line.deleteMany({ where: { interviewId: id, origin: "provider" } }),
    prisma.line.createMany({ data: lines }),
  ]);
}

// A job. Throws to be retried; ending the session and saving the transcript are safe to repeat.
async function finish(id: string) {
  const row = await load(id);
  if (row.status !== "finishing") return;

  if (row.providerSessionId) {
    await fish.endSession(row.providerSessionId).catch((e) => console.warn(`end session ${id}:`, errorMessage(e)));
    // If this fails, the live lines from the browser are still there to score.
    await saveProviderTranscript(id, row.providerSessionId).catch((e) =>
      console.warn(`save transcript ${id}:`, errorMessage(e)),
    );
  }

  const lines = await transcript(id);
  if (!lines.some((l) => l.speaker === "candidate")) {
    await move(id, "finishing", "report_failed", fail("report", "No answers were recorded during the call."));
    return;
  }
  const report = await scoreInterview(setupOf(row), Plan.parse(row.plan), lines);
  await move(id, "finishing", "reported", { report });
}

// ---------- Background jobs ----------

export const JOB_STATUSES = ["preparing", "finishing"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

// What each job runs, and where its interview goes when the worker gives up on it.
const JOBS: Record<JobStatus, { run: (id: string) => Promise<void>; failed: InterviewStatus; stage: Failure["stage"] }> = {
  preparing: { run: prepare, failed: "failed", stage: "prepare" },
  finishing: { run: finish, failed: "report_failed", stage: "report" },
};

export function runJob(id: string, status: JobStatus): Promise<void> {
  return JOBS[status].run(id);
}

export async function giveUpJob(id: string, status: JobStatus, reason: string) {
  const job = JOBS[status];
  // A stale_state error means it moved on meanwhile, which is fine.
  await move(id, status, job.failed, fail(job.stage, reason)).catch(() => {});
}

// ---------- Reads ----------

export async function getInterview(id: string, userId: string) {
  const row = await loadOwned(id, userId);
  // A closed browser never calls /end. End overdue calls on the next poll.
  if (row.status === "live" && row.startedAt && Date.now() - row.startedAt.getTime() > maxLiveMs(row.minutes)) {
    return endCall(row).catch(async () => toView(await loadOwned(id, userId)));
  }
  return toView(row);
}

export async function listInterviews(userId: string): Promise<InterviewSummary[]> {
  const rows = await prisma.interview.findMany({
    where: { candidate: { userId } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      role: true,
      type: true,
      difficulty: true,
      minutes: true,
      focus: true,
      status: true,
      repos: true,
      createdAt: true,
      startedAt: true,
      endedAt: true,
      report: true,
    },
  });

  return rows.map((r) => ({
    ...setupOf(r),
    id: r.id,
    status: r.status as InterviewStatus,
    repos: r.repos,
    createdAt: r.createdAt.toISOString(),
    startedAt: r.startedAt?.toISOString() ?? null,
    endedAt: r.endedAt?.toISOString() ?? null,
    scores: r.report ? Report.parse(r.report).scores.map((s) => ({ dimension: s.dimension, score: s.score })) : null,
  }));
}
