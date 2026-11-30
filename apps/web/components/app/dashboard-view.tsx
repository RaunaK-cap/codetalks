"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import useSWR from "swr";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ChevronRight, Lock, Phone } from "lucide-react";
import type { Dimension, InterviewSummary } from "@repo/contracts";
import { Card, CardHead, MonoLabel } from "@/components/app/card";
import { ErrorNote, Skeleton } from "@/components/app/states";
import { GithubIcon } from "@/components/logo";
import { Waveform } from "@/components/landing/waveform";
import { buttonVariants } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/me";
import {
  DIMENSIONS,
  DIMENSION_LABEL,
  ROLE_LABEL,
  STATUS_LABEL,
  average,
  formatDate,
  practiceAgainHref,
  reposTitle,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

type Scored = InterviewSummary & { scores: NonNullable<InterviewSummary["scores"]> };

const ease = [0.16, 1, 0.3, 1] as const;
const scoreOf = (i: Scored, d: Dimension) => i.scores.find((s) => s.dimension === d)?.score ?? 0;
const overallOf = (i: Scored) => average(i.scores.map((s) => s.score)) ?? 0;
const dimAvg = (scored: Scored[], d: Dimension) => average(scored.map((i) => scoreOf(i, d))) ?? 0;

/* ---------- motion helpers ---------- */

function Rise({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease, delay: i * 0.06 }}
    >
      {children}
    </motion.div>
  );
}

function CountUp({ value, decimals = 1, signed = false }: { value: number; decimals?: number; signed?: boolean }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) return setShown(value);
    let raf = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 800);
      setShown(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  const text = shown.toFixed(decimals);
  return <>{signed && value > 0 ? `+${text}` : text}</>;
}

function Bar({ value, accent, delay = 0 }: { value: number; accent?: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="block h-1.5 overflow-hidden rounded-full bg-foreground/[0.06]">
      <motion.span
        className={cn("block h-full origin-left rounded-full", accent ? "bg-live" : "bg-foreground")}
        initial={reduce ? false : { scaleX: 0 }}
        animate={{ scaleX: value / 5 }}
        transition={{ duration: 0.9, ease, delay }}
      />
    </span>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/* ---------- sections ---------- */

function Greeting({ name, line }: { name: string; line: string }) {
  return (
    <Rise className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <h1 className="text-[1.375rem] leading-tight font-medium tracking-[-0.035em] sm:text-[1.625rem]">
        {greeting()}, {name}. <span className="block text-muted-foreground sm:inline">{line}</span>
      </h1>
      <p className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
        {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
      </p>
    </Rise>
  );
}

/* The one thing to do next, with a quiet live visual on the right. */
function NextUp({
  label,
  title,
  soft,
  body,
  primary,
  secondary,
}: {
  label: string;
  title: string;
  soft: string;
  body: ReactNode;
  primary: { label: string; href: string; icon?: ReactNode };
  secondary?: { label: string; href: string };
}) {
  return (
    <Card className="grid overflow-hidden md:grid-cols-[1.45fr_1fr]">
      <div className="flex flex-col p-5 sm:p-6">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex size-1.5">
            <span className="live-ping absolute inset-0 rounded-full bg-live" />
            <span className="relative size-1.5 rounded-full bg-live" />
          </span>
          <MonoLabel>{label}</MonoLabel>
        </span>
        <h2 className="mt-4 text-[1.25rem] leading-[1.15] font-medium tracking-[-0.03em] sm:text-[1.5rem]">
          {title} <span className="text-muted-foreground">{soft}</span>
        </h2>
        <div className="mt-2.5 max-w-md text-[0.8125rem] leading-relaxed text-muted-foreground">{body}</div>
        <div className="mt-6 flex flex-wrap gap-2 md:mt-auto md:pt-6">
          <Link href={primary.href} className={buttonVariants({ shape: "soft" })}>
            {primary.icon ?? <Phone />} {primary.label}
          </Link>
          {secondary && (
            <Link href={secondary.href} className={buttonVariants({ variant: "outline", shape: "soft" })}>
              {secondary.label} <ArrowUpRight />
            </Link>
          )}
        </div>
      </div>
      <div className="dot-grid relative hidden min-h-[13rem] place-items-center border-l border-border bg-muted/50 md:grid">
        <div className="grid justify-items-center gap-4">
          <div className="relative grid size-24 place-items-center">
            <span className="live-ping absolute inset-3 rounded-full bg-live/20" />
            <span className="absolute inset-0 rounded-full border border-border bg-card shadow-soft" />
            <span className="relative font-dot text-[1.625rem] leading-none font-bold">
              5<span className="font-mono font-normal">:</span>00
            </span>
          </div>
          <Waveform bars={22} className="h-6" />
        </div>
      </div>
    </Card>
  );
}

function Kpis({ scored, all }: { scored: Scored[]; all: InterviewSummary[] }) {
  const overall = scored.map(overallOf);
  const avg = average(overall);
  const delta = scored.length >= 2 ? overallOf(scored[0]!) - overallOf(scored[1]!) : null;
  const weekAgo = Date.now() - 7 * 864e5;
  const thisWeek = all.filter((i) => Date.parse(i.createdAt) > weekAgo).length;
  const best = scored.length ? [...DIMENSIONS].sort((a, b) => dimAvg(scored, b) - dimAvg(scored, a))[0]! : null;

  const cells: { label: string; value: ReactNode; hint: string; accent?: boolean }[] = [
    {
      label: "Average score",
      value: avg === null ? "—" : (
        <>
          <CountUp value={avg} />
          <span className="text-[0.875rem] text-muted-foreground">/5</span>
        </>
      ),
      hint: scored.length ? `Across ${scored.length} scored` : "After your first report",
      accent: true,
    },
    {
      label: "Last change",
      value:
        delta === null ? (
          "—"
        ) : (
          <span className="inline-flex items-center gap-1">
            <CountUp value={delta} signed />
            {delta >= 0 ? (
              <ArrowUpRight className="size-4 text-live" />
            ) : (
              <ArrowDownRight className="size-4 text-muted-foreground" />
            )}
          </span>
        ),
      hint: delta === null ? "Needs two reports" : "Since the interview before",
    },
    {
      label: "Interviews",
      value: <CountUp value={all.length} decimals={0} />,
      hint: `${thisWeek} this week`,
    },
    {
      label: "Strongest area",
      value: best ? DIMENSION_LABEL[best] : "—",
      hint: best ? `${dimAvg(scored, best).toFixed(1)} average` : "After your first report",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-border bg-border lg:grid-cols-4">
      {cells.map((c) => (
        <div key={c.label} className="bg-card p-4 sm:p-5">
          <p className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.06em] text-muted-foreground uppercase">
            <span className={cn("size-1.5 rounded-[2px]", c.accent ? "bg-live" : "bg-foreground/25")} />
            {c.label}
          </p>
          <p className="mt-3 truncate text-[1.375rem] leading-none font-medium tracking-[-0.03em] tabular-nums sm:text-[1.625rem]">
            {c.value}
          </p>
          <p className="mt-2 truncate font-mono text-[0.625rem] text-muted-foreground">{c.hint}</p>
        </div>
      ))}
    </div>
  );
}

function Skills({ scored }: { scored: Scored[] }) {
  const sorted = [...DIMENSIONS].sort((a, b) => dimAvg(scored, a) - dimAvg(scored, b));
  const weakest = scored.length ? sorted[0] : null;

  return (
    <Card className="h-full">
      <CardHead
        title="Skills"
        hint={scored.length ? `Average of ${scored.length} scored interview${scored.length === 1 ? "" : "s"}` : "Five dimensions, scored 1 to 5"}
      />
      <ul className="grid gap-3.5 p-5">
        {DIMENSIONS.map((d, i) => {
          const v = scored.length ? dimAvg(scored, d) : 0;
          const weak = d === weakest;
          return (
            <li key={d} className="grid grid-cols-[7.5rem_1fr_2.25rem] items-center gap-3">
              <span className="flex items-center gap-1.5 truncate font-mono text-[0.6875rem] text-foreground/75">
                {DIMENSION_LABEL[d]}
                {weak && <span className="rounded bg-live/10 px-1 py-px text-[0.5625rem] text-live">weakest</span>}
              </span>
              <Bar value={v} accent={weak} delay={0.2 + i * 0.06} />
              <span className="text-right font-mono text-[0.6875rem] tabular-nums">{scored.length ? v.toFixed(1) : "–"}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function TrendChart({ values }: { values: number[] }) {
  const reduce = useReducedMotion();
  const w = 320;
  const h = 120;
  const px = 4;
  const py = 10;
  const pts = values.map((v, i) => {
    const x = px + (i * (w - px * 2)) / Math.max(1, values.length - 1);
    const y = h - py - ((v - 1) / 4) * (h - py * 2);
    return [x, y] as const;
  });
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${d} L${pts.at(-1)![0]},${h} L${pts[0]![0]},${h} Z`;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-32 w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="trend-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--live)" stopOpacity="0.18" />
            <stop offset="1" stopColor="var(--live)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[1, 2, 3, 4, 5].map((g) => {
          const y = h - py - ((g - 1) / 4) * (h - py * 2);
          return <line key={g} x1="0" x2={w} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.07" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />;
        })}
        <motion.path d={area} fill="url(#trend-fill)" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} />
        <motion.path
          d={d}
          fill="none"
          stroke="var(--live)"
          strokeWidth="1.75"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease, delay: 0.2 }}
        />
      </svg>
      {/* Dots in HTML so they stay round when the SVG stretches. */}
      {pts.map(([x, y], i) => (
        <span
          key={i}
          className={cn(
            "absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card",
            i === pts.length - 1 ? "bg-live" : "bg-foreground/40",
          )}
          style={{ left: `${(x / w) * 100}%`, top: `${(y / h) * 100}%` }}
        />
      ))}
    </div>
  );
}

function Trend({ scored }: { scored: Scored[] }) {
  const values = [...scored].reverse().slice(-10).map(overallOf);
  const last = values.at(-1);

  return (
    <Card className="flex h-full flex-col">
      <CardHead
        title="Trend"
        hint="Overall score per interview"
        action={last !== undefined && <span className="font-mono text-[0.75rem] tabular-nums">{last.toFixed(1)}<span className="text-muted-foreground">/5</span></span>}
      />
      <div className="mt-auto p-5 pt-4">
        {values.length >= 2 ? (
          <>
            <TrendChart values={values} />
            <div className="mt-2 flex justify-between font-mono text-[0.5625rem] text-muted-foreground">
              <span>{values.length} interviews ago</span>
              <span>Latest</span>
            </div>
          </>
        ) : (
          <div className="dot-grid grid h-32 place-items-center rounded-xl border border-dashed border-foreground/[0.14] bg-muted/40 px-6 text-center">
            <p className="max-w-[16rem] text-[0.75rem] text-muted-foreground">
              {values.length ? "Your trend line starts after the second report." : "Take an interview to start your trend line."}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}

function Focus({ latest }: { latest: Scored | undefined }) {
  const { data, isLoading } = useSWR(latest ? ["interview", latest.id] : null, () => api.getInterview(latest!.id));
  const report = data?.status === "reported" ? data.report : null;

  return (
    <Card className="h-full">
      <CardHead
        title="Next focus"
        hint={latest ? `From ${reposTitle(latest.repos)}, ${formatDate(latest.createdAt)}` : "Three things to practise"}
      />
      <div className="p-5 pt-4">
        {!latest ? (
          <p className="text-[0.8125rem] text-muted-foreground">Your next focus areas show up here after the first report.</p>
        ) : isLoading || !report ? (
          <div className="grid gap-2.5">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-5/6" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        ) : (
          <ol className="grid gap-3">
            {report.nextFocus.map((f, i) => (
              <motion.li
                key={f}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease, delay: 0.1 + i * 0.08 }}
                className="grid grid-cols-[1.5rem_1fr] gap-2 text-[0.8125rem] leading-relaxed"
              >
                <span className="grid size-5 place-items-center rounded-md border border-border font-mono text-[0.5625rem] text-muted-foreground">
                  {i + 1}
                </span>
                {f}
              </motion.li>
            ))}
          </ol>
        )}
      </div>
    </Card>
  );
}

function RecentList({ all }: { all: InterviewSummary[] }) {
  return (
    <Card className="h-full">
      <CardHead
        title="Recent interviews"
        hint={`${all.length} in total`}
        action={
          <Link href="/history" className="inline-flex items-center gap-1 font-mono text-[0.6875rem] text-muted-foreground hover:text-foreground">
            View all <ArrowRight className="size-3" />
          </Link>
        }
      />
      {all.length ? (
        <ul className="mt-3 divide-y divide-border border-t border-border">
          {all.slice(0, 5).map((i) => {
            const score = i.scores ? average(i.scores.map((s) => s.score)) : null;
            const href = i.status === "ready" || i.status === "live" ? `/interviews/${i.id}/call` : `/interviews/${i.id}`;
            return (
              <li key={i.id}>
                <Link href={href} className="group flex items-center gap-3 px-5 py-3 transition-colors hover:bg-foreground/[0.02]">
                  <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-muted/60">
                    <GithubIcon className="size-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.8125rem] font-medium">{reposTitle(i.repos)}</span>
                    <span className="block truncate font-mono text-[0.625rem] text-muted-foreground">
                      {ROLE_LABEL[i.role]} · {formatDate(i.createdAt)}
                    </span>
                  </span>
                  {score !== null ? (
                    <span className="font-mono text-[0.75rem] tabular-nums">
                      {score.toFixed(1)}
                      <span className="text-muted-foreground">/5</span>
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 font-mono text-[0.5625rem]",
                        i.status === "failed" || i.status === "report_failed"
                          ? "border-destructive/30 text-destructive"
                          : "border-border text-muted-foreground",
                      )}
                    >
                      {STATUS_LABEL[i.status]}
                    </span>
                  )}
                  <ChevronRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-5 pt-4 text-[0.8125rem] text-muted-foreground">Nothing yet. Your interviews will be listed here.</p>
      )}
    </Card>
  );
}

/* First run: what to do, in order. */
function Onboarding() {
  const steps = [
    { title: "Connect GitHub", body: "We read your profile and latest repos. Read-only, public repos.", href: "/sources", cta: "Connect" },
    { title: "Add LinkedIn", body: "Optional. A few screenshots of your profile add context." },
    { title: "Take your first interview", body: "Five minutes, voice only, then a scored report." },
  ];
  return (
    <Card className="overflow-hidden">
      <ol className="divide-y divide-border">
        {steps.map((s, i) => {
          const current = i === 0;
          return (
            <li key={s.title} className={cn("flex items-center gap-4 p-5", !current && "opacity-60")}>
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full font-mono text-[0.6875rem]",
                  current ? "bg-foreground text-background" : "border border-border text-muted-foreground",
                )}
              >
                {current ? i + 1 : <Lock className="size-3" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.875rem] font-medium">{s.title}</span>
                <span className="block text-[0.75rem] text-muted-foreground">{s.body}</span>
              </span>
              {s.href && (
                <Link href={s.href} className={buttonVariants({ size: "sm", shape: "soft" })}>
                  <GithubIcon /> {s.cta}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-3">
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="mt-3 h-52 w-full rounded-[14px]" />
      <Skeleton className="h-24 w-full rounded-[14px]" />
      <div className="grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-56 rounded-[14px]" />
        <Skeleton className="h-56 rounded-[14px]" />
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export function DashboardView() {
  const { user, candidate, isLoading, error, mutate } = useMe();
  const list = useSWR(candidate ? "interviews" : null, api.listInterviews);

  if (error) return <ErrorNote message={errorMessage(error)} onRetry={() => mutate()} />;
  if (isLoading || !user) return <DashboardSkeleton />;

  const first = (user.name || candidate?.github.name || candidate?.github.login || "there").split(" ")[0]!;

  if (!candidate) {
    return (
      <>
        <Greeting name={first} line="Let's set up your first interview." />
        <Rise i={1} className="mt-6">
          <Onboarding />
        </Rise>
      </>
    );
  }

  if (list.error) return <ErrorNote message={errorMessage(list.error)} onRetry={() => list.mutate()} />;
  if (list.isLoading || !list.data) return <DashboardSkeleton />;

  const all = list.data;
  const scored = all.filter((i): i is Scored => i.status === "reported" && i.scores !== null);
  const latest = scored[0];
  const pending = all.find((i) => i.status === "ready" || i.status === "live");
  const latestRepos = candidate.github.repos
    .filter((r) => !r.isFork)
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt))
    .slice(0, 3)
    .map((r) => r.fullName);

  let next: Parameters<typeof NextUp>[0];
  if (pending) {
    next = {
      label: "Ready when you are",
      title: "Your interview is ready.",
      soft: "Five minutes, voice only.",
      body: <>The questions for {reposTitle(pending.repos)} are written. Find a quiet spot and join the call.</>,
      primary: { label: "Join the call", href: `/interviews/${pending.id}/call` },
    };
  } else if (!latest) {
    next = {
      label: "Next interview",
      title: "Take your first interview.",
      soft: "It's about your own code.",
      body: latestRepos.length ? (
        <>We'll read your latest projects ({reposTitle(latestRepos)}) and ask five plain-English questions about them.</>
      ) : (
        <>Push a repo to GitHub first, then come back. Interviews are built from your own projects.</>
      ),
      primary: { label: "Start a 5-minute call", href: "/interviews/new" },
    };
  } else {
    const sorted = [...DIMENSIONS].sort((a, b) => dimAvg(scored, a) - dimAvg(scored, b));
    const weak = sorted[0]!;
    next = {
      label: "Next interview",
      title: `Work on ${DIMENSION_LABEL[weak].toLowerCase()}.`,
      soft: `Your lowest area, at ${dimAvg(scored, weak).toFixed(1)}/5.`,
      body: (
        <>
          Last time: {reposTitle(latest.repos)} as {ROLE_LABEL[latest.role].toLowerCase()}. Next lowest is{" "}
          {DIMENSION_LABEL[sorted[1]!].toLowerCase()} at {dimAvg(scored, sorted[1]!).toFixed(1)}.
        </>
      ),
      primary: { label: "Practise again", href: practiceAgainHref(latest.repos) },
      secondary: { label: "Last report", href: `/interviews/${latest.id}` },
    };
  }

  const line = scored.length
    ? `${scored.length} report${scored.length === 1 ? "" : "s"} so far.`
    : "Here's where to start.";

  return (
    <>
      <Greeting name={first} line={line} />
      <Rise i={1} className="mt-6">
        <NextUp {...next} />
      </Rise>
      <Rise i={2} className="mt-3">
        <Kpis scored={scored} all={all} />
      </Rise>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1.2fr_1fr]">
        <Rise i={3}>
          <Skills scored={scored} />
        </Rise>
        <Rise i={4}>
          <Trend scored={scored} />
        </Rise>
      </div>
      <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_1.2fr]">
        <Rise i={5}>
          <Focus latest={latest} />
        </Rise>
        <Rise i={6}>
          <RecentList all={all} />
        </Rise>
      </div>
      {!scored.length && (
        <Rise i={7} className="mt-3">
          <p className="flex items-center gap-2 font-mono text-[0.6875rem] text-muted-foreground">
            <Check className="size-3 text-live" /> GitHub connected as @{candidate.github.login}
          </p>
        </Rise>
      )}
    </>
  );
}
