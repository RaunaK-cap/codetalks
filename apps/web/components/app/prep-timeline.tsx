"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import type { PrepareStep } from "@repo/contracts";
import { STEP_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

/* What the server is doing while it prepares an interview, as a vertical timeline. */

const STEPS: PrepareStep[] = ["reading_repos", "building_fact_sheet", "writing_plan"];

const DETAIL: Record<PrepareStep, string> = {
  reading_repos: "Profile, READMEs and a few source files",
  building_fact_sheet: "What you built, the stack, the decisions",
  writing_plan: "Five questions, each tied to your code",
};

const ACTIVE_TAG: Record<PrepareStep, string> = {
  reading_repos: "Reading",
  building_fact_sheet: "Thinking",
  writing_plan: "Writing",
};

// Remembers when each step started, so finished steps can show how long they took.
function useStepTimes(current: number) {
  const started = useRef<Record<number, number>>({});
  const [, tick] = useState(0);
  if (started.current[current] === undefined) started.current[current] = Date.now();

  useEffect(() => {
    const id = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (i: number) => {
    const from = started.current[i];
    const to = i === current ? Date.now() : started.current[i + 1];
    if (from === undefined || to === undefined) return null;
    return Math.max(1, Math.round((to - from) / 1000));
  };
}

function Marker({ state }: { state: "done" | "active" | "todo" }) {
  if (state === "done") {
    return (
      <span className="grid size-[18px] place-items-center rounded-full bg-foreground text-background">
        <Check className="size-2.5" strokeWidth={3} />
      </span>
    );
  }
  if (state === "active") {
    return (
      <span className="relative grid size-[18px] place-items-center rounded-full border-[1.5px] border-live">
        <span className="absolute inset-0 animate-ping rounded-full border border-live/40" />
        <span className="size-1.5 rounded-full bg-live" />
      </span>
    );
  }
  return <span className="size-[18px] rounded-full border-[1.5px] border-foreground/15" />;
}

export function PrepTimeline({ step, repos, className }: { step: PrepareStep | null; repos: string[]; className?: string }) {
  const current = step ? STEPS.indexOf(step) : 0;
  const secondsFor = useStepTimes(current);

  return (
    <ol aria-live="polite" className={cn("relative grid text-left", className)}>
      {STEPS.map((s, i) => {
        const state = i < current ? "done" : i === current ? "active" : "todo";
        const seconds = secondsFor(i);
        return (
          <li key={s} className="relative grid grid-cols-[18px_1fr] gap-x-3 pb-4">
            {/* line down to the next marker */}
            <span
              aria-hidden
              className={cn(
                "absolute top-[22px] bottom-0.5 left-[8.25px] w-[1.5px] rounded-full",
                i < current ? "bg-foreground/80" : "bg-foreground/10",
              )}
            />
            <Marker state={state} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "truncate text-body-sm",
                    state === "todo" ? "text-muted-foreground" : "font-medium text-foreground",
                  )}
                >
                  {STEP_LABEL[s]}
                </span>
                <span className="ml-auto shrink-0 text-caption tabular-nums">
                  {state === "active" ? (
                    <span className="text-live">{ACTIVE_TAG[s]}</span>
                  ) : state === "done" && seconds ? (
                    <span className="text-muted-foreground">{seconds}s</span>
                  ) : null}
                </span>
              </div>

              {state === "active" && (
                <motion.ul
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.35 }}
                  className="mt-2 grid gap-1.5 overflow-hidden border-l border-dashed border-foreground/15 pl-3"
                >
                  {s === "reading_repos" &&
                    repos.map((r) => (
                      <li key={r} className="truncate text-caption text-muted-foreground">
                        {r}
                      </li>
                    ))}
                  <li className="flex items-center gap-2 text-caption text-foreground/80">
                    <span className="size-1 shrink-0 animate-pulse rounded-full bg-live" />
                    {DETAIL[s]}
                    {seconds ? <span className="text-muted-foreground tabular-nums">· {seconds}s</span> : null}
                  </li>
                </motion.ul>
              )}
            </div>
          </li>
        );
      })}

      <li className="grid grid-cols-[18px_1fr] items-center gap-x-3">
        <span className="grid size-[18px] place-items-center">
          <span className="size-[18px] rounded-full border-[1.5px] border-dashed border-foreground/20" />
        </span>
        <div className="flex items-center gap-2">
          <span className="text-body-sm text-muted-foreground">Join the call</span>
          <span className="ml-auto rounded-md bg-amber-500/10 px-1.5 py-0.5 text-micro text-amber-700 dark:text-amber-400">
            You start it
          </span>
        </div>
      </li>
    </ol>
  );
}
