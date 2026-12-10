"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Mic, PhoneOff } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { Waveform } from "@/components/landing/live";
import { cn } from "@/lib/utils";

/*
 * The live interview page, played on a loop for the landing hero: the interviewer asks, you
 * answer, the speaking orb animates, the transcript fills in and the clock ticks. It only runs
 * while on screen; with reduced motion it shows one finished exchange.
 *
 * Smoothness: every line is laid out at full size from the start and its words fade in one by
 * one, so nothing reflows while someone speaks. New transcript lines pop in on a spring and the
 * older ones glide up.
 */

type Speaker = "interviewer" | "candidate";

const SCRIPT: { speaker: Speaker; text: string }[] = [
  { speaker: "interviewer", text: "You retry failed jobs three times. Why three, and what happens on the fourth?" },
  { speaker: "candidate", text: "Three covered every flaky API in our logs. After that the job goes to a dead-letter queue and we get an alert." },
  { speaker: "interviewer", text: "What stops a retry storm when that API is down for everyone?" },
  { speaker: "candidate", text: "Backoff with jitter, and a circuit breaker that pauses the queue after ten failures in a minute." },
  { speaker: "interviewer", text: "Your README says the cache cuts load by 80%. How did you measure that?" },
  { speaker: "candidate", text: "Database reads per minute for a week before and after, from our Grafana dashboard." },
];
const WORDS = SCRIPT.map((l) => l.text.split(" "));

const START = 41; // seconds on the clock when the loop starts
const WORD = 150; // ms per spoken word
const PAUSE = 1300; // between lines
const RESTART = 3400; // after the last line

const spring = { type: "spring", stiffness: 260, damping: 28, mass: 0.9 } as const;
const fade = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/* A line whose words fade in as they are spoken. Hidden words still take their space. */
function Spoken({ words, shown }: { words: string[]; shown: number }) {
  return words.map((w, i) => (
    <span
      key={i}
      className="transition-[opacity,filter] duration-500 ease-out"
      style={{ opacity: i < shown ? 1 : 0, filter: i < shown ? "blur(0px)" : "blur(3px)" }}
    >
      {w}
      {i < words.length - 1 && " "}
    </span>
  ));
}

function Orb({ label, dark, talking }: { label: string; dark?: boolean; talking: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative grid size-24 place-items-center sm:size-28">
        <motion.span
          className="absolute inset-0 rounded-full bg-orange-500/[0.07]"
          animate={{ scale: talking ? 1.1 : 0.9 }}
          transition={spring}
        />
        <motion.span
          className="absolute -inset-1 animate-spin rounded-full [animation-duration:2.4s] [background:conic-gradient(from_0deg,transparent_0deg,oklch(0.7_0.17_50/70%)_80deg,transparent_160deg)] [mask:radial-gradient(farthest-side,transparent_calc(100%-2px),black_calc(100%-2px))]"
          initial={false}
          animate={{ opacity: talking ? 1 : 0 }}
          transition={fade}
        />
        <motion.span
          className={cn(
            "relative grid size-16 place-items-center rounded-full sm:size-20",
            dark
              ? "bg-foreground text-background shadow-[0_20px_50px_-20px_oklch(0_0_0/50%)]"
              : "border border-foreground/10 bg-card text-foreground shadow-[0_12px_32px_-16px_oklch(0_0_0/25%)]",
          )}
          animate={{ scale: talking ? 1.04 : 1 }}
          transition={spring}
        >
          <AnimatePresence mode="wait" initial={false}>
            {talking ? (
              <motion.span key="wave" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={fade}>
                <Waveform bars={5} className="h-6" />
              </motion.span>
            ) : (
              <motion.span key="dots" className="flex gap-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className="size-[3px] rounded-full bg-current" />
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.span>
      </div>
      <p className="mt-3 text-label font-medium">{label}</p>
    </div>
  );
}

export function LiveDemo({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "120px" });
  const running = inView && !reduce;

  const [step, setStep] = useState(0);
  const [w, setW] = useState(0); // words of the current line spoken so far
  const [secs, setSecs] = useState(START);

  const speaking = w < WORDS[step]!.length;

  // Speak the current line word by word, pause, move on; after the last line, start over.
  useEffect(() => {
    if (!running) return;
    const last = step === SCRIPT.length - 1;
    const id = setTimeout(
      () => {
        if (speaking) return setW((v) => v + 1);
        if (last) setSecs(START);
        setStep(last ? 0 : step + 1);
        setW(0);
      },
      speaking ? WORD : last ? RESTART : PAUSE,
    );
    return () => clearTimeout(id);
  }, [running, step, w, speaking]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Reduced motion: one finished question and answer.
  const upTo = reduce ? 1 : step;
  // The first word shows as soon as a line appears, so no bubble pops in empty.
  const shownWords = (i: number) => (reduce || i < step ? WORDS[i]!.length : w + 1);
  const talking: Speaker | null = running && speaking ? SCRIPT[step]!.speaker : null;

  let asked = 0; // index of the latest question on screen
  for (let i = 0; i <= upTo; i++) if (SCRIPT[i]!.speaker === "interviewer") asked = i;
  const question = SCRIPT.slice(0, upTo + 1).filter((l) => l.speaker === "interviewer").length;
  const status = talking === "candidate" ? "You're answering" : talking === "interviewer" ? "Interviewer is asking" : "Listening";

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "overflow-hidden rounded-[16px] border border-black/[0.06] bg-card text-left text-foreground shadow-[0_1px_2px_oklch(0_0_0/5%),0_30px_60px_-30px_oklch(0.25_0.12_262/55%)] select-none dark:border-white/10 dark:bg-background",
        className,
      )}
    >
      <header className="flex h-12 items-center justify-between gap-3 border-b border-border px-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark className="size-4" />
          <span className="h-4 w-px bg-border" />
          <p className="truncate text-label">
            job-queue <span className="text-muted-foreground">· Backend</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-caption tabular-nums">
          <span className="relative flex size-1.5">
            <span className="live-ping absolute inset-0 rounded-full bg-orange-500" />
            <span className="relative size-1.5 rounded-full bg-orange-500" />
          </span>
          {clock(secs)} / 5:00
        </span>
      </header>

      <div className="grid h-[22rem] sm:h-[26rem] md:grid-cols-[1fr_17rem] lg:h-[30rem] lg:grid-cols-[1fr_19rem]">
        <section className="flex min-h-0 flex-col items-center justify-center px-4 py-6 text-center">
          <div className="flex items-start gap-8 sm:gap-14">
            <Orb label="Interviewer" dark talking={talking === "interviewer"} />
            <Orb label="You" talking={talking === "candidate"} />
          </div>

          <div className="relative mt-5 h-5 w-full text-caption text-muted-foreground">
            <AnimatePresence initial={false} mode="wait">
              <motion.p
                key={`${question}-${status}`}
                className="absolute inset-x-0"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={fade}
              >
                Question {question} of 5 · {status}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="relative mt-2 grid min-h-[3.6em] w-full max-w-md place-items-center text-body-sm leading-snug font-medium tracking-[-0.01em] sm:text-[0.90625rem]">
            <AnimatePresence initial={false} mode="wait">
              <motion.p
                key={asked}
                className="col-start-1 row-start-1"
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={fade}
              >
                <Spoken words={WORDS[asked]!} shown={shownWords(asked)} />
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <span className="grid size-[30px] place-items-center rounded-lg border border-border bg-card">
              <Mic className="size-3.5" />
            </span>
            <span className="inline-flex h-[30px] items-center gap-1.5 rounded-lg bg-destructive px-3 text-label font-medium text-white">
              <PhoneOff className="size-3.5" /> End interview
            </span>
          </div>
        </section>

        <aside className="m-3 ml-0 hidden min-h-0 flex-col rounded-[14px] border border-border bg-muted/50 md:flex">
          <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
            <p className="text-label font-medium">Live transcript</p>
            <span className="text-micro text-muted-foreground">Saved as you talk</span>
          </div>
          <ol className="flex min-h-0 flex-1 flex-col justify-end gap-2.5 overflow-hidden px-4 pb-10 [mask-image:linear-gradient(to_bottom,transparent,black_30%)]">
            <AnimatePresence initial={false} mode="popLayout">
              {SCRIPT.slice(0, upTo + 1).map((l, i) => (
                <motion.li
                  key={i}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.3 } }}
                  transition={spring}
                  style={{ originX: l.speaker === "candidate" ? 1 : 0, originY: 1 }}
                  className={cn("flex flex-col", l.speaker === "candidate" ? "items-end" : "items-start")}
                >
                  <span className="mb-1 text-micro text-muted-foreground uppercase">{l.speaker === "interviewer" ? "Interviewer" : "You"}</span>
                  <span
                    className={cn(
                      "max-w-[92%] rounded-2xl px-3 py-1.5 text-caption leading-relaxed",
                      l.speaker === "interviewer" ? "rounded-tl-md border border-foreground/[0.07] bg-card" : "rounded-tr-md bg-foreground text-background",
                    )}
                  >
                    <Spoken words={WORDS[i]!} shown={shownWords(i)} />
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </aside>
      </div>
    </div>
  );
}
