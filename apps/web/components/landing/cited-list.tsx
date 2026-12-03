"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* Questions as rows, each with its source and score. The focused row lifts out of the list. */

const ease = [0.16, 1, 0.3, 1] as const;

const ROWS = [
  { q: "Why poll every five seconds?", src: "ledger-sync / sync.ts", score: "3/5", tone: "bg-live/10 text-live" },
  { q: "Why exactly three retries?", src: "ledger-sync / upload.ts", score: "4/5", tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  { q: "Who chose the canvas renderer?", src: "pixel-board / README", score: "2/5", tone: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  { q: "What did you migrate, exactly?", src: "LinkedIn / Experience", score: "3/5", tone: "bg-live/10 text-live" },
  { q: "How would this scale to 10k users?", src: "ledger-sync / db/schema.ts", score: "4/5", tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
];

export function CitedList() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [focus, setFocus] = useState(1);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setFocus((f) => (f + 1) % ROWS.length), 2400);
    return () => clearInterval(id);
  }, [inView, reduce]);

  return (
    <div ref={ref} aria-hidden className="relative mx-auto grid w-full max-w-md gap-2.5 py-4 select-none">
      {ROWS.map((r, i) => {
        const on = focus === i;
        const far = Math.abs(focus - i);
        return (
          <motion.div
            key={r.q}
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={seen ? { opacity: on ? 1 : Math.max(0.35, 1 - far * 0.22), y: 0, scale: on ? 1.03 : 1 } : {}}
            transition={{ duration: 0.6, ease, delay: 0 }}
            className={cn(
              "flex items-center gap-3 rounded-xl border bg-card px-3.5 py-2.5",
              on ? "border-border shadow-float" : "border-transparent",
            )}
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-[0.625rem] font-semibold text-background">
              Q{i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label font-medium">{r.q}</p>
              <p className="truncate text-caption text-muted-foreground">↳ {r.src}</p>
            </div>
            <span className={cn("rounded-md px-1.5 py-0.5 text-caption tabular-nums", r.tone)}>{r.score}</span>
            <span className="hidden items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-caption text-emerald-600 sm:inline-flex dark:text-emerald-400">
              <Check className="size-3" /> Cited
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
