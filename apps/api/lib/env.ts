import { z } from "zod";

// An empty value in .env counts as "not set".
for (const key of Object.keys(process.env)) {
  if (process.env[key] === "") delete process.env[key];
}

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  WEB_ORIGIN: z.string().default("http://localhost:3000"),
  // How many proxies sit in front of Express: 1 locally (Next.js rewrite), 2 on Render.
  TRUST_PROXY: z.coerce.number().default(1),

  // Better Auth. Social sign-in turns on only when both of its values are set.
  BETTER_AUTH_SECRET: z.string().min(32, "must be at least 32 characters (openssl rand -base64 32)"),
  BETTER_AUTH_URL: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),

  GITHUB_TOKEN: z.string().optional(),

  OPENAI_API_KEY: z.string(),
  OPENAI_MODEL: z.string().default("gpt-6-luna"),

  FISH_API_KEY: z.string(),
  FISH_AGENT_ID: z.string(),

  // Daily caps on voice calls, which cost money.
  CALLS_PER_USER_PER_DAY: z.coerce.number().default(3),
  CALL_MINUTES_PER_DAY: z.coerce.number().default(60),
});

const result = schema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment. Check apps/api/.env:");
  console.error(z.prettifyError(result.error));
  process.exit(1);
}

export const env = result.data;
