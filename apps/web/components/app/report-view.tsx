"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { useState, type ReactNode } from "react";
import { ArrowLeft, Crosshair, Loader2, Minus, RotateCcw } from "lucide-react";
import { weakestDimension, type InterviewView, type Line, type Report } from "@repo/contracts";
import { Card } from "@/components/app/card";
import { SourceIcon } from "@/components/app/score";
import { PageSky } from "@/components/landing/sky";
import { Empty, ErrorNote, LoadingCards } from "@/components/app/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMe } from "@/lib/me";
import { api, errorMessage } from "@/lib/api";
import {
  DIFFICULTY_LABEL,
  DIMENSIONS,
  DIMENSION_LABEL,
  ROLE_LABEL,
  TYPE_LABEL,
  SCREEN_LABEL,
  average,
  formatDate,
  formatDuration,
  interviewTitle,
  practiceAgainHref,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

type Reported = Extract<InterviewView, { status: "reported" }>;

function Transcript({ lines }: { lines: Line[] }) {
  if (!lines.length) return <Empty title="No transcript" body="Nothing was recorded during this call." />;
  return (
    <ol className="space-y-4 py-5">
      {lines.map((l) => (
        <li key={l.seq} className="grid grid-cols-[5.5rem_1fr] gap-3">
          <span className="pt-0.5 text-micro text-muted-foreground uppercase">
            {l.speaker === "interviewer" ? "Interviewer" : "You"}
          </span>
          <p className={cn("text-body-sm leading-relaxed", l.speaker === "interviewer" && "text-foreground/70")}>
            {l.text}
          </p>
        </li>
      ))}
    </ol>
  );
}

function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-caption font-medium text-muted-foreground", className)}>{children}</p>;
}

function FullReport({ view }: { view: Reported }) {
  const { report, plan } = view;
  const total = average(report.scores.map((s) => s.score)) ?? 0;
  const byDim = new Map(report.scores.map((s) => [s.dimension, s]));
  const weakDim = weakestDimension(report);
  const pass = report.screen === "strong_yes" || report.screen === "yes";

  return (
    <>
      {/* Summary */}
      <section className="mt-6 grid gap-6 border-t border-border pt-6 md:grid-cols-[11rem_1fr]">
        <div>
          <Label>Overall</Label>
          <p className="mt-1 text-[1.75rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">
            {total.toFixed(1)}
            <span className="text-body-sm font-normal text-muted-foreground">/5</span>
          </p>
          <span
            className={cn(
              "mt-3 inline-flex rounded-md px-1.5 py-0.5 text-caption font-medium",
              pass ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
            )}
          >
            {SCREEN_LABEL[report.screen]}
          </span>
        </div>
        <p className="max-w-2xl text-body-sm leading-relaxed text-foreground/85">{report.overall}</p>
      </section>

      {/* Scores */}
      <section className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-5 sm:grid-cols-5">
        {DIMENSIONS.map((d) => {
          const score = byDim.get(d)?.score ?? 0;
          return (
            <div key={d}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-label text-foreground/80">{DIMENSION_LABEL[d]}</span>
                <span className="text-label font-medium tabular-nums">
                  {score}
                  <span className="text-muted-foreground">/5</span>
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/[0.07]">
                <div
                  className={cn("h-full rounded-full", d === weakDim ? "bg-amber-500" : "bg-foreground")}
                  style={{ width: `${(score / 5) * 100}%` }}
                />
              </div>
              {d === weakDim && <p className="mt-1.5 text-micro text-amber-700 dark:text-amber-400">Weakest</p>}
            </div>
          );
        })}
      </section>

      {/* Notes */}
      <section className="mt-6 grid gap-6 border-t border-border pt-5 md:grid-cols-3">
        <div>
          <Label>Strongest moment</Label>
          <p className="mt-1.5 text-body-sm leading-relaxed">{report.strongest}</p>
        </div>
        <div>
          <Label>Weakest moment</Label>
          <p className="mt-1.5 text-body-sm leading-relaxed">{report.weakest}</p>
        </div>
        <div>
          <Label>Next time</Label>
          <ol className="mt-1.5 grid gap-1.5">
            {report.nextFocus.map((f, i) => (
              <li key={f} className="flex gap-2 text-body-sm leading-relaxed">
                <span className="text-muted-foreground tabular-nums">{i + 1}.</span>
                {f}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Tabs defaultValue="questions" className="mt-10">
        <TabsList variant="line" className="h-8 w-full justify-start gap-4 border-b border-border p-0">
          <TabsTrigger value="questions" className="flex-none px-0 text-label">
            Questions <span className="text-muted-foreground">{plan.questions.length}</span>
          </TabsTrigger>
          <TabsTrigger value="scores" className="flex-none px-0 text-label">
            Evidence
          </TabsTrigger>
          <TabsTrigger value="transcript" className="flex-none px-0 text-label">
            Transcript
          </TabsTrigger>
        </TabsList>

        <TabsContent value="questions">
          <ol className="divide-y divide-border">
            {plan.questions.map((q, i) => {
              const result = report.perQuestion.find((p) => p.questionId === q.id);
              return (
                <li key={q.id} className="grid gap-4 py-6 md:grid-cols-[2.5rem_1fr]">
                  <span className="text-label text-muted-foreground tabular-nums">Q{i + 1}</span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
                      <h3 className="max-w-2xl text-body-sm font-medium">{result?.askedAs ?? q.ask}</h3>
                      <span className="flex items-center gap-2 text-caption text-muted-foreground">
                        {DIMENSION_LABEL[q.dimension]} ·
                        {result?.score ? (
                          <span className="font-medium text-foreground tabular-nums">{result.score}/5</span>
                        ) : (
                          <span>{result?.askedAs === null ? "Not asked" : "Not answered"}</span>
                        )}
                      </span>
                    </div>
                    {result?.verdict && <p className="mt-1.5 max-w-2xl text-body-sm leading-relaxed text-muted-foreground">{result.verdict}</p>}

                    <div className="mt-4 grid gap-6 md:grid-cols-2">
                      <div>
                        <Label>You said</Label>
                        <blockquote className="mt-1.5 border-l-2 border-foreground/15 pl-3 text-body-sm leading-relaxed">
                          {result?.quote ? `“${result.quote}”` : <span className="text-muted-foreground">Nothing on this question.</span>}
                        </blockquote>
                      </div>
                      <div>
                        <Label>A strong answer mentions</Label>
                        <ul className="mt-1.5 grid gap-1">
                          {q.strongAnswerMentions.map((m) => (
                            <li key={m} className="flex gap-2 text-body-sm">
                              <span className="mt-[0.45rem] size-1 shrink-0 rounded-full bg-foreground/40" />
                              {m}
                            </li>
                          ))}
                        </ul>
                        {result && result.missing.length > 0 && (
                          <>
                            <Label className="mt-3">Missing</Label>
                            <ul className="mt-1.5 grid gap-1">
                              {result.missing.map((m) => (
                                <li key={m} className="flex gap-2 text-body-sm">
                                  <Minus className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
                                  {m}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </TabsContent>

        <TabsContent value="scores">
          <ul className="divide-y divide-border">
            {report.scores.map((s) => (
              <li key={s.dimension} className="grid gap-2 py-5 md:grid-cols-[10rem_1fr]">
                <div className="flex items-baseline gap-2">
                  <span className="text-label font-medium">{DIMENSION_LABEL[s.dimension]}</span>
                  <span className="text-label text-muted-foreground tabular-nums">{s.score}/5</span>
                </div>
                <div>
                  <p className="text-body-sm leading-relaxed">“{s.quote}”</p>
                  <p className="mt-1 text-caption text-muted-foreground">Gap: {s.gap}</p>
                </div>
              </li>
            ))}
          </ul>
        </TabsContent>

        <TabsContent value="transcript">
          <Transcript lines={view.lines} />
        </TabsContent>
      </Tabs>
    </>
  );
}

/* A 3-minute interview on the weakest dimension, same setup. Opens its prep on the New interview page. */
function RetestButton({ id, report }: { id: string; report: Report }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { me } = useMe();
  const focus = weakestDimension(report);
  if (!focus || me?.credits.left === 0) return null;

  const retest = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await api.retestInterview(id);
      router.push(`/interviews/new?id=${created.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <>
      <Button size="sm" onClick={retest} disabled={busy}>
        {busy ? <Loader2 className="animate-spin" /> : <Crosshair />} Retest {DIMENSION_LABEL[focus].toLowerCase()}
      </Button>
      {error && (
        <p role="alert" className="w-full rounded-md bg-card/90 px-2.5 py-1 text-caption text-destructive sm:order-first">
          {error}
        </p>
      )}
    </>
  );
}

export function ReportView({ id }: { id: string }) {
  const { data: view, error, mutate } = useSWR(["interview", id], () => api.getInterview(id), {
    refreshInterval: (latest) => (latest?.status === "finishing" || latest?.status === "preparing" ? 2000 : 0),
  });

  if (error) {
    return (
      <ErrorNote message={error.status === 404 ? "This interview doesn't exist." : errorMessage(error)} onRetry={() => mutate()}>
        <Link href="/history" className="mt-2 block text-caption underline underline-offset-4">
          Back to history
        </Link>
      </ErrorNote>
    );
  }
  if (!view) return <LoadingCards count={2} />;

  const length = "startedAt" in view && "endedAt" in view ? formatDuration(view.startedAt, view.endedAt) : null;
  const meta = [
    view.repos.length > 1 ? `${view.repos.length} projects` : (view.repos[0] ?? "Your experience"),
    view.repos.length ? TYPE_LABEL[view.type] : null, // without repos the title already says the type
    DIFFICULTY_LABEL[view.difficulty],
    ROLE_LABEL[view.role],
    formatDate(view.createdAt),
    length && `${length} min`,
    view.focus && `Retest of ${DIMENSION_LABEL[view.focus].toLowerCase()}`,
  ].filter((part) => !!part);

  return (
    <>
      <div className="relative pb-2">
        <PageSky />
        <Link href="/history" className="inline-flex items-center gap-1.5 text-caption text-white/80 hover:text-white">
          <ArrowLeft className="size-3" /> History
        </Link>

        <div className="mt-4 flex flex-col gap-4 text-white sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-caption text-white/80">
              <SourceIcon kind={view.repos.length ? "github" : "profile"} className="size-3 shrink-0" />
              {meta.join(" · ")}
            </p>
            <h1 className="mt-1.5 text-h1">
              Interview report: {interviewTitle(view)}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:max-w-sm sm:justify-end">
            {view.status === "reported" && <RetestButton id={view.id} report={view.report} />}
            <Link href={practiceAgainHref(view.repos)} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <RotateCcw /> Practice again
            </Link>
          </div>
        </div>
      </div>

      {/* The report body on one white card; its first section drops the divider it has on its own. */}
      <Card className="mt-8 px-5 pb-6 sm:px-8 [&>:first-child]:mt-6 [&>:first-child]:border-t-0">
        {view.status === "reported" && <FullReport view={view} />}

        {view.status === "finishing" && (
          <div className="mt-6 flex items-center gap-3 border-t border-border pt-6" aria-live="polite">
            <Loader2 className="size-4 animate-spin" />
            <div>
              <p className="text-body-sm font-medium">Scoring your answers</p>
              <p className="text-caption text-muted-foreground">Usually under a minute. This page updates by itself.</p>
            </div>
          </div>
        )}

        {(view.status === "preparing" || view.status === "ready" || view.status === "live") && (
          <Empty
            className="mt-6 py-14"
            title="No report yet"
            body={view.status === "preparing" ? "The questions are still being written." : "The call hasn't finished."}
            action={view.status === "preparing" ? undefined : { label: "Go to the call", href: `/interviews/${view.id}/call` }}
          />
        )}

        {view.status === "report_failed" && (
          <>
            <ErrorNote message="We couldn't score this interview.">
              <p className="mt-1 text-caption text-muted-foreground">{view.failure?.reason}</p>
            </ErrorNote>
            <div className="mt-6 border-t border-border pt-4">
              <Label>Transcript · your answers are saved</Label>
              <Transcript lines={view.lines} />
            </div>
          </>
        )}

        {view.status === "failed" && (
          <ErrorNote message="This interview couldn't be prepared.">
            <p className="mt-1 text-caption text-muted-foreground">{view.failure?.reason}</p>
          </ErrorNote>
        )}
      </Card>
    </>
  );
}
