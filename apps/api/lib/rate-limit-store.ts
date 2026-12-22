import type { ClientRateLimitInfo, Options, Store } from "express-rate-limit";
import { prisma } from "@repo/db";

/*
 * Keeps express-rate-limit's counts in Postgres, so they survive a restart and every server
 * shares them. One upsert per request: it starts a new window or adds to the current one, and the
 * row lock makes simultaneous requests count one after another.
 */
export class PostgresStore implements Store {
  localKeys = false;
  private windowMs = 0;

  constructor(readonly prefix: string) {}

  init(options: Options) {
    this.windowMs = options.windowMs;
  }

  async increment(key: string): Promise<ClientRateLimitInfo> {
    const rows = await prisma.$queryRaw<{ hits: number; resetAt: Date }[]>`
      INSERT INTO "RateLimit" AS r ("key", "hits", "resetAt")
      VALUES (${this.prefix + key}, 1, now() + ${this.windowMs} * interval '1 millisecond')
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE WHEN r."resetAt" <= now() THEN 1 ELSE r."hits" + 1 END,
        "resetAt" = CASE WHEN r."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE r."resetAt" END
      RETURNING "hits", "resetAt"`;
    return { totalHits: rows[0]!.hits, resetTime: rows[0]!.resetAt };
  }

  async decrement(key: string) {
    await prisma.rateLimit.updateMany({ where: { key: this.prefix + key, hits: { gt: 0 } }, data: { hits: { decrement: 1 } } });
  }

  async resetKey(key: string) {
    await prisma.rateLimit.deleteMany({ where: { key: this.prefix + key } });
  }
}
