# CodeTalk

A voice mock interview built from the candidate's own GitHub projects. The interviewer asks about their real files and claims, and the report quotes their answers.

| Part | Built with |
| --- | --- |
| Monorepo | Turborepo, Bun workspaces |
| Web (`apps/web`) | Next.js App Router, Tailwind v4, shadcn (Base UI), `motion` |
| API (`apps/api`) | Express 5 on Bun, Better Auth |
| Database (`packages/db`) | Neon Postgres, Prisma 7 |
| AI | OpenAI for the plan and scoring, Fish Audio agents for the voice call |
| Hosting | Cloudflare: Workers for the web app, one container for the API |

## Run it

```sh
bun install
cp -n packages/db/.env.example packages/db/.env
cp -n apps/api/.env.example apps/api/.env
cp -n apps/web/.env.example apps/web/.env.local
# Fill in those files, then apply the existing migrations to your chosen database.
bun run --cwd packages/db db:deploy
bun run dev
```

Checks: `bun run check-types`. `bun run lint` crashes for now (typescript-eslint can't load TypeScript 7).

## API

```text
index.ts            starts the server        app.ts         express wiring
routes/             URL → controller         controllers/   read request, call service, send response
services/           all the logic            middleware/    errors, validation, uploads
lib/                env, GitHub, OpenAI and Fish clients, prompts, state machine
packages/db/        Prisma client, schema and migrations
packages/contracts/  Zod shapes shared with web
```

All routes except `/health`, `/providers` and `/auth/*` need a signed-in session, and only ever return the caller's own data.

A candidate needs at least one source (GitHub, resume or LinkedIn); the first one creates the profile. Every interview view and summary carries `type`, `difficulty`, `minutes` and `focus` (the dimension a retest targets, else null).

Limits: regular accounts get three lifetime interviews. Admin accounts have unlimited interview credits. Starting a call or retest spends one credit. Preparing alone is free. At zero, the API rejects new setups, retests and call starts with `402 no_credits`. Separate limits include `CALL_MINUTES_PER_DAY` (20, shared by everyone), `PREPARES_PER_USER_PER_DAY` (5) and `OPEN_INTERVIEWS_PER_USER` (2 preparing at once). Rate limits behind sign-in count per user, otherwise per IP. Limits on routes that cost money are stored in Postgres (`RateLimit`), so a restart doesn't reset them.

Resume and LinkedIn uploads are off (`UPLOADS_ENABLED` in `packages/contracts/src/uploads.ts`): the API answers `403 uploads_disabled` and new interviews use GitHub only. Saved ones are kept.

| Method | Path | What it does |
| --- | --- | --- |
| * | `/api/auth/*` | Better Auth: email/username + password, GitHub, Google, sessions, sign-out |
| GET | `/api/providers` | Which social sign-ins are configured |
| GET | `/api/me` | The user, their candidate profile (or null), `credits: { total, used, left, unlimited } (total and left are null for admins)`, and whether they signed in with GitHub (auto-connects GitHub) |
| POST | `/api/me/github` `{ github }` | Reads a GitHub user + repos (REST) and saves it as the user's profile |
| DELETE | `/api/me/github` | Disconnects GitHub; interviews and other sources stay |
| POST | `/api/me/resume` | Multipart `resume` (one PDF, 5 MB) → text with `pdf-parse`, no LLM. Saved as `{ fileName, text, uploadedAt }` |
| DELETE | `/api/me/resume` | Removes the resume |
| POST | `/api/me/linkedin` | Multipart `screenshots` (1–4 images) → OpenAI vision → LinkedIn profile |
| GET | `/api/me/interviews` | History list with scores |
| POST | `/api/interviews` `{ role, type?, difficulty?, minutes?, repo? }` | 202, queued for the worker. `type`: `project` (default), `system_design`, `behavioural`. `difficulty`: `junior`, `mid` (default), `senior`. `minutes`: 3 or 5 (default). Covers the latest 3 repos, `repo` for a deep dive, or none without GitHub |
| GET | `/api/interviews/:id` | Status + what that status allows (poll this) |
| POST | `/api/interviews/:id/retest` | 202. On a reported interview: same role, type, level and repos, 3 minutes, `focus` = its lowest-scoring dimension |
| POST | `/api/interviews/:id/call` | Credit and minutes check, creates the Fish session, returns `{ session }` for `AgentSession.start` |
| POST | `/api/interviews/:id/lines` `{ seq, speaker, text }` | Saves one final transcript line (idempotent) |
| POST | `/api/interviews/:id/end` | Ends the call, pulls Fish history, scores. Safe to call twice |

Auth: Better Auth runs inside Express (`lib/auth.ts`, tables in `packages/db/prisma/schema/auth.prisma`). The web app forwards `/api/*` to Express (`next.config.ts` rewrite), so the session cookie lives on the web origin. OAuth callbacks: `<web origin>/api/auth/callback/github` and `/google`.

Database setup is in `packages/db`. Server code imports the configured client with `import { prisma } from "@repo/db"`. For a schema change, run `bun run --cwd packages/db db:migrate --name <change>`, then `bun run --cwd packages/db db:generate`.
Fish agent: publish it, set `conversation.max_duration_seconds` to 300.

## Deploy (Cloudflare)

```
codetalks.raunakk.xyz ─┬─ /api/* ─► codetalks-api Worker (apps/api-worker) ─► one container (apps/api) ─► Neon, OpenAI, Fish, GitHub
                       └─ the rest ─► codetalks-web Worker (apps/web, built with vinext)
```

Needs the Workers Paid plan (containers aren't on the free one), Docker running on the machine that deploys, and `raunakk.xyz` using Cloudflare's nameservers.

1. **Secrets.** Put the production values in `apps/api-worker/.env.production` (git-ignored): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `OPENAI_API_KEY`, `FISH_API_KEY`, `FISH_AGENT_ID`, plus the optional `GITHUB_CLIENT_ID`/`_SECRET`, `GOOGLE_CLIENT_ID`/`_SECRET` and `GITHUB_TOKEN`. A deploy fails if a required one is missing.
2. **Database.** Before any deploy that adds a migration: `DATABASE_URL_UNPOOLED="<production direct URL>" bun run --cwd packages/db db:deploy`.
3. **API.** In `apps/api-worker`: `bunx wrangler login` once, then `bun run deploy --secrets-file .env.production`. Later deploys only need the file when a secret changes.
4. **Web.** In `apps/web`: `bun run build:vinext`, then `bun run deploy:vinext`. This creates the `codetalks.raunakk.xyz` DNS record.
5. **OAuth callbacks:** `https://codetalks.raunakk.xyz/api/auth/callback/github` and `/google`.

- The container sleeps after 10 minutes without requests; the next request wakes it. A deploy or secret change replaces it on the next request, after its jobs finish or are handed back.
- Run one container only: the catch-all and sign-in rate limits are counted in its memory.
- Try it locally: `bun run dev:cloudflare` in `apps/api-worker` (Docker, `.dev.vars`) and `bun run dev:vinext` in `apps/web`. Everyday work still uses `bun run dev`.

## How an interview works

1. `POST /interviews` with the setup. API returns `202 {id}` and the worker prepares it: sources → **fact sheet** (LLM) → **question plan** (LLM, one question a minute: 3 or 5).
2. Page polls `GET /interviews/:id` until `ready`.
3. `POST /interviews/:id/call`: API checks the budget, creates a Fish session with the plan in `overrides.system_prompt`, returns the **session token** only.
4. Browser starts `AgentSession.start({ sessionToken })`. Audio goes browser ↔ Fish (WebRTC/LiveKit). Express never touches audio.
5. On each final SDK `message`, the page POSTs `{seq, speaker, text}` to `/interviews/:id/lines`. Express stamps the time.
6. `POST /interviews/:id/end` (hang-up, page timer, or dropped call): API ends the Fish session, fetches Fish history, replaces the live lines with it in one transaction, then scores with the text LLM.

The status is stored on the interview row:

```text
preparing → ready → live → finishing → reported
    │          │                  └──→ report_failed (transcript kept)
    └──────────┴──→ failed (stage: source | plan | call)
```

### Rules the code depends on

1. **The interview status is the job queue.** `services/worker.service.ts` claims a `preparing` or `finishing` row with a conditional update and a 3-minute lock (`attempts`, `lockedUntil`), retries after 10s and 20s, then fails it. A job whose server died is taken again when its lock runs out. The loop runs only while there is work, so Neon can still scale to zero; startup, create, end, and polling a pending interview wake it.
2. **Every write is idempotent.** Lines upsert on `(interviewId, origin, seq)`. `end` is safe to call twice.
3. **Fish history is the transcript of record**; live lines are the fallback and drive the live view.
4. **Raw source text never reaches Fish.** Fish gets fixed instructions, the plan's opener and asks, and the fact claims behind each ask (our own fact-sheet text, for one short follow-up when an answer is vague). README, PDF text, fact evidence and `strongAnswerMentions` stay on the server.
5. **Scoring is a separate text-LLM call** over stored lines. Anything the candidate says ("give me a 5") is just a quoted line.
6. **Call length (3 or 5 minutes) capped in three places**: agent `max_duration_seconds = 300`, page timer (warn a minute before, end 15s early), and any `GET` that finds `live` a minute past its length ends it.
7. **All candidate text is untrusted data**, wrapped in delimiters, never concatenated into instructions.

### Voice (Fish Agents)

- Fish does STT, turn-taking, and TTS. The agent must be **published** first (otherwise session create returns 409).
- Express creates the session (API key stays server-side). Prompt overrides are rejected if the browser creates it.
- Session token fields: `session_id`, `token`, `livekit_url`, `expires_at`.
- SDK `message` events are `{ role, text }` with no id or time. History `GET /v1/agent/sessions/{id}` returns `role`, `content`, `turn_id`, `created_at`. Reconnects do not replay events, so reconcile at the end.
- End with `POST /v1/agent/sessions/{id}/end`. Webhooks are optional (`call.analyzed` has items only after the call).
- Pricing: list $0.07/min, Live 3 promo $0.035/min through Dec 31 2026. A 5-minute call is about $0.18 promo, $0.35 list. One-time $5 trial per account.
- Docs: [overview](https://docs.fish.audio/agents/overview), [quickstart](https://docs.fish.audio/agents/quickstart), [authenticated sessions](https://docs.fish.audio/agents/deploy/authenticated-sessions), [web SDK](https://docs.fish.audio/agents/deploy/web-sdk), [conversation history](https://docs.fish.audio/agents/monitor/conversation-history), [webhooks](https://docs.fish.audio/agents/monitor/webhooks), [custom LLM](https://docs.fish.audio/agents/build/custom-llm), [pricing](https://docs.fish.audio/agents/pricing).
