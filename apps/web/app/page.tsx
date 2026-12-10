import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileCode2, IdCard, Mic } from "lucide-react";
import { GithubIcon, GoogleIcon, LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Hero } from "@/components/landing/hero";
import { Bento } from "@/components/landing/bento";
import { CallPanel, FrameCard } from "@/components/landing/panels";
import { Reveal } from "@/components/landing/reveal";
import { Section } from "@/components/landing/section";
import { Sky } from "@/components/landing/sky";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/* What the interviewer reads before the call, and the questions it plans from it. */
const FILES: { path: string; status: "read" | "reading" | "optional"; linkedin?: boolean }[] = [
  { path: "README.md", status: "read" },
  { path: "api/queue.ts", status: "read" },
  { path: "web/app/page.tsx", status: "reading" },
  { path: "LinkedIn · Experience", status: "optional", linkedin: true },
];

const PLANNED: { q: string; cite: string }[] = [
  { q: "Why three retries, and what happens on the fourth?", cite: "api/queue.ts:42" },
  { q: "How did you measure the 80% cache win?", cite: "README.md:18" },
  { q: "Why polling over websockets for the feed?", cite: "web/app/page.tsx:9" },
];

const STEPS = [
  { n: "01", title: "Connect", body: "Sign in with GitHub or paste a username.", points: ["Public repos via the GitHub API", "Optional LinkedIn screenshots", "Pick which projects to cover"] },
  { n: "02", title: "Talk", body: "A five-minute voice call about your work.", points: ["Five plain-English questions", "Follow-ups on vague answers", "No live coding, no editor"] },
  { n: "03", title: "Review", body: "A report you can act on the same day.", points: ["A pass or no-pass verdict", "Five scores with your quotes", "Three things to practise next"] },
];

const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["Features", "#features"], ["How it works", "#how"]] },
  { title: "Account", links: [["Sign in", "/auth"], ["Create account", "/auth?mode=signup"], ["Dashboard", "/dashboard"]] },
];

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <Hero />

      <main>
        <Section eyebrow="Built from your code" title="An interviewer that has read your repos" sub="It reads your projects, plans five questions, and only then calls you." className="bg-muted/40">
          <div className="grid gap-3 md:grid-cols-[1fr_1.3fr_1fr]">
            <Reveal className="h-full">
              <ReadsCard />
            </Reveal>
            <Reveal>
              <Sky className="grid h-full min-h-72 place-items-center p-5">
                <CallPanel className="w-full max-w-[19rem]" />
              </Sky>
            </Reveal>
            <Reveal delay={0.08} className="h-full">
              <PlanCard />
            </Reveal>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-label text-muted-foreground">
            <span className="inline-flex items-center gap-2"><GithubIcon /> GitHub</span>
            <span className="inline-flex items-center gap-2"><IdCard className="size-3.5" /> LinkedIn</span>
            <span className="inline-flex items-center gap-2"><GoogleIcon /> Google sign-in</span>
            <span className="inline-flex items-center gap-2"><Mic className="size-3.5" /> English voice</span>
          </div>
        </Section>

        <Section id="features" eyebrow="Features" title="Everything a sharp interviewer notices">
          <Bento />
        </Section>

        <Section id="how" eyebrow="How it works" title="Connect, talk, review" sub="About ten minutes from sign-in to a finished report." className="bg-muted/40">
          <ol className="grid gap-3 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 0.06} className="h-full">
                  <div className="flex h-full flex-col rounded-[14px] border border-border bg-card p-5">
                    <span className="text-caption text-live tabular-nums">{s.n}</span>
                    <h3 className="mt-6 text-body-sm font-medium">{s.title}</h3>
                    <p className="mt-1 text-caption text-muted-foreground">{s.body}</p>
                    <ul className="mt-6 grid gap-2.5 border-t border-border pt-5">
                      {s.points.map((p) => (
                        <li key={p} className="flex items-center gap-2 text-caption">
                          <span className="grid size-4 shrink-0 place-items-center rounded-full bg-live/10 text-live">
                            <Check className="size-2.5" strokeWidth={3} />
                          </span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <Link href="/auth" className={buttonVariants()}>
              Start your first interview
            </Link>
          </div>
        </Section>

        {/* Closing banner */}
        <div className="px-2 sm:px-3">
          <Sky className="px-5 pt-20 pb-28 text-center sm:pt-24 sm:pb-36">
            <Reveal>
              <span className="mx-auto grid size-10 place-items-center rounded-[10px] border border-white/25 bg-white/15">
                <LogoMark className="size-5 text-white" />
              </span>
              <h2 className="mx-auto mt-6 max-w-lg text-[1.5rem] leading-tight tracking-[-0.03em] sm:text-[1.875rem]">
                Your next interview starts with your own code
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-body text-white/80">
                Connect GitHub and your first interview is ready in under a minute.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-2">
                <Link href="/auth" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "group")}>
                  Start free <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link href="/auth" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), "border-white/30 bg-white/15 text-white hover:bg-white/25 hover:text-white")}>
                  Sign in
                </Link>
              </div>
            </Reveal>
          </Sky>
        </div>
      </main>

      <footer className="mx-auto max-w-5xl px-5 pt-16">
        <div className="grid gap-10 sm:grid-cols-[1fr_auto]">
          <div className="max-w-xs">
            <Link href="/" className="inline-flex items-center gap-2" aria-label="CodeTalk home">
              <LogoMark />
              <span className="text-title font-semibold">CodeTalk</span>
            </Link>
            <p className="mt-3 text-caption text-muted-foreground">Voice mock interviews built from your own GitHub projects.</p>
            <ModeToggle className="mt-4 -ml-1.5" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-8">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <p className="text-body-sm font-medium">{col.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="text-caption text-muted-foreground transition-colors hover:text-foreground">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p aria-hidden className="mt-12 bg-gradient-to-b from-foreground/[0.09] to-transparent bg-clip-text text-center text-[clamp(4rem,17vw,11rem)] leading-[0.8] font-semibold tracking-[-0.06em] text-transparent select-none">
          CodeTalk
        </p>
        <div className="flex flex-wrap justify-between gap-2 border-t border-border py-5 text-caption text-muted-foreground">
          <span>© 2026 CodeTalk. All rights reserved.</span>
          <span>Public repos only. Your data only feeds your own interviews.</span>
        </div>
      </footer>
    </div>
  );
}

/* Left of the call: the files being read, ticked off one by one. */
function ReadsCard() {
  return (
    <FrameCard
      className="h-full"
      media={
        <ul className="grid gap-1.5">
          {FILES.map((f) => (
            <li key={f.path} className="flex items-center gap-2 rounded-[8px] bg-card px-2.5 py-2 text-caption shadow-[0_1px_2px_oklch(0_0_0/4%)]">
              {f.linkedin ? <IdCard className="size-3.5 shrink-0 text-muted-foreground" /> : <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" />}
              <span className={cn("min-w-0 flex-1 truncate", !f.linkedin && "font-mono text-micro")}>{f.path}</span>
              {f.status === "read" && (
                <span className="grid size-4 shrink-0 place-items-center rounded-full bg-live text-white">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
              )}
              {f.status === "reading" && (
                <span className="inline-flex shrink-0 items-center gap-1.5 text-micro text-live">
                  <span className="relative flex size-1.5">
                    <span className="live-ping absolute inset-0 rounded-full bg-live" />
                    <span className="relative size-1.5 rounded-full bg-live" />
                  </span>
                  Reading
                </span>
              )}
              {f.status === "optional" && <span className="shrink-0 text-micro text-muted-foreground">Optional</span>}
            </li>
          ))}
        </ul>
      }
      title="Reads your projects"
      body="Repos, READMEs and code, plus LinkedIn if you add it."
      footer={
        <>
          <span className="font-mono">octo/job-queue</span>
          <span>Public only</span>
        </>
      }
    />
  );
}

/* Right of the call: the questions it plans, each pointing to its source. */
function PlanCard() {
  return (
    <FrameCard
      className="h-full"
      media={
        <ol className="grid gap-1.5">
          {PLANNED.map((p, i) => (
            <li key={p.q} className="rounded-[8px] bg-card px-2.5 py-2 shadow-[0_1px_2px_oklch(0_0_0/4%)]">
              <p className="flex gap-2 text-caption leading-snug">
                <span className="text-muted-foreground tabular-nums">{i + 1}</span>
                {p.q}
              </p>
              <span className="mt-1.5 ml-4 inline-flex items-center gap-1 rounded-md bg-live/10 px-1.5 py-0.5 font-mono text-micro text-live">
                <FileCode2 className="size-2.5" />
                {p.cite}
              </span>
            </li>
          ))}
        </ol>
      }
      title="Plans five questions"
      body="Each one points to the line it came from."
      footer={
        <>
          <span>Question plan</span>
          <span>+ 2 more</span>
        </>
      }
    />
  );
}
