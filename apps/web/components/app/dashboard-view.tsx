"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import useSWR from "swr";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  History,
  Mic,
  RotateCcw,
} from "lucide-react";
import type { Dimension, InterviewSummary, Role } from "@repo/contracts";
import { PrepTimeline } from "@/components/app/prep-timeline";
import { ErrorNote, Skeleton } from "@/components/app/states";
import { GithubIcon } from "@/components/logo";
import { Orb } from "@/components/orb";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/me";
import {
  DIMENSIONS,
  DIMENSION_LABEL,
  ROLES,
  ROLE_LABEL,
  STATUS_LABEL,
  average,
  formatDate,
  reposTitle,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

/*
 * Home is a grid of cards. Each card has a title, one number that matters and a small
 * chart or list under it. The start card is the biggest because that's the main job.
 */

type Scored = InterviewSummary & {
  scores: NonNullable<InterviewSummary["scores"]>;
};

const ease = [0.16, 1, 0.3, 1] as const;
const LATEST = "latest";
const DAY = 86_400_000;

const scoreOf = (i: Scored, d: Dimension) =>
  i.scores.find((s) => s.dimension === d)?.score ?? 0;
const overallOf = (i: Scored) => average(i.scores.map((s) => s.score)) ?? 0;
const dimAvg = (scored: Scored[], d: Dimension) =>
  average(scored.map((i) => scoreOf(i, d))) ?? 0;

function greeting() {
  const h = new Date().getHours();
  return h < 5
    ? "Up late"
    : h < 12
      ? "Good morning"
      : h < 18
        ? "Good afternoon"
        : "Good evening";
}

function Rise({
  i = 0,
  className,
  children,
}: {
  i?: number;
  className?: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease, delay: i * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- card parts ---------- */

function Panel({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: { label: string; href: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border border-border bg-card p-5",
        className,
      )}
    >
      <div className="flex items-center h-7 justify-between gap-3">
        <h2 className="text-label text-muted-foreground">{title}</h2>
        {action && (
          <Link
            href={action.href}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-7 px-2.5 text-caption",
            })}
          >
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Delta({ value, digits = 1 }: { value: number; digits?: number }) {
  const up = value >= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-1.5 py-0.5 text-micro font-medium tabular-nums",
        up
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
          : "bg-rose-500/10 text-rose-700 dark:text-rose-400",
      )}
    >
      {up ? "+" : ""}
      {value.toFixed(digits)}
    </span>
  );
}

function BigNumber({
  children,
  delta,
}: {
  children: ReactNode;
  delta?: ReactNode;
}) {
  return (
    <div className="mt-2 flex items-center gap-2.5">
      <span className="font-display text-h1 font-semibold tabular-nums">
        {children}
      </span>
      {delta}
    </div>
  );
}

function NoData({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 grid flex-1 place-items-center rounded-xl border border-dashed border-border px-4 py-8 text-center text-caption text-muted-foreground">
      {children}
    </div>
  );
}

/* Overall score per interview, oldest on the left. */
function Sparkline({ values }: { values: number[] }) {
  const w = 300;
  const h = 96;
  const y = (v: number) => h - 6 - (v / 5) * (h - 12);
  const x = (i: number) =>
    values.length === 1 ? w / 2 : (i / (values.length - 1)) * w;
  const line = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;

  const last = values.length - 1;
  return (
    <div className="relative mt-4 h-24 text-live">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="size-full"
        aria-hidden
      >
        <defs>
          <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[1, 2, 3, 4].map((g) => (
          <line
            key={g}
            x1="0"
            x2={w}
            y1={y(g)}
            y2={y(g)}
            className="stroke-foreground/[0.06]"
            strokeDasharray="3 4"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {values.length > 1 && <polygon points={area} fill="url(#spark-fill)" />}
        {values.length > 1 && (
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {/* an HTML dot, so it stays round when the svg stretches */}
      <span
        className="absolute size-2 -translate-1/2 rounded-full bg-current ring-4 ring-live/15"
        style={{
          left: `${(x(last) / w) * 100}%`,
          top: `${(y(values[last]!) / h) * 100}%`,
        }}
      />
    </div>
  );
}

/* ---------- start card ---------- */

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
    <Select
      items={items}
      value={value}
      onValueChange={(v) => onChange(v as T)}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={label}
        className="h-9 w-full min-w-0 rounded-lg border-border bg-background px-3 text-body-sm"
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

function StartCard({
  pending,
  className,
}: {
  pending: InterviewSummary | undefined;
  className?: string;
}) {
  const { candidate } = useMe();
  const [scope, setScope] = useState<string>(LATEST);
  const [role, setRole] = useState<Role>("backend");
  const [id, setId] = useState<string | null>(pending?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: view } = useSWR(
    id ? ["interview", id] : null,
    () => api.getInterview(id!),
    {
      refreshInterval: (latest) => (latest?.status === "preparing" ? 1500 : 0),
    },
  );

  const github = candidate?.github;
  const repos = (github?.repos ?? [])
    .filter((r) => !r.isFork)
    .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));

  const status = view?.status;
  const busy = creating || status === "preparing" || (id !== null && !view);

  const prepare = async () => {
    setCreating(true);
    setError(null);
    try {
      const created = await api.createInterview({
        role,
        repo: scope === LATEST ? undefined : scope,
      });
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

  let body: ReactNode;
  let key: string;

  if (!github) {
    key = "connect";
    body = (
      <>
        <h3 className="text-h3 font-medium">
          Connect GitHub to get your first interview.
        </h3>
        <p className="mt-2 max-w-sm text-body-sm text-muted-foreground">
          We read your profile and latest public repos, then write five
          questions about them. Read-only.
        </p>
        <Link href="/sources" className={buttonVariants({ className: "mt-6" })}>
          <GithubIcon className="size-4" /> Connect GitHub
        </Link>
      </>
    );
  } else if (!repos.length) {
    key = "empty";
    body = (
      <>
        <h3 className="text-h3 font-medium">No repos to talk about yet.</h3>
        <p className="mt-2 max-w-sm text-body-sm text-muted-foreground">
          @{github.login} has no public repos of their own. Push one, then
          refresh GitHub on Sources.
        </p>
        <Link
          href="/sources"
          className={buttonVariants({ variant: "outline", className: "mt-6" })}
        >
          Open Sources
        </Link>
      </>
    );
  } else if (status === "ready" || status === "live") {
    key = "ready";
    body = (
      <>
        <p className="text-label text-live">Ready</p>
        <h3 className="mt-1.5 text-h3 font-medium">Your interview is ready.</h3>
        <p className="mt-3 max-w-md rounded-xl bg-foreground/[0.03] p-3 text-body-sm text-foreground/80 italic">
          “{view!.plan.opener}”
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Link href={`/interviews/${id}/call`} className={buttonVariants()}>
            <Mic className="size-4" /> Join the call
          </Link>
          <Button variant="ghost" onClick={reset}>
            Change setup
          </Button>
        </div>
        <p className="mt-3 text-caption text-muted-foreground">
          5 questions · about 5 minutes · find a quiet spot
        </p>
      </>
    );
  } else if (busy) {
    key = "busy";
    body = (
      <>
        <h3 className="text-h3 font-medium">Preparing your interview</h3>
        <p className="mt-1 text-caption text-muted-foreground">
          Usually under a minute. You can leave this page.
        </p>
        <PrepTimeline
          step={view?.status === "preparing" ? view.step : null}
          repos={view?.repos ?? (scope === LATEST ? [] : [scope])}
          className="mt-5 max-w-sm"
        />
      </>
    );
  } else if (status === "failed") {
    key = "failed";
    body = (
      <>
        <h3 className="text-h3 font-medium">Couldn't prepare this one.</h3>
        <p className="mt-2 max-w-sm text-body-sm text-muted-foreground">
          {view?.failure?.reason ?? "Something went wrong."}
        </p>
        <Button className="mt-5" onClick={reset}>
          <RotateCcw className="size-4" /> Try again
        </Button>
      </>
    );
  } else {
    key = "pick";
    const scopeItems = [
      { value: LATEST, label: `Latest ${Math.min(3, repos.length)} projects` },
      ...repos.slice(0, 12).map((r) => ({ value: r.fullName, label: r.name })),
    ];
    const roleItems = ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }));
    body = (
      <>
        <h3 className="text-h3 font-medium">What should we talk about?</h3>
        <p className="mt-1.5 text-body-sm text-muted-foreground">
          Five plain-English questions, five minutes, voice only.
        </p>
        <div className="mt-5 grid max-w-lg gap-2 sm:grid-cols-2">
          <Picker
            label="Cover"
            value={scope}
            items={scopeItems}
            onChange={setScope}
            disabled={creating}
          />
          <Picker
            label="Role"
            value={role}
            items={roleItems}
            onChange={setRole}
            disabled={creating}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={prepare} disabled={creating}>
            Prepare interview <ArrowRight className="size-4" />
          </Button>
          <Link
            href="/interviews/new"
            className="text-caption text-muted-foreground underline decoration-foreground/20 underline-offset-4 hover:text-foreground"
          >
            More options
          </Link>
        </div>
        {error && <p className="mt-3 text-label text-destructive">{error}</p>}
      </>
    );
  }

  return (
    <Panel title="Start an interview" className={className}>
      <div className="mt-4 flex flex-1 items-start gap-8">
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease }}
            >
              {body}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="hidden shrink-0 self-center pr-4 sm:block">
          <Orb size={112} state={busy ? "thinking" : "idle"} />
        </div>
      </div>
    </Panel>
  );
}

/* ---------- score card ---------- */

function ScoreCard({ scored }: { scored: Scored[] }) {
  const latest = scored[0];
  const { data } = useSWR(latest ? ["interview", latest.id] : null, () =>
    api.getInterview(latest!.id),
  );

  if (!latest) {
    return (
      <Panel title="Last score">
        <NoData>
          Your score and its trend show up here after your first interview.
        </NoData>
      </Panel>
    );
  }

  const last = overallOf(latest);
  const delta = scored.length >= 2 ? last - overallOf(scored[1]!) : null;
  const trend = scored.slice(0, 12).map(overallOf).reverse();
  const focus = data?.status === "reported" ? data.report.nextFocus[0] : null;

  return (
    <Panel
      title="Last score"
      action={{ label: "Report", href: `/interviews/${latest.id}` }}
    >
      <BigNumber delta={delta !== null && <Delta value={delta} />}>
        {last.toFixed(1)}
        <span className="text-body text-muted-foreground">/5</span>
      </BigNumber>
      <p className="mt-0.5 truncate text-caption text-muted-foreground">
        {reposTitle(latest.repos)}
      </p>
      <Sparkline values={trend} />
      <div className="mt-4 border-t border-border pt-3">
        <p className="text-micro tracking-[0.06em] text-muted-foreground uppercase">
          Next focus
        </p>
        <p className="mt-1 line-clamp-2 text-body-sm">{focus ?? "…"}</p>
      </div>
    </Panel>
  );
}

/* ---------- skills card ---------- */

function SkillsCard({ scored }: { scored: Scored[] }) {
  if (!scored.length) {
    return (
      <Panel title="Skills">
        <NoData>
          Five skills, scored from your answers: depth, correctness, ownership,
          communication and tradeoffs.
        </NoData>
      </Panel>
    );
  }

  const overall = average(scored.map(overallOf)) ?? 0;
  const prev = scored.length >= 2 ? scored[1]! : null;
  const weakest = [...DIMENSIONS].sort(
    (a, b) => dimAvg(scored, a) - dimAvg(scored, b),
  )[0];

  return (
    <Panel title="Skills" action={{ label: "History", href: "/history" }}>
      <BigNumber>
        {overall.toFixed(1)}
        <span className="ml-1 text-body text-muted-foreground">avg</span>
      </BigNumber>
      <ul className="mt-4 grid gap-3">
        {DIMENSIONS.map((d) => {
          const avg = dimAvg(scored, d);
          const change = prev ? scoreOf(scored[0]!, d) - scoreOf(prev, d) : 0;
          return (
            <li key={d}>
              <div className="flex items-center gap-2 text-label">
                <span className="text-foreground/85">{DIMENSION_LABEL[d]}</span>
                {d === weakest && (
                  <span className="rounded bg-amber-500/10 px-1.5 text-micro text-amber-700 dark:text-amber-400">
                    work on
                  </span>
                )}
                <span className="ml-auto tabular-nums">{avg.toFixed(1)}</span>
                <span
                  className={cn(
                    "flex w-10 items-center justify-end gap-0.5 text-caption tabular-nums",
                    change > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : change < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-muted-foreground",
                  )}
                >
                  {change > 0 ? (
                    <ArrowUp className="size-3" />
                  ) : change < 0 ? (
                    <ArrowDown className="size-3" />
                  ) : null}
                  {change === 0 ? "–" : Math.abs(change).toFixed(1)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.06]">
                <motion.div
                  className={cn(
                    "h-full rounded-full",
                    d === weakest ? "bg-amber-500" : "bg-live",
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: `${(avg / 5) * 100}%` }}
                  transition={{ duration: 0.9, ease }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ---------- practice card: last 12 weeks, one square per day ---------- */

function PracticeCard({ all }: { all: InterviewSummary[] }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const now = today.getTime();

  const perDay = new Map<string, number>();
  for (const i of all) {
    const key = new Date(i.createdAt).toDateString();
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }

  const last30 = all.filter(
    (i) => now - new Date(i.createdAt).getTime() < 30 * DAY,
  ).length;
  const prev30 = all.filter((i) => {
    const age = now - new Date(i.createdAt).getTime();
    return age >= 30 * DAY && age < 60 * DAY;
  }).length;

  // Columns are weeks (oldest first), rows are Monday to Sunday.
  const monday = now - ((today.getDay() + 6) % 7) * DAY;
  const weeks = Array.from({ length: 12 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => monday - (11 - w) * 7 * DAY + d * DAY),
  );

  return (
    <Panel title="Practice" action={{ label: "All", href: "/history" }}>
      <BigNumber
        delta={all.length > 0 && <Delta value={last30 - prev30} digits={0} />}
      >
        {last30}
        <span className="ml-1.5 text-body text-muted-foreground">this month</span>
      </BigNumber>
      <div
        className="mt-5 grid grid-flow-col grid-rows-7 gap-[3px]"
        role="img"
        aria-label="Interviews per day, last 12 weeks"
      >
        {weeks.flat().map((t) => {
          const n =
            t > now ? -1 : (perDay.get(new Date(t).toDateString()) ?? 0);
          return (
            <span
              key={t}
              title={
                n >= 0 ? `${new Date(t).toLocaleDateString()}: ${n}` : undefined
              }
              className={cn(
                "aspect-square rounded-[3px]",
                n < 0
                  ? "bg-transparent"
                  : n === 0
                    ? "bg-foreground/[0.05]"
                    : n === 1
                      ? "bg-live/45"
                      : "bg-live",
              )}
            />
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between text-micro text-muted-foreground">
        <span>12 weeks ago</span>
        <span className="flex items-center gap-1">
          Less <span className="size-2 rounded-[2px] bg-foreground/[0.05]" />
          <span className="size-2 rounded-[2px] bg-live/45" />
          <span className="size-2 rounded-[2px] bg-live" /> More
        </span>
      </div>
    </Panel>
  );
}

/* ---------- recent card ---------- */

function RecentCard({ all }: { all: InterviewSummary[] }) {
  return (
    <Panel
      title="Recent interviews"
      action={{ label: `All ${all.length}`, href: "/history" }}
    >
      {all.length === 0 ? (
        <NoData>Nothing yet. Your interviews will be listed here.</NoData>
      ) : (
        <ul className="-mx-2 mt-3 grid gap-px">
          {all.slice(0, 5).map((i) => {
            const score = i.scores
              ? average(i.scores.map((s) => s.score))
              : null;
            const href =
              i.status === "ready" || i.status === "live"
                ? `/interviews/${i.id}/call`
                : `/interviews/${i.id}`;
            return (
              <li key={i.id}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-foreground/[0.03]"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground/[0.05]">
                    <GithubIcon className="size-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-label font-medium">
                      {reposTitle(i.repos)}
                    </span>
                    <span className="block truncate text-micro text-muted-foreground">
                      {ROLE_LABEL[i.role]} · {formatDate(i.createdAt)}
                    </span>
                  </span>
                  {score !== null ? (
                    <span className="text-label font-medium tabular-nums">
                      {score.toFixed(1)}
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-0.5 text-micro",
                        i.status === "failed" || i.status === "report_failed"
                          ? "bg-destructive/10 text-destructive"
                          : "bg-foreground/[0.06] text-muted-foreground",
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
      )}
    </Panel>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4">
      <Skeleton className="h-11 w-72" />
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export function DashboardView() {
  const { user, candidate, isLoading, error, mutate } = useMe();
  const list = useSWR(candidate ? "interviews" : null, api.listInterviews);

  if (error)
    return <ErrorNote message={errorMessage(error)} onRetry={() => mutate()} />;
  if (isLoading || !user || (candidate && list.isLoading))
    return <DashboardSkeleton />;
  if (list.error)
    return (
      <ErrorNote
        message={errorMessage(list.error)}
        onRetry={() => list.mutate()}
      />
    );

  const all = list.data ?? [];
  const scored = all.filter(
    (i): i is Scored => i.status === "reported" && i.scores !== null,
  );
  const pending = all.find(
    (i) =>
      i.status === "ready" || i.status === "live" || i.status === "preparing",
  );
  const name =
    user.name || candidate?.github?.name || candidate?.github?.login || "there";
  const image = user.image ?? candidate?.github?.avatarUrl;

  return (
    <div>
      <Rise className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-10">
            {image && <AvatarImage src={image} alt="" />}
            <AvatarFallback className="bg-foreground text-label text-background">
              {name.slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-title font-medium">
              {greeting()}, {name.split(" ")[0]}
            </h1>
            <p className="text-caption text-muted-foreground">
              {all.length
                ? `${all.length} interview${all.length === 1 ? "" : "s"} so far. Round ${all.length + 1} is next.`
                : "Welcome to CodeTalk."}
            </p>
          </div>
        </div>
        <Link
          href="/history"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <History /> History
        </Link>
      </Rise>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Rise i={1} className="flex md:col-span-2">
          <StartCard pending={pending} className="flex-1" />
        </Rise>
        <Rise i={2} className="flex [&>*]:flex-1">
          <ScoreCard scored={scored} />
        </Rise>
        <Rise i={3} className="flex [&>*]:flex-1">
          <SkillsCard scored={scored} />
        </Rise>
        <Rise i={4} className="flex [&>*]:flex-1">
          <PracticeCard all={all} />
        </Rise>
        <Rise i={5} className="flex md:col-span-2 lg:col-span-1 [&>*]:flex-1">
          <RecentCard all={all} />
        </Rise>
      </div>
    </div>
  );
}
