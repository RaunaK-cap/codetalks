import { setTimeout as sleep } from "node:timers/promises";
import { prisma } from "@repo/db";
import { JOB_STATUSES, giveUpJob, runJob, type JobStatus } from "./interview.service";

/*
 * Runs the background half of an interview: preparing (fact sheet and plan) and finishing (scoring).
 * There is no separate queue. An interview's status is the queue, so jobs survive a restart.
 *
 * A job is claimed with one conditional update, so two server instances never run the same one.
 * The claim locks it for LOCK_MS; if this server dies mid-job, the lock runs out and any instance
 * takes it again. A failed try is retried after a short wait, up to MAX_ATTEMPTS, then the
 * interview fails with the last error.
 *
 * The loop runs only while some interview is preparing or finishing, then stops until the next
 * kickWorker(). Polling an idle database every two seconds would keep Neon from ever scaling to zero.
 *
 * Containers get replaced and put to sleep. stopWorker() lets running jobs finish and hands back the
 * rest, so the next server picks them up at once instead of waiting for the lock to run out.
 */

const TICK_MS = 2_000;
const LOCK_MS = 3 * 60_000; // a job takes well under a minute; one still locked after this is presumed dead
const MAX_ATTEMPTS = 3;
const MAX_RUNNING = 4; // jobs at once on this server
const retryDelayMs = (attempt: number) => attempt * 10_000; // 10s after the first try, 20s after the second

type Job = { id: string; status: JobStatus; attempts: number };

let awake = false;
let stopping = false;
const running = new Map<string, Job>();

/**
 * Starts the loop if it isn't running. Called at startup, after creating or ending an interview,
 * and whenever the page polls a pending one, so a wake-up missed by a race costs one poll at most.
 */
export function kickWorker() {
  if (awake || stopping) return;
  awake = true;
  loop()
    .catch((error) => console.error("worker stopped:", error))
    .finally(() => {
      awake = false;
    });
}

/** Call once, when the server is told to stop. Resolves when no job is left running here, or after `drainMs`. */
export async function stopWorker(drainMs: number) {
  stopping = true;
  const deadline = Date.now() + drainMs;
  while (running.size > 0 && Date.now() < deadline) await sleep(100);
  await Promise.all([...running.values()].map(handBack));
}

async function loop() {
  do {
    while (!stopping && running.size < MAX_RUNNING) {
      const job = await claim();
      if (!job) break;
      if (stopping) {
        await handBack(job); // told to stop while claiming
        break;
      }
      running.set(job.id, job);
      work(job)
        .catch((error) => console.error(`${job.status} ${job.id}: could not record the result:`, error))
        .finally(() => running.delete(job.id));
    }
    await sleep(TICK_MS);
  } while (!stopping && (await hasWork()));
}

// Unlocks a job this server won't finish. Being shut down isn't the job's fault, so the try doesn't count.
async function handBack(job: Job) {
  await prisma.interview.updateMany({
    where: { id: job.id, status: job.status, attempts: job.attempts },
    data: { lockedUntil: null, attempts: { decrement: 1 } },
  });
}

async function hasWork(): Promise<boolean> {
  return (await prisma.interview.count({ where: { status: { in: [...JOB_STATUSES] } } })) > 0;
}

// Takes the oldest due job. The update only matches while the row is still due, so when two
// instances race for the same row, exactly one of them gets it.
async function claim(): Promise<Job | null> {
  const now = new Date();
  const due = { status: { in: [...JOB_STATUSES] }, OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }] };
  const row = await prisma.interview.findFirst({
    where: due,
    orderBy: { updatedAt: "asc" },
    select: { id: true, status: true, attempts: true },
  });
  if (!row) return null;

  const { count } = await prisma.interview.updateMany({
    where: { id: row.id, ...due },
    data: { lockedUntil: new Date(now.getTime() + LOCK_MS), attempts: { increment: 1 } },
  });
  return count === 1 ? { id: row.id, status: row.status as JobStatus, attempts: row.attempts + 1 } : null;
}

async function work(job: Job) {
  if (job.attempts > MAX_ATTEMPTS) {
    // Every try so far died with its server; the lock ran out each time.
    await giveUpJob(job.id, job.status, "The server restarted while working on this. Please try again.");
    return;
  }

  try {
    await runJob(job.id, job.status);
  } catch (error) {
    console.error(`${job.status} ${job.id} failed (try ${job.attempts} of ${MAX_ATTEMPTS}):`, error);
    if (job.attempts < MAX_ATTEMPTS) {
      // Unlock it after a short wait. The status check skips a job that moved on meanwhile.
      await prisma.interview.updateMany({
        where: { id: job.id, status: job.status },
        data: { lockedUntil: new Date(Date.now() + retryDelayMs(job.attempts)) },
      });
    } else {
      await giveUpJob(job.id, job.status, error instanceof Error ? error.message : "Unknown error");
    }
  }
}
