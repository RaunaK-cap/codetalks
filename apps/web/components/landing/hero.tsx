"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Kicker } from "@/components/landing/frame";
import { IsoQuestions } from "@/components/landing/iso-questions";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;
const LANGS = ["TypeScript", "Python", "Go", "Rust", "Java", "Swift"];

export function Hero() {
  const reduce = useReducedMotion();
  const item = (d: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.9, ease, delay: d },
        };

  return (
    <div className="grid items-center lg:grid-cols-[1.05fr_1fr]">
      <div className="px-5 pt-16 pb-12 sm:px-10 sm:pt-24 lg:pb-24">
        <motion.div {...item(0)}>
          <Kicker label="Free in beta" detail="Voice mock interviews ›" />
        </motion.div>

        <motion.h1
          {...item(0.08)}
          className="mt-6 text-[1.90625rem] leading-[1] font-medium tracking-[-0.05em] sm:text-[2.765625rem]"
        >
          Every repo becomes <br className="hidden sm:block" />
          an interview
        </motion.h1>

        <motion.p {...item(0.16)} className="mt-6 max-w-md text-body text-muted-foreground">
          CodeTalk reads your GitHub, then a voice interviewer asks five plain-English questions about your own
          projects. Five minutes, then a report that quotes you.
        </motion.p>

        <motion.div {...item(0.24)} className="mt-8 flex flex-wrap items-center gap-2.5">
          <Link href="/auth?mode=signup" className={cn(buttonVariants({ size: "lg" }), "group")}>
            Start for free
            <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a href="#how" className={buttonVariants({ variant: "outline", size: "lg" })}>
            See how it works
          </a>
        </motion.div>

        <motion.div {...item(0.32)} className="mt-12">
          <p className="text-caption text-muted-foreground">
            Reads any public repo, in <span className="text-foreground">whatever you write</span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
            {LANGS.map((l) => (
              <li key={l} className="text-label text-foreground/35">
                {l}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease, delay: 0.3 }}
        className="hidden overflow-hidden lg:block"
      >
        <IsoQuestions />
      </motion.div>
    </div>
  );
}
