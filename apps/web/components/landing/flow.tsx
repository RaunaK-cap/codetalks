"use client";

import { motion, useReducedMotion } from "motion/react";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";

/*
 * Inputs flow into CodeTalk on the left, outputs leave on the right.
 * Desktop draws it as a wiring diagram with pulses travelling along the wires;
 * phones get the same story stacked vertically.
 */

const ease = [0.16, 1, 0.3, 1] as const;

const INPUTS = ["GitHub profile", "README", "Source files", "LinkedIn"];
const OUTPUTS = ["5 questions", "Voice call", "Transcript", "Report"];

// Diagram space: 1000 x 340. Tile centre (500, 170), 120px square.
const W = 1000;
const H = 340;
const ROWS = [70, 135, 205, 270];
const PILL_IN = 210; // right edge of input pills
const PILL_OUT = 790; // left edge of output pills

function wire(y: number, side: "in" | "out") {
  const tileEdge = side === "in" ? 440 : 560;
  const ty = 170 + (y - 170) * 0.28;
  const start = side === "in" ? PILL_IN : tileEdge;
  const end = side === "in" ? tileEdge : PILL_OUT;
  const [y1, y2] = side === "in" ? [y, ty] : [ty, y];
  const mid = (start + end) / 2;
  return `M${start},${y1} C${mid},${y1} ${mid},${y2} ${end},${y2}`;
}

function Pill({ label, className, style }: { label: string; className?: string; style?: React.CSSProperties }) {
  return (
    <span
      style={style}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[0.6875rem] whitespace-nowrap text-foreground/80 shadow-[0_1px_2px_oklch(0_0_0/4%)]",
        className,
      )}
    >
      {label}
    </span>
  );
}

function Tile({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid size-[120px] place-items-center rounded-[28px] border border-border bg-muted p-3 shadow-soft",
        className,
      )}
    >
      <div className="grid size-full place-items-center rounded-[20px] border border-border bg-card shadow-[inset_0_-2px_0_oklch(0_0_0/4%)]">
        <LogoMark className="size-11" />
      </div>
    </div>
  );
}

export function Flow() {
  const reduce = useReducedMotion();

  return (
    <div className="px-4 py-16 sm:px-10 sm:py-24">
      <h2 className="text-center font-dot text-[2.75rem] leading-none font-bold tracking-[0.02em] uppercase sm:text-[4.5rem]">
        Read. Ask.
      </h2>

      {/* Desktop diagram */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 1, ease }}
        className="relative mx-auto my-10 hidden aspect-[1000/340] max-w-4xl md:block"
      >
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full text-foreground/20" aria-hidden>
          {ROWS.map((y) => (
            <g key={y}>
              <path d={wire(y, "in")} fill="none" stroke="currentColor" strokeWidth="1" />
              <path d={wire(y, "out")} fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx={PILL_IN} cy={y} r="3" className="fill-foreground" />
              <circle cx={PILL_OUT} cy={y} r="3" className="fill-foreground" />
            </g>
          ))}
          {!reduce &&
            ROWS.flatMap((y, i) => [
              <circle key={`in${y}`} r="3" className="fill-live">
                <animateMotion dur="2.6s" begin={`${i * 0.45}s`} repeatCount="indefinite" path={wire(y, "in")} />
              </circle>,
              <circle key={`out${y}`} r="3" className="fill-live">
                <animateMotion dur="2.6s" begin={`${1.3 + i * 0.45}s`} repeatCount="indefinite" path={wire(y, "out")} />
              </circle>,
            ])}
        </svg>

        {INPUTS.map((label, i) => (
          <Pill
            key={label}
            label={label}
            className="absolute -translate-x-full -translate-y-1/2"
            style={{ left: `${((PILL_IN - 10) / W) * 100}%`, top: `${(ROWS[i]! / H) * 100}%` }}
          />
        ))}
        {OUTPUTS.map((label, i) => (
          <Pill
            key={label}
            label={label}
            className="absolute -translate-y-1/2"
            style={{ left: `${((PILL_OUT + 10) / W) * 100}%`, top: `${(ROWS[i]! / H) * 100}%` }}
          />
        ))}
        <Tile className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </motion.div>

      {/* Phone version */}
      <div className="my-10 grid justify-items-center gap-4 md:hidden">
        <div className="flex flex-wrap justify-center gap-1.5">
          {INPUTS.map((l) => (
            <Pill key={l} label={l} />
          ))}
        </div>
        <span className="h-8 w-px bg-foreground/20" />
        <Tile className="size-[96px] rounded-[22px]" />
        <span className="h-8 w-px bg-foreground/20" />
        <div className="flex flex-wrap justify-center gap-1.5">
          {OUTPUTS.map((l) => (
            <Pill key={l} label={l} />
          ))}
        </div>
      </div>

      <h2 className="text-center font-dot text-[2.75rem] leading-none font-bold tracking-[0.02em] uppercase sm:text-[4.5rem]">
        Report.
      </h2>
      <p className="mx-auto mt-6 max-w-sm text-center text-[0.8125rem] leading-relaxed text-muted-foreground">
        Your repos and profile go in. A plan, a five-minute call and a scored report come out. About ten minutes,
        start to finish.
      </p>
    </div>
  );
}
