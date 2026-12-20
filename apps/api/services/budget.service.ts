import type { Credits } from "@repo/contracts";
import { env } from "../lib/env";
import { HttpError } from "../lib/http-error";
import { prisma } from "@repo/db";

/*
 * Calls and interview prep cost money. Every cap here is counted from the database, so it survives restarts:
 * - credits: CALL_CREDITS calls per user per day, spent when a call starts. Admins have no credit limit;
 * - call minutes per day across everyone;
 * - preps per user per day (each prep is two OpenAI calls), and how many preps can run at once.
 *   Ready interviews don't count: "Change setup" leaves one behind, and that shouldn't lock anyone out.
 */

function startOfUtcDay(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function creditsOf(user: { id: string; isAdmin: boolean }): Promise<Credits> {
  const used = await prisma.interview.count({ where: { candidate: { userId: user.id }, startedAt: { gte: startOfUtcDay() } } });
  return { total: env.CALL_CREDITS, used, left: Math.max(0, env.CALL_CREDITS - used), unlimited: user.isAdmin };
}

async function assertCreditLeft(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, isAdmin: true } });
  const credits = await creditsOf(user);
  if (!credits.unlimited && credits.left === 0) {
    throw new HttpError(402, "no_credits", `You've used all ${credits.total} of today's interviews. Come back tomorrow.`);
  }
}

export async function assertCanPrepare(userId: string): Promise<void> {
  await assertCreditLeft(userId);

  const mine = { candidate: { userId } };
  const preparedToday = await prisma.interview.count({ where: { ...mine, createdAt: { gte: startOfUtcDay() } } });
  if (preparedToday >= env.PREPARES_PER_USER_PER_DAY) {
    throw new HttpError(429, "daily_prepare_limit", `You can set up ${env.PREPARES_PER_USER_PER_DAY} interviews a day. Come back tomorrow.`);
  }

  const preparing = await prisma.interview.count({ where: { ...mine, status: "preparing" } });
  if (preparing >= env.OPEN_INTERVIEWS_PER_USER) {
    throw new HttpError(429, "too_many_open", "Another interview is still being prepared. Wait a moment and try again.");
  }
}

export async function assertCallBudget(userId: string, minutes: number): Promise<void> {
  await assertCreditLeft(userId);

  const today = await prisma.interview.findMany({
    where: { startedAt: { gte: startOfUtcDay() } },
    select: { startedAt: true, endedAt: true, minutes: true },
  });
  const now = Date.now();
  const usedMs = today.reduce((sum, i) => {
    const start = i.startedAt!.getTime();
    const end = i.endedAt?.getTime() ?? Math.min(now, start + i.minutes * 60_000);
    return sum + (end - start);
  }, 0);
  if (usedMs + minutes * 60_000 > env.CALL_MINUTES_PER_DAY * 60_000) {
    throw new HttpError(429, "daily_minutes_used", "Today's interview minutes are used up. Try again tomorrow.");
  }
}
