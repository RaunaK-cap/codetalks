import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText, FolderGit2, ImageIcon, Mic } from "lucide-react";
import { GithubIcon, Logo } from "@/components/logo";
import { Bento } from "@/components/landing/bento";
import { Flow } from "@/components/landing/flow";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { IsoReport } from "@/components/landing/iso-report";
import { DotChip, Rail, TwoTone } from "@/components/landing/rail";
import { Reveal, SectionLabel } from "@/components/landing/reveal";
import { Statement } from "@/components/landing/statement";

const SOURCES = [
  { icon: <GithubIcon />, label: "GitHub profile" },
  { icon: <FolderGit2 className="size-3.5" />, label: "Your 3 latest repos" },
  { icon: <FileText className="size-3.5" />, label: "README and code" },
  { icon: <ImageIcon className="size-3.5" />, label: "LinkedIn screenshots" },
  { icon: <Mic className="size-3.5" />, label: "Voice in the browser" },
];

const STATS = [
  { value: "3", label: "Latest repos read, README and code" },
  { value: "5", label: "Questions, every one about your work" },
  { value: "5m", label: "Voice call, then a scored report" },
];

const STEPS = [
  { n: "01", title: "Connect GitHub", body: "Sign in with GitHub or paste your username. Add LinkedIn screenshots if you like." },
  { n: "02", title: "Take the call", body: "Five minutes, voice only. Plain-English questions about your own projects." },
  { n: "03", title: "Read the report", body: "A pass verdict, five scores, and the exact words where each answer fell short." },
];

const REPORT_POINTS = [
  ["Screen verdict", "Would this pass a real first-round screen?"],
  ["Five scores", "Depth, correctness, ownership, communication, tradeoffs."],
  ["Per question", "A score, a one-line verdict and your own quote."],
  ["Next focus", "Three specific things to practise before the next call."],
];

const IN_V1 = [
  "Public GitHub repos through the official API",
  "LinkedIn profile from screenshots",
  "A five-minute voice call in English",
  "Verdict, five scores and a full transcript",
];

const NOT_YET = ["Private repositories", "Live coding or a shared editor", "Recruiter dashboard", "Other languages"];

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <Header />
      <main>
        <Hero />

        {/* Sources strip, in place of the references' logo row. */}
        <Rail>
          <p className="border-b border-border py-3 text-center font-mono text-[0.6875rem] text-muted-foreground">
            Built from what you already have
          </p>
          <ul className="grid grid-cols-2 gap-px bg-border sm:grid-cols-5">
            {SOURCES.map((s) => (
              <li
                key={s.label}
                className="flex items-center justify-center gap-2 bg-background px-3 py-5 font-mono text-[0.6875rem] text-foreground/70 last:col-span-2 sm:last:col-span-1"
              >
                {s.icon}
                {s.label}
              </li>
            ))}
          </ul>
        </Rail>

        <Rail>
          <Statement />
        </Rail>

        <Rail id="how">
          <Flow />
          <ol className="grid gap-px border-t border-border bg-border md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="bg-background">
                <Reveal delay={i * 0.08} className="h-full p-6 sm:p-8">
                  <span className="font-mono text-[0.6875rem] text-live">{s.n}</span>
                  <h3 className="mt-6 text-[0.9375rem] font-medium tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted-foreground">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Rail>

        {/* Stats strip with dot-matrix numerals. */}
        <Rail inner="p-3 sm:p-5">
          <Reveal className="grid gap-px overflow-hidden rounded-[18px] border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.value} className="flex flex-col justify-between gap-10 bg-card p-6">
                <p className="font-dot text-[3.5rem] leading-none font-bold tracking-tight">{s.value}</p>
                <p className="text-[0.8125rem] text-muted-foreground">{s.label}</p>
              </div>
            ))}
            <div className="flex flex-col justify-between gap-6 bg-card p-6">
              <p className="text-[0.8125rem] leading-relaxed text-foreground">
                Connect your GitHub. Your first interview is ready in under a minute.
              </p>
              <Link
                href="/auth?mode=signup"
                className="inline-flex h-9 w-fit items-center gap-2 rounded-[9px] border border-border bg-card py-1 pr-3.5 pl-1 font-mono text-[0.75rem] font-medium shadow-[0_1px_2px_oklch(0_0_0/6%)] transition-colors hover:bg-muted"
              >
                <DotChip className="size-7 rounded-[7px] bg-foreground p-[7px] [&>span]:bg-background" />
                Sign up free
              </Link>
            </div>
          </Reveal>
        </Rail>

        <Rail id="features" inner="px-3 pt-16 pb-3 sm:px-5 sm:pt-24 sm:pb-5">
          <Reveal className="mb-10 px-2 sm:px-5">
            <SectionLabel>Features</SectionLabel>
            <TwoTone className="mt-4 max-w-xl" strong="Everything a sharp interviewer notices." soft="Each tile runs the real flow, live." />
          </Reveal>
          <Bento />
        </Rail>

        <Rail id="report">
          <div className="grid items-center md:grid-cols-2">
            <Reveal className="px-5 py-16 sm:px-10 sm:py-24">
              <SectionLabel>The report</SectionLabel>
              <TwoTone className="mt-4" strong="A report with receipts." soft="Every score quotes what you said." />
              <dl className="mt-8 grid gap-px overflow-hidden rounded-[14px] border border-border bg-border sm:grid-cols-2">
                {REPORT_POINTS.map(([t, d]) => (
                  <div key={t} className="bg-card p-4">
                    <dt className="font-mono text-[0.6875rem] text-foreground">{t}</dt>
                    <dd className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">{d}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <div className="dot-grid border-t border-border md:border-t-0 md:border-l">
              <IsoReport />
            </div>
          </div>
        </Rail>

        <Rail id="scope">
          <div className="grid md:grid-cols-[1fr_1fr_1fr]">
            <Reveal className="p-6 sm:p-10">
              <SectionLabel>Scope</SectionLabel>
              <TwoTone className="mt-4 text-[1.5rem] sm:text-[1.75rem]" strong="Honest about" soft="what ships first." />
            </Reveal>
            {[
              { title: "In v1", items: IN_V1, on: true },
              { title: "Not yet", items: NOT_YET, on: false },
            ].map((col) => (
              <div key={col.title} className="border-t border-border p-6 sm:p-10 md:border-t-0 md:border-l">
                <p className="font-mono text-[0.6875rem] text-muted-foreground">{col.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {col.items.map((it) => (
                    <li key={it} className="flex gap-2.5 text-[0.8125rem]">
                      <span
                        className={
                          col.on
                            ? "mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-live"
                            : "mt-[0.45rem] size-1.5 shrink-0 rounded-full border border-foreground/25"
                        }
                      />
                      <span className={col.on ? "text-foreground" : "text-muted-foreground"}>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Rail>

        {/* Closing CTA: the hero sky again, as a bookend. */}
        <Rail inner="p-3 sm:p-5">
          <Reveal className="relative overflow-hidden rounded-[18px]">
            <Image src="/hero.webp" alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover object-[50%_80%]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,oklch(0.35_0.1_250/45%),transparent_75%)]" />
            <div className="relative px-6 py-14 sm:px-12 sm:py-20">
              <h2 className="max-w-md text-[1.75rem] leading-[1.08] font-medium tracking-[-0.04em] text-white sm:text-[2.5rem]">
                Five minutes. Your code. <span className="text-white/65">Real questions.</span>
              </h2>
              <p className="mt-3 max-w-sm font-mono text-[0.75rem] leading-relaxed text-white/85">
                Practise the part of the interview that is actually about you.
              </p>
              <Link
                href="/auth?mode=signup"
                className="mt-7 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 font-mono text-[0.75rem] font-medium text-neutral-900 transition-transform hover:-translate-y-px"
              >
                Start free <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </Reveal>
        </Rail>

        <Rail cross>
          <footer className="flex flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <Logo />
            <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[0.6875rem] text-muted-foreground">
              <a href="#how" className="hover:text-foreground">How it works</a>
              <a href="#features" className="hover:text-foreground">Features</a>
              <a href="#report" className="hover:text-foreground">Report</a>
              <Link href="/auth" className="hover:text-foreground">Sign in</Link>
            </nav>
            <p className="font-mono text-[0.6875rem] text-muted-foreground">© 2026 CodeTalk</p>
          </footer>
        </Rail>
      </main>
    </div>
  );
}
