"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";

/* Voice bars that bounce while someone speaks. */
export function Waveform({ bars = 28, className }: { bars?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-8 items-center gap-[3px]", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="eq-bar h-full w-[3px] rounded-full bg-current"
          style={{ animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${900 + ((i * 211) % 600)}ms` }}
        />
      ))}
    </div>
  );
}

/* A call clock that ticks up from where it starts. */
export function CallTimer({ from = 134 }: { from?: number }) {
  const [s, setS] = useState(from);
  useEffect(() => {
    const id = setInterval(() => setS((v) => (v >= 299 ? from : v + 1)), 1000);
    return () => clearInterval(id);
  }, [from]);
  return (
    <span className="tabular-nums">
      {Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}
    </span>
  );
}

const QUESTIONS = [
  { q: "You retry failed jobs three times. Why three, and what happens on the fourth?", cite: "api/queue.ts:42" },
  { q: "Your README says the cache cuts load by 80%. How did you measure that?", cite: "README.md:18" },
  { q: "Why did you pick polling over websockets for the live feed?", cite: "web/app/page.tsx:9" },
];

/* The interviewer's question typing itself out, with the file it came from. */
export function TypedQuestion({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const [qi, setQi] = useState(0);
  const [n, setN] = useState(0);
  const { q, cite } = QUESTIONS[qi]!;

  useEffect(() => {
    if (reduce) return;
    const done = n >= q.length;
    const id = setTimeout(
      () => {
        if (done) {
          setQi((v) => (v + 1) % QUESTIONS.length);
          setN(0);
        } else setN((v) => v + 1);
      },
      done ? 2600 : 28,
    );
    return () => clearTimeout(id);
  }, [n, q, reduce]);

  const shown = reduce ? q : q.slice(0, n);
  return (
    <div className={className}>
      <p className="min-h-[2.6em] text-body-sm leading-snug">
        {shown}
        {!reduce && n < q.length && <span className="ml-px inline-block h-[1em] w-px translate-y-[2px] animate-pulse bg-current" />}
      </p>
      <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-live/10 px-1.5 py-0.5 font-mono text-micro text-live">
        <FileCode2 className="size-2.5" />
        {cite}
      </span>
    </div>
  );
}
