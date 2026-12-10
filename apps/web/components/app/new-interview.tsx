"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Loader2, Mic, Star } from "lucide-react";
import type { CallMinutes, Difficulty, GithubRepo, InterviewType, InterviewView, Role } from "@repo/contracts";
import { Card, MonoLabel } from "@/components/app/card";
import { PrepTimeline } from "@/components/app/prep-timeline";
import { ConnectFirst, Empty, LoadingCards } from "@/components/app/states";
import { Button, buttonVariants } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { api, errorMessage } from "@/lib/api";
import { useMe } from "@/lib/me";
import {
  DIFFICULTIES,
  DIFFICULTY_HINT,
  DIFFICULTY_LABEL,
  DIMENSION_LABEL,
  LENGTHS,
  ROLES,
  ROLE_HINT,
  ROLE_LABEL,
  TYPES,
  TYPE_HINT,
  TYPE_LABEL,
  formatDate,
  hasSource,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const SHOWN = 6;
const LATEST = 3;

/** "a", "a and b", "a, b and c" */
function listOf(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

function Choice({
  selected,
  onSelect,
  disabled,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "relative rounded-xl border bg-card p-3.5 text-left transition-[border-color,box-shadow] duration-200 disabled:cursor-not-allowed",
        selected
          ? "border-foreground/70 shadow-[0_0_0_3px_oklch(0_0_0/6%)]"
          : "border-foreground/[0.08] enabled:hover:border-foreground/20",
      )}
    >
      {selected && (
        <span className="absolute top-3 right-3 grid size-4 place-items-center rounded-full bg-foreground text-background">
          <Check className="size-2.5" strokeWidth={3} />
        </span>
      )}
      {children}
    </button>
  );
}

function StepLabel({ n, title, done }: { n: number; title: string; done?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span
        className={cn(
          "grid size-5 place-items-center rounded-full text-micro",
          done ? "bg-foreground text-background" : "border border-foreground/15 text-muted-foreground",
        )}
      >
        {done ? <Check className="size-2.5" strokeWidth={3} /> : n}
      </span>
      <h2 className="text-body-sm font-medium">{title}</h2>
    </div>
  );
}

function PlanStatus({ view, onRetry }: { view: InterviewView; onRetry: () => void }) {
  if (view.status === "preparing") {
    return <PrepTimeline step={view.step} repos={view.repos} className="mt-5" />;
  }

  if (view.status === "failed") {
    return (
      <div role="alert" className="mt-4 rounded-xl border border-destructive/25 bg-destructive/[0.04] p-4">
        <p className="text-body-sm font-medium text-destructive">Couldn't prepare this interview.</p>
        <p className="mt-1 text-caption text-muted-foreground">{view.failure?.reason}</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  if (view.status === "ready" || view.status === "live") {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="mt-4">
        <p className="text-body-sm text-muted-foreground">{view.summary}</p>
        <p className="mt-3 rounded-xl bg-foreground/[0.03] p-3 text-body-sm text-foreground/80 italic">“{view.plan.opener}”</p>
        <ol className="mt-3 divide-y divide-foreground/[0.05]">
          {view.plan.questions.map((q, i) => (
            <motion.li
              key={q.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease, delay: 0.06 * i }}
              className="grid grid-cols-[1.5rem_1fr] gap-2 py-3"
            >
              <span className="text-caption text-muted-foreground">0{i + 1}</span>
              <span>
                <span className="block text-body-sm">{q.ask}</span>
                <span className="mt-1.5 inline-flex rounded-md bg-foreground/[0.04] px-1.5 py-0.5 text-micro text-muted-foreground">
                  {DIMENSION_LABEL[q.dimension]}
                </span>
              </span>
            </motion.li>
          ))}
        </ol>
      </motion.div>
    );
  }

  return null;
}

/** `initialId` opens an interview that already exists (a retest) at its prep step. */
export function NewInterview({ initialRepo, initialId }: { initialRepo?: string; initialId?: string }) {
  const router = useRouter();
  const { me, candidate, isLoading } = useMe();
  const [type, setType] = useState<InterviewType>("project");
  const [mode, setMode] = useState<"latest" | "one">(initialRepo ? "one" : "latest");
  const [repo, setRepo] = useState<string | null>(initialRepo ?? null);
  const [role, setRole] = useState<Role>("backend");
  const [difficulty, setDifficulty] = useState<Difficulty>("mid");
  const [minutes, setMinutes] = useState<CallMinutes>(5);
  const [showAll, setShowAll] = useState(false);
  const [interviewId, setInterviewId] = useState<string | null>(initialId ?? null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data: view } = useSWR(interviewId ? ["interview", interviewId] : null, () => api.getInterview(interviewId!), {
    refreshInterval: (latest) => (latest?.status === "preparing" ? 1500 : 0),
  });

  // Opened on an existing interview: show the setup it was made with.
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    if (!initialId || !view || seeded) return;
    setSeeded(true);
    setType(view.type);
    setRole(view.role);
    setDifficulty(view.difficulty);
    setMinutes(view.minutes);
    if (view.repos.length === 1) {
      setMode("one");
      setRepo(view.repos[0]!);
    }
  }, [initialId, view, seeded]);

  if (isLoading) return <LoadingCards count={2} />;
  if (!candidate || !hasSource(candidate)) return <ConnectFirst />;

  const github = candidate.github;
  const repos = (github?.repos ?? []).filter((r) => !r.isFork).sort((a, b) => b.pushedAt.localeCompare(a.pushedAt));
  const selected: GithubRepo | undefined = repos.find((r) => r.fullName === repo) ?? repos[0];
  const latest = repos.slice(0, LATEST);
  const covered = mode === "latest" ? latest : selected ? [selected] : [];
  const coveredLabel = covered.map((r) => r.name).join(", ");
  const sources = [github ? "GitHub" : null, candidate.resume ? "Resume" : null, candidate.linkedin ? "LinkedIn" : null].filter(
    (x) => x !== null,
  );
  const reading = [
    github ? (covered.length ? `your profile and ${coveredLabel}` : "your GitHub profile") : null,
    candidate.resume ? "your resume" : null,
    candidate.linkedin ? "your LinkedIn" : null,
  ].filter((x) => x !== null);
  const credits = me?.credits;
  const noCredits = !!credits && !credits.unlimited && credits.left === 0;
  const locked = interviewId !== null;
  const ready = view?.status === "ready";
  const focus = view?.focus ?? null;

  const prepare = async () => {
    setCreating(true);
    setError(null);
    try {
      const created = await api.createInterview({
        role,
        type,
        difficulty,
        minutes,
        repo: repos.length && mode === "one" ? selected?.fullName : undefined,
      });
      setInterviewId(created.id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setCreating(false);
    }
  };

  const reset = () => {
    setInterviewId(null);
    setError(null);
    if (initialId) router.replace("/interviews/new");
  };

  if (!repos.length && !candidate.resume && !candidate.linkedin) {
    return (
      <Empty
        className="mt-8 py-16"
        title="Nothing to interview on yet"
        body={`@${github?.login} has no public repos of their own yet. Push one, or add a resume or LinkedIn on the Sources page.`}
        action={{ label: "Open Sources", href: "/sources" }}
      />
    );
  }

  // Steps are numbered as shown; the repo step only appears when there are repos.
  let step = 0;
  const next = () => ++step;

  return (
    <div className="mt-8 grid gap-3 lg:grid-cols-[1fr_20rem]">
      {/* The steps in one panel. Its bottom edge and border fade out into the page. */}
      <section className="relative rounded-t-[14px] bg-linear-to-b from-card from-70% to-transparent">
        <div className="p-5">
          <StepLabel n={next()} title="What kind of interview?" done={locked} />
          <div role="radiogroup" aria-label="Interview type" className="mt-4 grid gap-2 sm:grid-cols-3">
            {TYPES.map((t) => (
              <Choice key={t} selected={type === t} disabled={locked} onSelect={() => setType(t)}>
                <span className="block pr-6 text-body-sm font-medium">{TYPE_LABEL[t]}</span>
                <span className="mt-1 block text-micro text-muted-foreground">{TYPE_HINT[t]}</span>
              </Choice>
            ))}
          </div>
        </div>

        {repos.length > 0 && (
          <div className="border-t border-border p-5">
            <StepLabel n={next()} title="Which projects should it cover?" done={locked} />
            {/* Same switcher as the dashboard's score chart. Clicking the selected one keeps it selected. */}
            <ToggleGroup
              aria-label="Interview scope"
              multiple={false}
              value={[mode]}
              onValueChange={(v) => v[0] && setMode(v[0] as "latest" | "one")}
              disabled={locked}
              variant="outline"
              size="sm"
              className="mt-4"
            >
              <ToggleGroupItem value="latest">Latest projects</ToggleGroupItem>
              <ToggleGroupItem value="one">One repo, in depth</ToggleGroupItem>
            </ToggleGroup>

            {mode === "latest" ? (
              <>
                <p className="mt-4 text-body-sm text-muted-foreground">
                  Your profile plus your {latest.length} most recently pushed repos. Questions span all of them.
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                  {latest.map((r) => (
                    <li key={r.fullName} className="rounded-xl border border-foreground/[0.08] bg-card p-3.5">
                      <span className="flex items-center justify-between gap-2">
                        <span className="truncate text-body-sm font-medium">{r.name}</span>
                        <Check className="size-3.5 shrink-0 text-muted-foreground" />
                      </span>
                      <span className="mt-1 line-clamp-2 block text-label text-muted-foreground">
                        {r.description ?? "No description"}
                      </span>
                      <span className="mt-2.5 block text-micro text-muted-foreground">
                        {r.language ?? "—"} · {formatDate(r.pushedAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <div role="radiogroup" aria-label="Repository" className="mt-4 grid gap-2 sm:grid-cols-2">
                  {(showAll ? repos : repos.slice(0, SHOWN)).map((r) => (
                    <Choice
                      key={r.fullName}
                      selected={selected?.fullName === r.fullName}
                      disabled={locked}
                      onSelect={() => setRepo(r.fullName)}
                    >
                      <span className="block truncate pr-6 text-body-sm font-medium">{r.name}</span>
                      <span className="mt-1 line-clamp-1 block text-label text-muted-foreground">
                        {r.description ?? "No description"}
                      </span>
                      <span className="mt-2.5 flex items-center gap-2 text-micro text-muted-foreground">
                        {r.language ?? "—"} · <Star className="size-2.5" /> {r.stars} · {formatDate(r.pushedAt)}
                      </span>
                    </Choice>
                  ))}
                </div>
                {repos.length > SHOWN && !locked && (
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="mt-3 text-caption text-muted-foreground underline decoration-foreground/20 underline-offset-4 hover:text-foreground"
                  >
                    {showAll ? "Show fewer" : `Show all ${repos.length}`}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        <div className="border-t border-border p-5">
          <StepLabel n={next()} title="Which role are you practicing for?" done={locked} />
          <div role="radiogroup" aria-label="Role" className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            {ROLES.map((r) => (
              <Choice key={r} selected={role === r} disabled={locked} onSelect={() => setRole(r)}>
                <span className="block text-body-sm font-medium">{ROLE_LABEL[r]}</span>
                <span className="mt-1 block text-micro text-muted-foreground">{ROLE_HINT[r]}</span>
              </Choice>
            ))}
          </div>
        </div>

        <div className="border-t border-border p-5">
          <StepLabel n={next()} title="How hard, and how long?" done={locked} />
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
            <div>
              <p className="text-caption text-muted-foreground">Level</p>
              <ToggleGroup
                aria-label="Level"
                multiple={false}
                value={[difficulty]}
                onValueChange={(v) => v[0] && setDifficulty(v[0] as Difficulty)}
                disabled={locked}
                variant="outline"
                size="sm"
                className="mt-2"
              >
                {DIFFICULTIES.map((d) => (
                  <ToggleGroupItem key={d} value={d}>
                    {DIFFICULTY_LABEL[d]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
            <div>
              <p className="text-caption text-muted-foreground">Length</p>
              <ToggleGroup
                aria-label="Length"
                multiple={false}
                value={[String(minutes)]}
                onValueChange={(v) => v[0] && setMinutes(Number(v[0]) as CallMinutes)}
                disabled={locked}
                variant="outline"
                size="sm"
                className="mt-2"
              >
                {LENGTHS.map((m) => (
                  <ToggleGroupItem key={m} value={String(m)}>
                    {m} min
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
          <p className="mt-3 text-caption text-muted-foreground">
            {DIFFICULTY_HINT[difficulty]} {minutes} questions in {minutes} minutes. Either length uses one interview.
          </p>
        </div>

        <div className="border-t border-border p-5 pb-16">
          <StepLabel n={next()} title="Your question plan" done={ready} />
          <AnimatePresence mode="wait" initial={false}>
            {!view ? (
              <motion.div key="choose" exit={{ opacity: 0 }} className="mt-4">
                <p className="text-body-sm text-muted-foreground">
                  We read <span className="text-foreground">{listOf(reading)}</span>, pick what is worth asking about,
                  and write {minutes} questions. Takes under a minute.
                </p>
                <Button className="mt-4" onClick={prepare} disabled={creating || locked || noCredits}>
                  {creating ? <Loader2 className="animate-spin" /> : null}
                  {creating ? "Starting…" : "Prepare interview"} {!creating && <ArrowRight />}
                </Button>
                {error && <p className="mt-2 text-caption text-destructive">{error}</p>}
              </motion.div>
            ) : (
              <motion.div key="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <PlanStatus view={view} onRetry={reset} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-t-[14px] border border-b-0 border-border [mask-image:linear-gradient(to_bottom,black_65%,transparent)]" />
      </section>

      <div className="lg:sticky lg:top-10 lg:self-start">
        <Card className="p-5">
          <MonoLabel>Summary</MonoLabel>
          <dl className="mt-4 space-y-3 text-body-sm">
            {[
              ["Type", TYPE_LABEL[type]],
              ...(repos.length ? [[mode === "latest" ? "Projects" : "Repo", coveredLabel || "—"]] : []),
              ["Role", ROLE_LABEL[role]],
              ["Level", DIFFICULTY_LABEL[difficulty]],
              ["Length", `${minutes} minutes, voice`],
              ...(focus ? [["Retest on", DIMENSION_LABEL[focus]]] : []),
              ["Sources", listOf(sources)],
              ...(credits
                ? [["Interviews left", credits.unlimited ? "Unlimited (admin)" : `${credits.left} of ${credits.total} today`]]
                : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-caption text-muted-foreground">{k}</dt>
                <dd className={cn("truncate text-right font-medium", k === "Interviews left" && noCredits && "text-destructive")}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 rounded-xl border border-foreground/[0.07] p-3 text-caption leading-relaxed text-muted-foreground">
            <Mic className="mb-1.5 size-3.5 text-foreground" />
            Uses your microphone. The call is recorded so you can replay it. Find a quiet spot.
          </div>
          {ready ? (
            <Link href={`/interviews/${interviewId}/call`} className={buttonVariants({ className: "mt-5 w-full" })}>
              Go to the call <ArrowRight />
            </Link>
          ) : (
            <Button className="mt-5 w-full" disabled>
              {view?.status === "preparing" ? "Preparing…" : "Prepare first"}
            </Button>
          )}
          {noCredits && !ready && (
            <p className="mt-3 text-center text-caption font-medium text-destructive">
              You&apos;ve used all {credits!.total} of today&apos;s interviews. Come back tomorrow.
            </p>
          )}
          {locked && view && view.status !== "preparing" && (
            <button
              type="button"
              onClick={reset}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-caption text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-3" /> Change setup
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}
