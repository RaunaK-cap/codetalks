import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Gauge, IdCard, Lock, Mic, Quote, Waypoints } from "lucide-react";
import { GithubIcon, GoogleIcon, LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Hero } from "@/components/landing/hero";
import { FollowUps, RepoScan, ScoreBars, TypedQuestion, Waveform } from "@/components/landing/live";
import { CallPanel } from "@/components/landing/panels";
import { Reveal } from "@/components/landing/reveal";
import { Section } from "@/components/landing/section";
import { Sky } from "@/components/landing/sky";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const WHY = [
  { icon: Quote, title: "Questions cite your files", body: "Every question names the file, README line or LinkedIn entry it came from." },
  { icon: Mic, title: "Five minutes, voice only", body: "Short enough to do before a real call. Long enough to find the gaps.", sky: true },
  { icon: Waypoints, title: "Follow-ups when you're vague", body: "A loose answer gets a second, sharper question, like a real interviewer." },
  { icon: Lock, title: "Public repos only", body: "Read through the official GitHub API. Nothing private, nothing kept." },
  { icon: Gauge, title: "Five honest scores", body: "Depth, correctness, ownership, communication and tradeoffs." },
  { icon: IdCard, title: "Your LinkedIn too", body: "Add profile screenshots and the questions cover your roles as well." },
];

const STATS: [string, string][] = [
  ["5 min", "Every call, start to finish"],
  ["5", "Questions from your own code"],
  ["5", "Scores in every report"],
  ["0", "Private repos read, ever"],
];

const STEPS = [
  { n: "01", title: "Connect", body: "Sign in with GitHub or paste a username.", points: ["Public repos via the GitHub API", "Optional LinkedIn screenshots", "Pick which projects to cover"] },
  { n: "02", title: "Talk", body: "A five-minute voice call about your work.", points: ["Five plain-English questions", "Follow-ups on vague answers", "No live coding, no editor"], sky: true },
  { n: "03", title: "Review", body: "A report you can act on the same day.", points: ["A pass or no-pass verdict", "Five scores with your quotes", "Three things to practise next"] },
];

const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["Why CodeTalk", "#why"], ["Features", "#features"], ["How it works", "#how"]] },
  { title: "Account", links: [["Sign in", "/auth"], ["Create account", "/auth?mode=signup"], ["Dashboard", "/dashboard"]] },
];

/* One tile of the features bento: a live demo on top, words below. */
function Tile({ title, body, children, className }: { title: string; body: string; children: React.ReactNode; className?: string }) {
  return (
    <Reveal className={cn("flex flex-col overflow-hidden rounded-[14px] border border-border bg-muted/40", className)}>
      <div className="relative flex flex-1 items-center justify-center p-5 sm:p-7">{children}</div>
      <div className="p-5 pt-0">
        <h3 className="text-title font-medium">{title}</h3>
        <p className="mt-1 max-w-sm text-body-sm text-muted-foreground">{body}</p>
      </div>
    </Reveal>
  );
}

/* A white mini window inside a bento tile. */
function Mini({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("w-full rounded-[10px] border border-border bg-card p-3.5 shadow-[0_10px_30px_-18px_oklch(0.3_0.1_262/40%)]", className)}>{children}</div>;
}

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <Hero />

      <main>
        <Section id="why" eyebrow="Why CodeTalk" title="Why people practise with CodeTalk" sub="Generic question banks don't know what you built. CodeTalk reads it first.">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <li key={w.title}>
                <Reveal delay={i * 0.05} className="h-full">
                  {w.sky ? (
                    <div className="sky-tile h-full rounded-[14px] p-5 text-white">
                      <span className="grid size-8 place-items-center rounded-[8px] bg-white/15">
                        <w.icon className="size-4" strokeWidth={1.75} />
                      </span>
                      <h3 className="mt-10 text-title font-medium">{w.title}</h3>
                      <p className="mt-1 text-body-sm text-white/80">{w.body}</p>
                    </div>
                  ) : (
                    <div className="h-full rounded-[14px] border border-border bg-muted/40 p-5 transition-colors hover:bg-muted/70">
                      <span className="grid size-8 place-items-center rounded-[8px] border border-border bg-card">
                        <w.icon className="size-4 text-foreground/75" strokeWidth={1.75} />
                      </span>
                      <h3 className="mt-10 text-title font-medium">{w.title}</h3>
                      <p className="mt-1 text-body-sm text-muted-foreground">{w.body}</p>
                    </div>
                  )}
                </Reveal>
              </li>
            ))}
          </ul>
        </Section>

        <Section eyebrow="Built from your code" title="An interviewer that has read your repos" sub="It reads your projects, plans five questions, and only then calls you." className="bg-muted/40">
          <div className="grid gap-3 md:grid-cols-[1fr_1.3fr_1fr]">
            <div className="grid gap-3">
              {STATS.slice(0, 2).map(([v, l]) => (
                <Stat key={l} value={v} label={l} />
              ))}
            </div>
            <Reveal>
              <Sky className="grid h-full min-h-72 place-items-center p-5">
                <CallPanel className="w-full max-w-[19rem]" />
              </Sky>
            </Reveal>
            <div className="grid gap-3">
              {STATS.slice(2).map(([v, l]) => (
                <Stat key={l} value={v} label={l} />
              ))}
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-label text-muted-foreground">
            <span className="inline-flex items-center gap-2"><GithubIcon /> GitHub</span>
            <span className="inline-flex items-center gap-2"><IdCard className="size-3.5" /> LinkedIn</span>
            <span className="inline-flex items-center gap-2"><GoogleIcon /> Google sign-in</span>
            <span className="inline-flex items-center gap-2"><Mic className="size-3.5" /> English voice</span>
          </div>
        </Section>

        <Section id="features" eyebrow="Features" title="Everything a sharp interviewer notices" sub="Each tile below is running live.">
          <div className="grid gap-3 md:grid-cols-5">
            <Tile className="md:col-span-3" title="Questions from your files" body="Built from a file, a README claim or a LinkedIn line, and it tells you which.">
              <Mini className="max-w-sm">
                <TypedQuestion />
              </Mini>
            </Tile>
            <Tile className="md:col-span-2" title="It reads before it asks" body="Your public repos, file by file, through the GitHub API.">
              <Mini className="max-w-xs">
                <RepoScan />
              </Mini>
            </Tile>
            <Tile className="md:col-span-2" title="Follow-ups on vague answers" body="Say something loose and the next question digs in.">
              <Mini className="max-w-xs">
                <FollowUps />
              </Mini>
            </Tile>
            <Tile className="md:col-span-3" title="A report with receipts" body="Five scores, a verdict, and the exact words where each answer fell short.">
              <div className="grid w-full max-w-md gap-3 sm:grid-cols-[1fr_9rem]">
                <Mini>
                  <ScoreBars />
                </Mini>
                <Mini className="flex flex-col justify-between">
                  <p className="text-micro text-muted-foreground">You said</p>
                  <p className="mt-1 text-caption leading-snug">“It just… expires after a while.”</p>
                  <Waveform bars={14} className="mt-3 h-4 text-live/60" />
                </Mini>
              </div>
            </Tile>
          </div>
        </Section>

        <Section id="how" eyebrow="How it works" title="Connect, talk, review" sub="About ten minutes from sign-in to a finished report." className="bg-muted/40">
          <ol className="grid gap-3 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 0.06} className="h-full">
                  <div className={cn("flex h-full flex-col rounded-[14px] p-5", s.sky ? "sky-tile text-white" : "border border-border bg-card")}>
                    <span className={cn("text-caption tabular-nums", s.sky ? "text-white/70" : "text-live")}>{s.n}</span>
                    <h3 className="mt-6 text-h3 font-semibold tracking-[-0.02em]">{s.title}</h3>
                    <p className={cn("mt-1 text-body-sm", s.sky ? "text-white/80" : "text-muted-foreground")}>{s.body}</p>
                    <ul className={cn("mt-6 grid gap-2.5 border-t pt-5", s.sky ? "border-white/20" : "border-border")}>
                      {s.points.map((p) => (
                        <li key={p} className="flex items-center gap-2 text-body-sm">
                          <span className={cn("grid size-4 shrink-0 place-items-center rounded-full", s.sky ? "bg-white/20" : "bg-live/10 text-live")}>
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
            <Link href="/auth?mode=signup" className={buttonVariants()}>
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
                <Link href="/auth?mode=signup" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "group")}>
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
            <p className="mt-3 text-body-sm text-muted-foreground">Voice mock interviews built from your own GitHub projects.</p>
            <ModeToggle className="mt-4 -ml-1.5" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-8">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <p className="text-body-sm font-medium">{col.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="text-body-sm text-muted-foreground transition-colors hover:text-foreground">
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Reveal className="flex flex-col justify-between rounded-[14px] border border-border bg-card p-5">
      <p className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">{value}</p>
      <p className="mt-8 text-body-sm text-muted-foreground">{label}</p>
    </Reveal>
  );
}
