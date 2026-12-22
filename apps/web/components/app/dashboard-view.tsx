"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import useSWR from "swr";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, ChevronRight, Mic, RotateCcw } from "lucide-react";
import type { InterviewSummary, InterviewType, Role } from "@repo/contracts";
import { ChartAreaInteractive } from "@/components/chart-area-interactive";
import { PrepTimeline } from "@/components/app/prep-timeline";
import { SourceIcon } from "@/components/app/score";
import { ErrorNote, Skeleton } from "@/components/app/states";
import { PageSky } from "@/components/landing/sky";
import { SectionCards, type Scored } from "@/components/section-cards";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/me";
import {
  ROLES,
  ROLE_LABEL,
  STATUS_LABEL,
  TYPES,
  TYPE_LABEL,
  average,
  formatDate,
  interviewTitle,
  uploadsOf,
} from "@/lib/labels";

/*
 * Overview: the greeting and start card on the sky, then the latest interviews, the score
 * chart, and four stat cards at the end.
 */

const LATEST = "latest";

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
      <SelectTrigger aria-label={label} className="h-8 w-full min-w-0 bg-background px-2.5 text-label">
        <span className="text-muted-foreground">{label}</span>
        <SelectValue className="ml-auto truncate font-medium" />
      </SelectTrigger>
      <SelectContent>
        {items.map((it) => (
          <SelectItem key={it.value} value={it.value}>
            {it.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/* ---------- start card: pick, prepare, join ---------- */

function StartCard({ pending, className }: { pending: InterviewSummary | undefined; className?: string }) {
  const { me, candidate } = useMe();
  const [scope, setScope] = useState<string>(LATEST);
  const [type, setType] = useState<InterviewType>("project");
  const [role, setRole] = useState<Role>("backend");
  const [id, setId] = useState<string | null>(pending?.id ?? null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: view } = useSWR(id ? ["interview", id] : null, () => api.getInterview(id!), {
    refreshInterval: (latest) => (latest?.status === "preparing" ? 1500 : 0),
  });

  const github = candidate?.github;
  const repos = (github?.repos ?? []).filter((r) => !r.isFork).sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
  // Repos, a resume or LinkedIn: any one is enough to build an interview from.
  const { resume, linkedin } = uploadsOf(candidate);
  const usable = repos.length > 0 || !!resume || !!linkedin;
  const credits = me?.credits;
  const status = view?.status;
  // A saved interview whose details haven't arrived yet (a page reload): don't guess its step.
  const loadingView = id !== null && !view && !creating;
  const busy = creating || status === "preparing" || (id !== null && !view);

  const prepare = async () => {
    setCreating(true);
    setError(null);
    try {
      const created = await api.createInterview({
        role,
        type,
        difficulty: "mid",
        minutes: 5,
        repo: repos.length && scope !== LATEST ? scope : undefined,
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

  let description = "Five plain-English questions, five minutes, voice only.";
  let body: ReactNode;

  const exhausted = credits?.left === 0 && status !== "live";
  if (exhausted) {
    description = "You’ve used all your interview credits. They don’t reset.";
    body = <Link href="/history" className={buttonVariants({ variant: "outline" })}>View history</Link>;
  } else if (!usable) {
    description = github
      ? `@${github.login} has no public repos of their own yet. Add a resume or LinkedIn, or push a repo.`
      : "Your GitHub, a resume, or LinkedIn. Any one is enough.";
    body = (
      <Link href="/sources" className={buttonVariants()}>
        Add a source
      </Link>
    );
  } else if (status === "ready" || status === "live") {
    description = "Your interview is ready. Find a quiet spot.";
    body = (
      <>
        <p className="rounded-lg bg-muted p-3 text-body-sm italic">“{view!.plan.opener}”</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link href={`/interviews/${id}/call`} className={buttonVariants()}>
            <Mic /> Join the call
          </Link>
          <Button variant="ghost" onClick={reset}>
            Change setup
          </Button>
        </div>
      </>
    );
  } else if (loadingView) {
    description = "Loading…";
    body = (
      <div aria-hidden className="grid gap-3">
        <Skeleton className="h-14 rounded-lg" />
        <Skeleton className="h-9 w-40 rounded-lg" />
      </div>
    );
  } else if (busy) {
    description = "Usually under a minute. You can leave this page.";
    body = (
      <PrepTimeline
        step={view?.status === "preparing" ? view.step : null}
        repos={view?.repos ?? (scope === LATEST ? [] : [scope])}
      />
    );
  } else if (status === "failed") {
    description = view?.failure?.reason ?? "Something went wrong.";
    body = (
      <Button onClick={reset}>
        <RotateCcw /> Try again
      </Button>
    );
  } else {
    const scopeItems = [
      { value: LATEST, label: `Latest ${Math.min(3, repos.length)} projects` },
      ...repos.slice(0, 12).map((r) => ({ value: r.fullName, label: r.name })),
    ];
    const typeItems = TYPES.map((t) => ({ value: t, label: TYPE_LABEL[t] }));
    const roleItems = ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r] }));
    body = (
      <>
        <div className="grid gap-2 sm:grid-cols-2">
          {/* Without repos there is nothing to pick for Cover, so the type takes its place. */}
          {repos.length ? (
            <Picker label="Cover" value={scope} items={scopeItems} onChange={setScope} disabled={creating} />
          ) : (
            <Picker label="Type" value={type} items={typeItems} onChange={setType} disabled={creating} />
          )}
          <Picker label="Role" value={role} items={roleItems} onChange={setRole} disabled={creating} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button onClick={prepare} disabled={creating}>
            Prepare interview <ArrowRight />
          </Button>
          <Link href="/interviews/new" className="text-caption text-muted-foreground underline underline-offset-4 hover:text-foreground">
            More options
          </Link>
          {credits && !credits.unlimited && (
            <span className="ml-auto text-caption text-muted-foreground">
              {credits.left} interview{credits.left === 1 ? "" : "s"} left
            </span>
          )}
        </div>
        {error && <p className="mt-3 text-label text-destructive">{error}</p>}
      </>
    );
  }

  const title =
    exhausted ? "No interview credits left" : !usable ? "Add a source to start" : status === "ready" || status === "live" ? "Ready" : loadingView ? "Your interview" : busy ? "Preparing your interview" : status === "failed" ? "Couldn't prepare this one" : "Start an interview";

  return (
    <Card data-start-card className={className}>
      {/* The card keeps one size; only its contents fade between steps. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex min-h-0 flex-1 flex-col gap-(--card-spacing)"
        >
          <CardHeader>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>{body}</CardContent>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}

/* ---------- interviews table ---------- */

const FIRST = 5;

function InterviewsTable({ all }: { all: InterviewSummary[] }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? all : all.slice(0, FIRST);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interviews</CardTitle>
        <CardDescription>Every interview you've done, newest first</CardDescription>
        <CardAction>
          <Link href="/history" className={buttonVariants({ variant: "outline", size: "sm" })}>
            View all
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {all.length === 0 ? (
          <div className="grid h-28 place-items-center rounded-lg border border-dashed text-caption text-muted-foreground">
            Nothing yet. Your interviews will be listed here.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Interview</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Score</TableHead>
                <TableHead className="text-right">Date</TableHead>
                <TableHead className="w-8" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((i) => {
                const score = i.scores ? average(i.scores.map((s) => s.score)) : null;
                const href = i.status === "ready" || i.status === "live" ? `/interviews/${i.id}/call` : `/interviews/${i.id}`;
                const failed = i.status === "failed" || i.status === "report_failed";
                return (
                  <TableRow key={i.id}>
                    <TableCell className="max-w-56">
                      <Link href={href} className="flex items-center gap-2 font-medium hover:underline">
                        <SourceIcon kind={i.repos.length ? "github" : "profile"} className="size-3 shrink-0 text-muted-foreground" />
                        <span className="truncate">{interviewTitle(i)}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{ROLE_LABEL[i.role]}</TableCell>
                    <TableCell>
                      <Badge variant={failed ? "destructive" : "outline"} className="text-muted-foreground">
                        {STATUS_LABEL[i.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{score !== null ? score.toFixed(1) : "–"}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{formatDate(i.createdAt)}</TableCell>
                    <TableCell>
                      <Link href={href} aria-label="Open" className="grid size-6 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
                        <ChevronRight className="size-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {all.length > FIRST && (
          <Button variant="ghost" size="sm" className="mt-2 w-full text-muted-foreground" onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show less" : `Show ${all.length - FIRST} more`}
            <ChevronDown className={expanded ? "rotate-180 transition-transform" : "transition-transform"} />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="grid gap-4 md:gap-6">
      <Skeleton className="h-72 rounded-[14px]" />
      <Skeleton className="h-64 rounded-[14px]" />
      <Skeleton className="h-72 rounded-[14px]" />
      <div className="grid gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-[14px]" />
        ))}
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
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
  const firstName = user.name.split(" ")[0];

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="relative grid gap-8 pt-4 pb-6 text-white sm:pt-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:items-center lg:pb-10">
        <PageSky />
        <div>
          <h1 className="text-[1.875rem] leading-[1.08] tracking-[-0.04em] sm:text-[2.5rem]">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-3 max-w-sm text-body text-white/80">
            {all.length === 0
              ? "Pick a project and take your first five-minute call."
              : `${all.length} interview${all.length === 1 ? "" : "s"} so far. Here's how you're doing.`}
          </p>
        </div>
        <StartCard pending={pending} className="h-64 text-card-foreground [--card-spacing:--spacing(5)] shadow-[0_24px_60px_-28px_oklch(0.25_0.12_262/60%)]" />
      </div>
      <InterviewsTable all={all} />
      <ChartAreaInteractive scored={scored} />
      <SectionCards all={all} scored={scored} />
    </div>
  );
}
