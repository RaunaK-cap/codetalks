"use client";

import { motion, useReducedMotion } from "motion/react";
import { Waveform } from "@/components/landing/waveform";

/* Floating glass cards over the sky: a question being asked, and the score it earned. */

const ease = [0.16, 1, 0.3, 1] as const;

const SCORES = [
  ["Depth", 4],
  ["Ownership", 2],
  ["Tradeoffs", 3],
] as const;

export function AuthShowcase() {
  const reduce = useReducedMotion();
  const enter = (delay: number, y = 16) =>
    reduce
      ? {}
      : { initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { duration: 1, ease, delay } };

  return (
    <div aria-hidden className="relative w-full max-w-sm">
      <motion.div {...enter(0.2)} className="glass rounded-[18px] p-1.5">
        <div className="rounded-[13px] bg-card/80 p-4">
          <div className="flex items-center justify-between font-mono text-[0.625rem]">
            <span className="inline-flex items-center gap-2">
              <span className="relative flex size-1.5">
                <span className="live-ping absolute inset-0 rounded-full bg-live" />
                <span className="relative size-1.5 rounded-full bg-live" />
              </span>
              Question 3 of 5
            </span>
            <span className="text-muted-foreground tabular-nums">02:41 / 05:00</span>
          </div>
          <p className="mt-3 text-[0.9375rem] leading-snug font-medium tracking-[-0.01em]">
            You say you led the migration. What did you decide yourself?
          </p>
          <div className="mt-4 flex items-center gap-3 border-t border-border pt-3">
            <Waveform bars={30} className="h-5 flex-1" />
            <span className="font-mono text-[0.5625rem] text-muted-foreground">Listening</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        {...enter(0.45)}
        className="glass relative mt-3 ml-auto w-[78%] rounded-[18px] p-1.5"
      >
        <div className="rounded-[13px] bg-card/80 p-4">
          <div className="flex items-baseline justify-between">
            <p className="font-mono text-[0.625rem] text-muted-foreground">Report · ledger-sync</p>
            <p className="font-dot text-[1.75rem] leading-none font-bold">3<span className="font-mono font-normal">.</span>4</p>
          </div>
          <ul className="mt-3 grid gap-2">
            {SCORES.map(([name, v], i) => (
              <li key={name} className="grid grid-cols-[4.5rem_1fr_1rem] items-center gap-2">
                <span className="font-mono text-[0.625rem] text-foreground/70">{name}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                  <motion.span
                    className={v <= 2 ? "block h-full origin-left rounded-full bg-live" : "block h-full origin-left rounded-full bg-foreground"}
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: v / 5 }}
                    transition={{ duration: 1, ease, delay: 0.9 + i * 0.1 }}
                  />
                </span>
                <span className="font-mono text-[0.625rem] tabular-nums">{v}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
