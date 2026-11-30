"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check, FolderGit2, History, House, Plus } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { Waveform } from "@/components/landing/waveform";
import { cn } from "@/lib/utils";

/*
 * A live, scaled-down CodeTalk window for the hero: sidebar, the call in progress,
 * and the plan with scores filling in as each question is answered.
 */

const ease = [0.16, 1, 0.3, 1] as const;

const QUESTIONS = [
  {
    q: "Your README says real-time sync. Your sync file polls every five seconds. Which is it?",
    cite: "sync.ts · L42",
    a: "Polling, honestly. Websockets were next on the list.",
    plan: "Real-time claim",
    score: 3,
  },
  {
    q: "Why does the upload retry exactly three times?",
    cite: "api/upload.ts · L88",
    a: "Three covered a slow minute without hammering S3.",
    plan: "Upload retries",
    score: 4,
  },
  {
    q: "You say you led the migration. What did you decide yourself?",
    cite: "LinkedIn · Experience",
    a: "I picked Postgres and wrote the backfill script.",
    plan: "Migration ownership",
    score: 4,
  },
  {
    q: "What breaks first if ten times more people use ledger-sync?",
    cite: "ledger-sync",
    a: "The single worker. I'd move the queue to Redis.",
    plan: "Scaling",
    score: 3,
  },
];

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function AppPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(reduce ? 1 : 0);
  const [seconds, setSeconds] = useState(74);

  useEffect(() => {
    if (reduce || !inView) return;
    const tick = setInterval(() => setSeconds((s) => (s >= 299 ? 0 : s + 1)), 1000);
    const next = setInterval(() => setStep((n) => (n + 1) % QUESTIONS.length), 5200);
    return () => {
      clearInterval(tick);
      clearInterval(next);
    };
  }, [inView, reduce]);

  const current = QUESTIONS[step]!;

  return (
    <div ref={ref} className="glass w-full rounded-[20px] p-1.5 text-left">
      <div className="overflow-hidden rounded-[15px] border border-border bg-card shadow-soft">
        {/* Title bar */}
        <div className="flex h-9 items-center gap-3 border-b border-border px-3.5">
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-foreground/[0.12]" />
            ))}
          </span>
          <span className="mx-auto truncate rounded-md bg-muted px-2.5 py-0.5 font-mono text-[0.625rem] text-muted-foreground">
            codetalks.raunakk.xyz/interviews/ledger-sync/call
          </span>
          <span className="hidden w-10 sm:block" />
        </div>

        <div className="grid md:grid-cols-[11.5rem_1fr]">
          {/* Sidebar */}
          <aside className="hidden flex-col gap-4 border-r border-border bg-muted/50 p-3 md:flex">
            <span className="flex items-center gap-2 px-1.5 pt-0.5">
              <LogoMark className="size-4" />
              <span className="font-mono text-[0.6875rem] font-semibold uppercase">CodeTalk</span>
            </span>
            <span className="flex h-7 items-center gap-1.5 rounded-md bg-foreground px-2 font-mono text-[0.625rem] text-background">
              <Plus className="size-3" /> New interview
            </span>
            <ul className="grid gap-0.5 font-mono text-[0.625rem]">
              {[
                { icon: House, label: "Home" },
                { icon: History, label: "History", on: true },
                { icon: FolderGit2, label: "Sources" },
              ].map(({ icon: Icon, label, on }) => (
                <li
                  key={label}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5",
                    on ? "bg-foreground/[0.06] text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-3" />
                  {label}
                </li>
              ))}
            </ul>
            <div>
              <p className="px-2 font-mono text-[0.5625rem] tracking-wider text-muted-foreground/70 uppercase">Recent</p>
              <ul className="mt-1.5 grid gap-0.5 font-mono text-[0.625rem]">
                {[
                  ["ledger-sync", "live"],
                  ["pixel-board", "3.8"],
                  ["dotfiles", "3.1"],
                ].map(([name, v]) => (
                  <li key={name} className="flex items-center justify-between rounded-md px-2 py-1 text-foreground/75">
                    <span className="truncate">{name}</span>
                    {v === "live" ? (
                      <span className="size-1.5 rounded-full bg-live" />
                    ) : (
                      <span className="text-muted-foreground tabular-nums">{v}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main: call + plan */}
          <div className="grid sm:grid-cols-[1fr_13rem]">
            <div className="flex min-h-[17rem] flex-col p-4 sm:p-5">
              <div className="flex items-center justify-between font-mono text-[0.625rem]">
                <span className="inline-flex items-center gap-2 text-foreground">
                  <span className="relative flex size-1.5">
                    <span className="live-ping absolute inset-0 rounded-full bg-live" />
                    <span className="relative size-1.5 rounded-full bg-live" />
                  </span>
                  Question {step + 2} of 5
                </span>
                <span className="text-muted-foreground tabular-nums">{fmt(seconds)} / 05:00</span>
              </div>

              <div className="relative mt-4 min-h-[8.75rem] flex-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.5, ease }}
                  >
                    <p className="font-mono text-[0.5625rem] tracking-wider text-muted-foreground uppercase">Interviewer</p>
                    <p className="mt-1 text-[0.875rem] leading-snug font-medium tracking-[-0.01em] text-foreground sm:text-[0.9375rem]">
                      {current.q}
                    </p>
                    <span className="mt-2 inline-flex rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.5625rem] text-foreground/70">
                      {current.cite}
                    </span>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.6, duration: 0.5 }}
                      className="mt-3 border-l-2 border-live/40 pl-2.5 text-[0.75rem] text-muted-foreground"
                    >
                      <span className="font-mono text-[0.5625rem] uppercase">You · </span>
                      {current.a}
                    </motion.p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-3 flex items-center gap-3 border-t border-border pt-3">
                <Waveform bars={36} className="h-5 flex-1" />
                <span className="font-mono text-[0.5625rem] text-muted-foreground">Listening</span>
              </div>
            </div>

            <div className="hidden border-l border-border bg-muted/40 p-4 sm:block">
              <p className="font-mono text-[0.5625rem] tracking-wider text-muted-foreground uppercase">Plan</p>
              <ol className="mt-2.5 grid gap-1.5">
                <PlanRow label="Warm-up" state="done" score={4} />
                {QUESTIONS.map((q, i) => (
                  <PlanRow
                    key={q.plan}
                    label={q.plan}
                    state={i < step ? "done" : i === step ? "now" : "next"}
                    score={q.score}
                  />
                ))}
              </ol>
              <div className="mt-4 rounded-lg border border-border bg-card p-2.5">
                <p className="font-mono text-[0.5625rem] text-muted-foreground">Running score</p>
                <p className="mt-0.5 font-mono text-[0.875rem] tabular-nums">
                  {(
                    (4 + QUESTIONS.slice(0, step).reduce((a, q) => a + q.score, 0)) /
                    (1 + step)
                  ).toFixed(1)}
                  <span className="text-muted-foreground">/5</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PlanRow({ label, state, score }: { label: string; state: "done" | "now" | "next"; score: number }) {
  return (
    <li
      className={cn(
        "flex items-center gap-2 rounded-md px-1.5 py-1 font-mono text-[0.625rem] transition-colors duration-500",
        state === "now" && "bg-card text-foreground shadow-[0_0_0_1px_var(--border)]",
        state === "done" && "text-foreground/60",
        state === "next" && "text-foreground/35",
      )}
    >
      <span
        className={cn(
          "grid size-3.5 shrink-0 place-items-center rounded-full transition-colors duration-500",
          state === "done" && "bg-foreground text-background",
          state === "now" && "bg-live/15 ring-1 ring-live/50",
          state === "next" && "ring-1 ring-foreground/15",
        )}
      >
        {state === "done" && <Check className="size-2" strokeWidth={3} />}
        {state === "now" && <span className="size-1 rounded-full bg-live" />}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {state === "done" && <span className="tabular-nums">{score}</span>}
    </li>
  );
}
