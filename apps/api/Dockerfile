# The API (Express on Bun). Build from the repo root: docker build -f apps/api/Dockerfile .
FROM docker.io/oven/bun:1.3.14-slim AS base
WORKDIR /app
# Every workspace's package.json, or --frozen-lockfile refuses to run.
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/api-worker/package.json apps/api-worker/
COPY apps/web/package.json apps/web/
COPY packages/contracts/package.json packages/contracts/
COPY packages/db/package.json packages/db/
COPY packages/eslint-config/package.json packages/eslint-config/
COPY packages/tailwind-config/package.json packages/tailwind-config/
COPY packages/typescript-config/package.json packages/typescript-config/

# Needs the Prisma CLI, which the final image doesn't.
FROM base AS prisma
RUN bun install --frozen-lockfile --filter @repo/db
COPY packages/db packages/db
RUN bun run --cwd packages/db db:generate

FROM base
# Without peers: Better Auth and Prisma list Next.js and the Prisma CLI there, 700 MB the API never loads.
RUN bun install --frozen-lockfile --production --omit peer --filter api && rm -rf /root/.bun/install/cache
COPY packages/contracts packages/contracts
COPY packages/db packages/db
COPY --from=prisma /app/packages/db/generated packages/db/generated
COPY apps/api apps/api
ENV NODE_ENV=production PORT=4000
USER bun
WORKDIR /app/apps/api
EXPOSE 4000
# Not "bun run": the server must be the main process, so it gets SIGTERM and can hand its jobs back.
CMD ["bun", "index.ts"]
