"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, FileCode2 } from "lucide-react";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/* Counts 0, 1, 2 … steps-1 and loops, one step every `ms`. Stays on the last step when motion is reduced. */
function useStep(steps: number, ms: number) {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(id);
  }, [reduce, steps, ms]);
  return reduce ? steps - 1 : step;
}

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

const FILES = ["README.md", "api/queue.ts", "lib/cache.ts", "web/app/page.tsx"];

/* Files getting read one by one, then the plan is ready. */
export function RepoScan({ className }: { className?: string }) {
  const step = useStep(FILES.length + 2, 900);
  return (
    <ul className={cn("grid gap-1.5", className)}>
      {FILES.map((f, i) => {
        const done = step > i;
        const reading = step === i;
        return (
          <li key={f} className="flex items-center gap-2 text-caption">
            <FileCode2 className="size-3 shrink-0 text-muted-foreground" />
            <span className={cn("flex-1 truncate font-mono", done ? "text-foreground" : "text-muted-foreground")}>{f}</span>
            {done ? (
              <Check className="size-3 text-live" />
            ) : (
              <span className={cn("size-1.5 rounded-full", reading ? "animate-pulse bg-live" : "bg-foreground/15")} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

const SCORES: [string, number][] = [
  ["Depth", 4.2],
  ["Correctness", 3.8],
  ["Ownership", 4.4],
  ["Communication", 3.6],
  ["Tradeoffs", 2.8],
];

/* The five report scores filling in when they scroll into view. */
export function ScoreBars({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  return (
    <ul className={cn("grid gap-2", className)}>
      {SCORES.map(([label, v], i) => (
        <li key={label} className="grid grid-cols-[5.5rem_1fr_1.5rem] items-center gap-2 text-caption">
          <span className="text-muted-foreground">{label}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
            <motion.span
              className={cn("block h-full rounded-full", v < 3 ? "bg-amber-500" : "bg-live")}
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${(v / 5) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, ease, delay: 0.15 + i * 0.1 }}
            />
          </span>
          <span className="text-right font-medium tabular-nums">{v.toFixed(1)}</span>
        </li>
      ))}
    </ul>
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

const CHAT: { who: "ai" | "you"; text: string }[] = [
  { who: "ai", text: "How does the cache know when to refresh?" },
  { who: "you", text: "It just… expires after a while." },
  { who: "ai", text: "How long, and what if two requests miss at once?" },
];

/* A vague answer, then a sharper follow-up. Loops. */
export function FollowUps({ className }: { className?: string }) {
  const step = useStep(CHAT.length + 2, 1400);
  return (
    <div className={cn("grid gap-1.5", className)}>
      <AnimatePresence initial={false}>
        {CHAT.slice(0, Math.min(step + 1, CHAT.length)).map((m) => (
          <motion.p
            key={m.text}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className={cn(
              "max-w-[85%] rounded-[10px] px-2.5 py-1.5 text-caption",
              m.who === "ai" ? "bg-foreground/[0.05]" : "ml-auto bg-live text-white",
            )}
          >
            {m.text}
          </motion.p>
        ))}
      </AnimatePresence>
    </div>
  );
}
