"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import useSWR from "swr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Loader2, Mic, RotateCcw } from "lucide-react";
import type { Dimension, InterviewSummary, InterviewView, Role } from "@repo/contracts";
import { ErrorNote, Skeleton } from "@/components/app/states";
import { GithubIcon } from "@/components/logo";
import { Orb } from "@/components/orb";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/me";
import {
  DIMENSIONS,
  DIMENSION_LABEL,
  ROLES,
  ROLE_LABEL,
  STATUS_LABEL,
  STEP_LABEL,
  average,
  formatDate,
  reposTitle,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

/*
 * Practice-first home. The page is the start screen: pick what to cover and a role,
 * prepare, join the call. Progress is a quiet strip under it, history a short list.
 */

type Scored = InterviewSummary & { scores: NonNullable<InterviewSummary["scores"]> };

const ease = [0.16, 1, 0.3, 1] as const;
const LATEST = "latest";
const STEPS = ["reading_repos", "building_fact_sheet", "writing_plan"] as const;

const scoreOf = (i: Scored, d: Dimension) => i.scores.find((s) => s.dimension === d)?.score ?? 0;
const overallOf = (i: Scored) => average(i.scores.map((s) => s.score)) ?? 0;
const dimAvg = (scored: Scored[], d: Dimension) => average(scored.map((i) => scoreOf(i, d))) ?? 0;

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Rise({ i = 0, className, children }: { i?: number; className?: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease, delay: i * 0.07 }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- the start stage ---------- */

function Stage({ children, thinking = false }: { children: ReactNode; thinking?: boolean }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <div aria-hidden className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div className="relative flex flex-col items-center px-5 pt-12 pb-8 text-center sm:px-10 sm:pt-14 sm:pb-10">
        <Orb size={132} state={thinking ? "thinking" : "idle"} />
        <div className="mt-9 w-full">{children}</div>
      </div>
    </section>
  );
}

function Picker<T extends string>({
  label,
  value,
  items,
  onChange,
  disabled,
}: {
  label: string;
  value: T;
  items: { value: T; label: string }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <Select items={items} value={value} onValueChange={(v) => onChange(v as T)} disabled={disabled}>
      <SelectTrigger
        aria-label={label}
        className="h-10 w-full min-w-0 rounded-lg border-border bg-background px-3.5 text-body-sm sm:w-64"
      >
        <span className="text-muted-foreground">{label}</span>
        <SelectValue className="ml-auto truncate font-medium" />
      </SelectTrigger>
      <SelectContent>
        {items.map((it) => (
          <SelectItem key={it.value} value={it.value} className="text-body-sm">
            {it.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Steps({ view }: { view: InterviewView }) {
  const current = view.status === "preparing" && view.step ? STEPS.indexOf(view.step) : 0;
  return (
    <ol className="mx-auto mt-6 grid max-w-xs gap-2.5 text-left" aria-live="polite">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-3 text-body-sm">
          <span className="grid size-5 place-items-center">
            {i < current ? (
              <Check className="size-4 text-live" />
            ) : i === current ? (
              <Loader2 className="size-4 animate-spin text-foreground" />
            ) : (
              <span className="size-1.5 rounded-full bg-foreground/20" />
            )}
          </span>
          <span className={i <= current ? "text-foreground" : "text-muted-foreground"}>{STEP_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  );
}

function StartPanel({ pending }: { pending: InterviewSummary | undefined }) {
  const { candidate } = useMe();
  const [scope, setScope] = useState<string>(LATEST);
  const [role, setRole] = useState<Role>("backend");
  const [id, setId] = useState<string | null>(pending?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: view } = useSWR(id ? ["interview", id] : null, () => api.getInterview(id!), {
    refreshInterval: (latest) => (latest?.status === "preparing" ? 1500 : 0),
  });

  const github = candidate?.github;
  const repos = (github?.repos ?? [])
    .filter((r) => !r.isFork)
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));

  if (!github) {
    return (
      <Stage>
        <h2 className="text-h3 font-medium">Connect GitHub to get your first interview.</h2>
        <p className="mx-auto mt-2 max-w-sm text-body-sm text-muted-foreground">
          We read your profile and latest public repos, then write five questions about them. Read-only.
        </p>
        <Link href="/sources" className={buttonVariants({ size: "lg", className: "mt-7" })}>
          <GithubIcon className="size-4" /> Connect GitHub
        </Link>
      </Stage>
    );
  }

  if (!repos.length) {
    return (
      <Stage>
        <h2 className="text-h3 font-medium">No repos to talk about yet.</h2>
        <p className="mx-auto mt-2 max-w-sm text-body-sm text-muted-foreground">
          @{github.login} has no public repos of their own. Push one, then refresh GitHub on Sources.
        </p>
        <Link href="/sources" className={buttonVariants({ variant: "outline", size: "lg", className: "mt-7" })}>
          Open Sources
        </Link>
      </Stage>
    );
  }

  const scopeItems = [
    { value: LATEST, label: `Latest ${Math.min(3, repos.length)} projects` },
    ...repos.slice(0, 12).map((r) => ({ value: r.fullName, label: r.name })),
  ];
  const roleItems = ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }));

  const prepare = async () => {
    setCreating(true);
    setError(null);
    try {
      const created = await api.createInterview({ role, repo: scope === LATEST ? undefined : scope });
      setId(created.id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setCreating(false);
    }
  };

  const reset = () => {
    setId(null);
    setError(null);
  };

  const status = view?.status;
  const busy = creating || status === "preparing" || (id !== null && !view);

  return (
    <Stage thinking={busy}>
      <AnimatePresence mode="wait" initial={false}>
        {status === "ready" || status === "live" ? (
          <motion.div key="ready" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
            <p className="eyebrow text-live">Ready</p>
            <h2 className="mt-3 text-h3 font-medium">Your interview is ready.</h2>
            <p className="mx-auto mt-3 max-w-md text-body text-muted-foreground italic">“{view!.plan.opener}”</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <Link href={`/interviews/${id}/call`} className={buttonVariants({ size: "lg" })}>
                <Mic className="size-4" /> Join the call
              </Link>
              <Button variant="ghost" size="lg" onClick={reset}>
                Change setup
              </Button>
            </div>
            <p className="mt-4 text-caption text-muted-foreground">5 questions · about 5 minutes · find a quiet spot</p>
          </motion.div>
        ) : busy ? (
          <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h2 className="text-h3 font-medium">Writing your questions…</h2>
            <p className="mt-2 text-body-sm text-muted-foreground">Usually under a minute.</p>
            {view && <Steps view={view} />}
          </motion.div>
        ) : status === "failed" ? (
          <motion.div key="failed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h2 className="text-h3 font-medium">Couldn't prepare this one.</h2>
            <p className="mx-auto mt-2 max-w-sm text-body-sm text-muted-foreground">{view?.failure?.reason ?? "Something went wrong."}</p>
            <Button size="lg" className="mt-6" onClick={reset}>
              <RotateCcw className="size-4" /> Try again
            </Button>
          </motion.div>
        ) : (
          <motion.div key="pick" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease }}>
            <h2 className="text-h3 font-medium">What should we talk about?</h2>
            <p className="mt-2 text-body-sm text-muted-foreground">Five plain-English questions, five minutes, voice only.</p>
            <div className="mx-auto mt-7 flex max-w-xl flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center">
              <Picker label="Cover" value={scope} items={scopeItems} onChange={setScope} disabled={creating} />
              <Picker label="Role" value={role} items={roleItems} onChange={setRole} disabled={creating} />
            </div>
            <Button size="lg" className="mt-4 w-full sm:w-auto" onClick={prepare} disabled={creating}>
              Prepare interview <ArrowRight className="size-4" />
            </Button>
            {error && <p className="mt-3 text-label text-destructive">{error}</p>}
            <p className="mt-4 text-caption text-muted-foreground">
              Or{" "}
              <Link href="/interviews/new" className="underline decoration-foreground/25 underline-offset-4 hover:text-foreground">
                see every option
              </Link>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </Stage>
  );
}

/* ---------- progress strip ---------- */

function Progress({ scored }: { scored: Scored[] }) {
  const latest = scored[0]!;
  const { data } = useSWR(["interview", latest.id], () => api.getInterview(latest.id));
  const focus = data?.status === "reported" ? data.report.nextFocus[0] : null;
  const last = overallOf(latest);
  const delta = scored.length >= 2 ? last - overallOf(scored[1]!) : null;
  const sorted = [...DIMENSIONS].sort((a, b) => dimAvg(scored, a) - dimAvg(scored, b));
  const weak = sorted[0]!;

  const cells = [
    {
      label: "Last score",
      value: (
        <>
          {last.toFixed(1)}
          <span className="text-body text-muted-foreground">/5</span>
          {delta !== null && (
            <span className={cn("ml-2 text-label", delta >= 0 ? "text-live" : "text-muted-foreground")}>
              {delta >= 0 ? "+" : ""}
              {delta.toFixed(1)}
            </span>
          )}
        </>
      ),
      hint: reposTitle(latest.repos),
      href: `/interviews/${latest.id}`,
    },
    {
      label: "Work on",
      value: DIMENSION_LABEL[weak],
      hint: `${dimAvg(scored, weak).toFixed(1)} average, your lowest`,
      href: `/interviews/${latest.id}`,
    },
    {
      label: "Next focus",
      value: <span className="line-clamp-2 text-body-sm leading-snug font-normal">{focus ?? "…"}</span>,
      hint: "From your last report",
      href: `/interviews/${latest.id}`,
    },
  ];

  return (
    <div className="grid gap-px overflow-hidden rounded-[18px] border border-border bg-border sm:grid-cols-3">
      {cells.map((c) => (
        <Link key={c.label} href={c.href} className="group flex flex-col bg-card p-5 transition-colors hover:bg-foreground/[0.02]">
          <span className="flex items-center justify-between">
            <span className="eyebrow">{c.label}</span>
            <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
          <span className="mt-3 min-h-[2.25rem] text-h3 font-medium tabular-nums">{c.value}</span>
          <span className="mt-1 truncate text-caption text-muted-foreground">{c.hint}</span>
        </Link>
      ))}
    </div>
  );
}

/* ---------- history ---------- */

function Recent({ all }: { all: InterviewSummary[] }) {
  return (
    <section>
      <div className="flex items-baseline justify-between px-1">
        <h2 className="text-title font-medium">Recent interviews</h2>
        <Link href="/history" className="inline-flex items-center gap-1 text-label text-muted-foreground hover:text-foreground">
          All {all.length} <ArrowRight className="size-3" />
        </Link>
      </div>
      <ul className="mt-3 divide-y divide-border overflow-hidden rounded-[18px] border border-border bg-card">
        {all.slice(0, 5).map((i) => {
          const score = i.scores ? average(i.scores.map((s) => s.score)) : null;
          const href = i.status === "ready" || i.status === "live" ? `/interviews/${i.id}/call` : `/interviews/${i.id}`;
          return (
            <li key={i.id}>
              <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-foreground/[0.025]">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.05]">
                  <GithubIcon className="size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body-sm font-medium">{reposTitle(i.repos)}</span>
                  <span className="block truncate text-caption text-muted-foreground">
                    {ROLE_LABEL[i.role]} · {formatDate(i.createdAt)}
                  </span>
                </span>
                {score !== null ? (
                  <span className="text-body-sm font-medium tabular-nums">
                    {score.toFixed(1)}
                    <span className="text-muted-foreground">/5</span>
                  </span>
                ) : (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-caption",
                      i.status === "failed" || i.status === "report_failed"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-foreground/[0.06] text-muted-foreground",
                    )}
                  >
                    {STATUS_LABEL[i.status]}
                  </span>
                )}
                <ChevronRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto grid max-w-3xl gap-4">
      <Skeleton className="mx-auto h-9 w-72" />
      <Skeleton className="h-[26rem] w-full rounded-[22px]" />
      <Skeleton className="h-28 w-full rounded-[18px]" />
    </div>
  );
}

/* ---------- page ---------- */

export function DashboardView() {
  const { user, candidate, isLoading, error, mutate } = useMe();
  const list = useSWR(candidate ? "interviews" : null, api.listInterviews);

  if (error) return <ErrorNote message={errorMessage(error)} onRetry={() => mutate()} />;
  if (isLoading || !user || (candidate && list.isLoading)) return <DashboardSkeleton />;
  if (list.error) return <ErrorNote message={errorMessage(list.error)} onRetry={() => list.mutate()} />;

  const all = list.data ?? [];
  const scored = all.filter((i): i is Scored => i.status === "reported" && i.scores !== null);
  const pending = all.find((i) => i.status === "ready" || i.status === "live" || i.status === "preparing");
  const first = (user.name || candidate?.github?.name || candidate?.github?.login || "there").split(" ")[0]!;

  return (
    <div className="mx-auto max-w-3xl">
      <Rise className="text-center">
        <p className="eyebrow">{candidate ? `Round ${all.length + 1}` : "Welcome"}</p>
        <h1 className="mt-3 text-[1.171875rem] leading-tight font-medium tracking-[-0.035em] sm:text-h1">
          {greeting()}, {first}. <span className="text-muted-foreground">Ready when you are.</span>
        </h1>
      </Rise>

      <Rise i={1} className="mt-8">
        <StartPanel pending={pending} />
      </Rise>

      {scored.length > 0 && (
        <Rise i={2} className="mt-4">
          <Progress scored={scored} />
        </Rise>
      )}

      {all.length > 0 && (
        <Rise i={3} className="mt-10">
          <Recent all={all} />
        </Rise>
      )}
    </div>
  );
}
