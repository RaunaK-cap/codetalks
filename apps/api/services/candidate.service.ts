import { GithubProfile, LinkedinProfile, ResumeProfile, type CandidateView, type MeView } from "@repo/contracts";
import { getAuthenticatedLogin } from "../lib/github";
import { HttpError } from "../lib/http-error";
import { prisma, Prisma } from "@repo/db";
import { loadGithubProfile } from "./github.service";
import { extractLinkedinProfile, type Screenshot } from "./linkedin.service";

/* A user's interview profile. One candidate per user, created when GitHub is connected. */

type Row = { id: string; github: unknown; linkedin: unknown; resume: unknown; updatedAt: Date };

export function toCandidateView(row: Row): CandidateView {
  return {
    id: row.id,
    github: row.github ? GithubProfile.parse(row.github) : null,
    linkedin: row.linkedin ? LinkedinProfile.parse(row.linkedin) : null,
    resume: row.resume ? ResumeProfile.parse(row.resume) : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

/** The user's GitHub OAuth token, if they signed in with GitHub. */
export async function githubTokenOf(userId: string): Promise<string | null> {
  const account = await prisma.account.findFirst({
    where: { userId, providerId: "github" },
    select: { accessToken: true },
  });
  return account?.accessToken ?? null;
}

export async function candidateOf(userId: string) {
  const row = await prisma.candidate.findUnique({ where: { userId } });
  if (!row) throw new HttpError(404, "not_found", "GitHub profile not found");
  return row;
}

/** Reads a GitHub user and saves it as this user's profile (replacing any earlier one). */
export async function connectGithub(userId: string, input: string): Promise<CandidateView> {
  const github = await loadGithubProfile(input, await githubTokenOf(userId));
  const login = github.login.toLowerCase();

  const taken = await prisma.candidate.findUnique({ where: { githubLogin: login }, select: { userId: true } });
  if (taken && taken.userId !== userId) {
    throw new HttpError(409, "github_taken", `@${github.login} is already connected to another account.`);
  }

  const row = await prisma.candidate.upsert({
    where: { userId },
    create: { userId, githubLogin: login, github },
    update: { githubLogin: login, github },
  });
  return toCandidateView(row);
}

/** Clears the GitHub profile. Interviews and LinkedIn stay, so the user can connect another account. */
export async function disconnectGithub(userId: string): Promise<CandidateView> {
  const candidate = await candidateOf(userId);
  const row = await prisma.candidate.update({
    where: { id: candidate.id },
    data: { githubLogin: null, github: Prisma.DbNull },
  });
  return toCandidateView(row);
}

/*
 * GitHub sign-ins get their profile connected automatically, using their own token.
 * Only for users without a profile yet, so a disconnect stays disconnected.
 */
async function autoConnect(userId: string): Promise<CandidateView | null> {
  const token = await githubTokenOf(userId);
  if (!token) return null;
  try {
    return await connectGithub(userId, await getAuthenticatedLogin(token));
  } catch (error) {
    console.warn(`auto-connect GitHub for ${userId} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

export async function getMe(userId: string): Promise<MeView> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const row = await prisma.candidate.findUnique({ where: { userId } });
  const hasGithubAccount = (await githubTokenOf(userId)) !== null;
  const candidate = row ? toCandidateView(row) : hasGithubAccount ? await autoConnect(userId) : null;

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.displayUsername ?? user.username,
      image: user.image,
    },
    candidate,
    hasGithubAccount,
  };
}

export async function attachLinkedin(userId: string, screenshots: Screenshot[]): Promise<CandidateView> {
  const candidate = await candidateOf(userId);
  const linkedin = await extractLinkedinProfile(screenshots);
  const row = await prisma.candidate.update({ where: { id: candidate.id }, data: { linkedin } });
  return toCandidateView(row);
}
