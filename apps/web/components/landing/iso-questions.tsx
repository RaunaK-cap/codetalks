"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { FileCode2 } from "lucide-react";
import { OrbMark } from "@/components/orb";
import { cn } from "@/lib/utils";

/*
 * An isometric plane: one repo at the root, the five questions it produced branching off,
 * and a small cluster of scores to the side. Rows drop in, then the "current question"
 * highlight walks down the tree on a loop.
 */

const ease = [0.16, 1, 0.3, 1] as const;

const QUESTIONS = [
  ["Warm-up", "README.md"],
  ["Real-time claim", "sync.ts · L42"],
  ["Upload retries", "upload.ts · L88"],
  ["Migration ownership", "LinkedIn"],
  ["Scaling", "db/schema.ts"],
] as const;

const SCORES = [
  ["Depth", "4/5"],
  ["Ownership", "2/5"],
  ["Tradeoffs", "3/5"],
] as const;

export function IsoQuestions({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-60px" });
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(1);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setActive((a) => (a + 1) % QUESTIONS.length), 1800);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const drop = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: -18 },
          animate: seen ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.8, ease, delay: 0.15 + i * 0.09 },
        };

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "pointer-events-none relative h-[34rem] select-none [mask-image:linear-gradient(to_bottom,black_70%,transparent),linear-gradient(to_right,black_80%,transparent)] [mask-composite:intersect]",
        className,
      )}
    >
      <div className="absolute top-[30%] left-[2%] w-[30rem] origin-top-left [transform:rotateX(55deg)_rotateZ(-38deg)_scale(1.35)] [transform-style:preserve-3d]">
        {/* Root */}
        <motion.div {...drop(0)} className="flex w-60 items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-float">
          <OrbMark className="size-6" />
          <div>
            <p className="text-body-sm font-medium">ledger-sync</p>
            <p className="text-caption text-muted-foreground">5 questions · 3 files</p>
          </div>
        </motion.div>

        {/* Branches */}
        <div className="relative mt-3 ml-6 border-l border-dashed border-foreground/25 pl-6">
          {QUESTIONS.map(([q, cite], i) => (
            <motion.div key={q} {...drop(i + 1)} className="relative mt-2.5 first:mt-0">
              <span className="absolute top-1/2 -left-6 h-px w-6 border-t border-dashed border-foreground/25" />
              <div
                className={cn(
                  "flex w-64 items-center gap-2.5 rounded-lg border bg-card px-3 py-2 transition-[box-shadow,border-color,transform] duration-500",
                  active === i ? "translate-x-1 border-live/40 shadow-float" : "border-border",
                )}
              >
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full transition-colors duration-500",
                    active === i ? "bg-live" : "bg-foreground/20",
                  )}
                />
                <span className="flex-1 truncate text-label font-medium">{q}</span>
                <span className="flex items-center gap-1 text-caption text-muted-foreground">
                  <FileCode2 className="size-3" />
                  {cite}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Score cluster, further back on the same plane */}
      <div className="absolute top-[60%] right-[0%] w-56 origin-top-left [transform:rotateX(55deg)_rotateZ(-38deg)_scale(1.35)]">
        <motion.p {...drop(2)} className="mb-2 text-caption text-muted-foreground">
          Report
        </motion.p>
        {SCORES.map(([k, v], i) => (
          <motion.div
            key={k}
            {...drop(i + 3)}
            className="mt-2 flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2 text-label"
          >
            <span>{k}</span>
            <span className={cn("tabular-nums", v.startsWith("2") ? "text-amber-600 dark:text-amber-400" : "text-live")}>{v}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
