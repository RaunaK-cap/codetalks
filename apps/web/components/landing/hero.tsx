"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { AppPreview } from "@/components/landing/app-preview";
import { DotChip } from "@/components/landing/rail";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const item = (d: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, ease, delay: d },
        };

  return (
    <section className="relative -mt-[3.75rem] overflow-hidden">
      {/* Sky art, a tint so white text reads, and a long fade into the page. */}
      <div aria-hidden className="absolute inset-0">
        <Image src="/hero.webp" alt="" fill priority sizes="100vw" className="object-cover object-[62%_100%]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.45_0.12_250/24%),transparent_45%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[38%] bg-[linear-gradient(to_bottom,transparent,color-mix(in_oklch,var(--background)_70%,transparent)_55%,var(--background))]" />
      </div>

      <div className="relative mx-auto max-w-3xl px-5 pt-[8.5rem] text-center sm:pt-40">
        <motion.div {...item(0)}>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/15 py-1 pr-3 pl-1 font-mono text-[0.6875rem] text-white backdrop-blur-md">
            <span className="rounded-full bg-white px-2 py-0.5 text-[0.625rem] text-neutral-900">New</span>
            Voice mock interviews about your code
          </span>
        </motion.div>
        <motion.h1
          {...item(0.08)}
          className="mt-5 text-[2.375rem] leading-[1.03] font-medium tracking-[-0.045em] text-white [text-shadow:0_2px_24px_oklch(0.3_0.1_250/35%)] sm:text-[3.5rem]"
        >
          Get interviewed on the code <span className="text-white/65">you actually wrote.</span>
        </motion.h1>
        <motion.p
          {...item(0.16)}
          className="mx-auto mt-4 max-w-md text-[0.875rem] leading-relaxed text-white/90 [text-shadow:0_1px_12px_oklch(0.3_0.1_250/40%)]"
        >
          CodeTalk reads your GitHub, then runs a five-minute voice interview about your own projects. You get a
          transcript and a report with receipts.
        </motion.p>
        <motion.div {...item(0.24)} className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/auth?mode=signup"
            className="inline-flex h-10 items-center gap-2.5 rounded-full bg-white py-1 pr-4 pl-1.5 font-mono text-[0.75rem] font-medium text-neutral-900 shadow-[0_1px_2px_oklch(0_0_0/10%),0_8px_24px_-8px_oklch(0.3_0.1_250/40%)] transition-transform duration-200 hover:-translate-y-px active:scale-[0.98]"
          >
            <DotChip className="size-7 rounded-full p-[7px]" />
            Start an interview
          </Link>
          <a
            href="#how"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 font-mono text-[0.75rem] text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            How it works
            <ArrowDown className="size-3.5" />
          </a>
        </motion.div>
        <motion.p {...item(0.3)} className="mt-4 font-mono text-[0.625rem] text-white/75">
          Free while in beta · No install · Works on your phone
        </motion.p>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 32, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, ease, delay: 0.4 }}
        className="relative mx-auto mt-14 max-w-5xl px-3 pb-16 sm:mt-20 sm:px-5 sm:pb-24"
      >
        <AppPreview />
      </motion.div>
    </section>
  );
}
