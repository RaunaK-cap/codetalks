"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * The report as three isometric sheets: transcript at the bottom, scores in the middle,
 * the verdict on top. They lift apart when the section scrolls into view.
 */

const ease = [0.16, 1, 0.3, 1] as const;

const SCORES = [
  ["Depth", 4],
  ["Correctness", 3],
  ["Ownership", 2],
  ["Communication", 4],
  ["Tradeoffs", 3],
] as const;

function Sheet({ z, lifted, className, children }: { z: number; lifted: boolean; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={false}
      animate={{ z: lifted ? z : z * 0.25 }}
      transition={{ duration: 1.2, ease }}
      className={cn(
        "absolute inset-0 rounded-[14px] border border-foreground/15 bg-card p-4 [backface-visibility:hidden]",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

export function IsoReport() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduce = useReducedMotion();
  const lifted = reduce || inView;

  return (
    <div ref={ref} aria-hidden className="relative grid h-[22rem] place-items-center overflow-hidden sm:h-[26rem]">
      <div className="[transform:rotateX(56deg)_rotateZ(-38deg)] [transform-style:preserve-3d]">
        <div className="relative h-[13rem] w-[15.5rem] [transform-style:preserve-3d] sm:h-[15rem] sm:w-[18rem]">
          {/* Ground shadow */}
          <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[14px] bg-foreground/[0.06] blur-md" />

          <Sheet z={0} lifted={lifted} className="hatch">
            <p className="font-mono text-[0.5625rem] text-muted-foreground">transcript.txt</p>
            <div className="mt-2 grid gap-1.5">
              {[80, 62, 90, 54, 72, 40].map((w, i) => (
                <span
                  key={i}
                  className={cn("h-1.5 rounded-full", i % 2 ? "bg-live/40" : "bg-foreground/25")}
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          </Sheet>

          <Sheet z={95} lifted={lifted}>
            <p className="font-mono text-[0.5625rem] text-muted-foreground">Scores</p>
            <ul className="mt-2 grid gap-1.5">
              {SCORES.map(([name, v]) => (
                <li key={name} className="grid grid-cols-[5.5rem_1fr] items-center gap-2">
                  <span className="font-mono text-[0.5625rem] text-foreground/70">{name}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                    <span
                      className={cn("block h-full rounded-full", v <= 2 ? "bg-live" : "bg-foreground")}
                      style={{ width: `${v * 20}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </Sheet>

          <Sheet z={190} lifted={lifted} className="flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[0.5625rem] text-muted-foreground">Verdict</p>
              <span className="rounded-full bg-foreground px-2 py-0.5 font-mono text-[0.5625rem] text-background">
                Would pass
              </span>
            </div>
            <p className="font-dot text-[3.25rem] leading-none font-bold">3<span className="font-mono font-normal">.</span>4</p>
            <p className="text-[0.6875rem] leading-snug text-muted-foreground">
              Weakest: <span className="text-foreground">ownership</span>. You said “the team decided”.
            </p>
          </Sheet>
        </div>
      </div>
    </div>
  );
}
