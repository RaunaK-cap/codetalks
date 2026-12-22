import type { Credits } from "@repo/contracts";
import { env } from "../lib/env";
import { HttpError } from "../lib/http-error";
import { prisma, type Prisma } from "@repo/db";

const LIFETIME_CREDITS = 3;

function startOfUtcDay(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

// A started call (including a retest) consumes a credit even if scoring fails.
export async function creditsOf(user: { id: string; isAdmin: boolean }, db: Prisma.TransactionClient = prisma): Promise<Credits> {
  const used = await db.interview.count({ where: { candidate: { userId: user.id }, startedAt: { not: null } } });
  if (user.isAdmin) return { unlimited: true, total: null, used, left: null };
  return { unlimited: false, total: LIFETIME_CREDITS, used, left: Math.max(0, LIFETIME_CREDITS - used) };
}

export async function assertCreditLeft(userId: string, db: Prisma.TransactionClient = prisma) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { id: true, isAdmin: true } });
  if (user.isAdmin) return;
  const credits = await creditsOf(user, db);
  if (credits.left === 0) {
    throw new HttpError(402, "no_credits", "You've used all three interview credits. Credits do not reset.");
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
