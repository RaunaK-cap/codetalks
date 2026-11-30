"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Halftone } from "@/components/halftone";
import { SectionLabel } from "@/components/landing/reveal";

const TEXT =
  "Most mock interviews ask everyone the same questions. CodeTalk reads what you built, then asks you to defend it out loud.";

function Word({
  word,
  index,
  total,
  progress,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const start = index / total;
  const opacity = useTransform(progress, [start, start + 1 / total], [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className="inline-block whitespace-pre">
      {word}{" "}
    </motion.span>
  );
}

/* Statement on the left, a halftone cloud on the right: the "Introducing…" block of the references. */
export function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = TEXT.split(" ");

  return (
    <div className="grid items-center md:grid-cols-[1.1fr_1fr]">
      <div className="px-5 py-16 sm:px-10 sm:py-24">
        <SectionLabel>Why CodeTalk</SectionLabel>
        <p
          ref={ref}
          className="mt-5 text-[1.5rem] leading-[1.18] font-medium tracking-[-0.035em] text-foreground sm:text-[2.125rem]"
        >
          {reduce
            ? TEXT
            : words.map((w, i) => <Word key={i} word={w} index={i} total={words.length} progress={scrollYProgress} />)}
        </p>
        <p className="mt-6 max-w-sm text-[0.8125rem] leading-relaxed text-muted-foreground">
          The way a sharp senior engineer would: one question at a time, in plain English, pushing on anything vague.
        </p>
      </div>
      <div className="relative h-56 md:h-full md:min-h-[24rem]">
        <Halftone
          variant="cloud"
          cell={7}
          className="absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]"
        />
      </div>
    </div>
  );
}
