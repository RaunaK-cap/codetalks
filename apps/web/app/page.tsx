import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, Lock, Quote, Timer, Waypoints } from "lucide-react";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Bento } from "@/components/landing/bento";
import { CitedList } from "@/components/landing/cited-list";
import { CtaCollage } from "@/components/landing/cta-collage";
import { Flow } from "@/components/landing/flow";
import { Frame, Kicker } from "@/components/landing/frame";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { IsoReport } from "@/components/landing/iso-report";
import { ProductShot } from "@/components/landing/product-shot";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const PERKS = [
  { icon: Quote, title: "Questions cite your files", body: "Every question names the repo, file or README line it came from." },
  { icon: Timer, title: "Five minutes, flat", body: "Short enough to do before a real call. Long enough to find the gaps." },
  { icon: Lock, title: "Public repos only", body: "Read through the official GitHub API. Nothing private, nothing kept." },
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

const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["How it works", "#how"], ["Features", "#features"], ["Report", "#report"], ["Scope", "#scope"]] },
  { title: "Account", links: [["Sign in", "/auth"], ["Sign up", "/auth?mode=signup"], ["Dashboard", "/dashboard"]] },
];

/* Section heading: Inter, light-medium weight, the second clause greyed. */
function Heading({ strong, soft, className }: { strong: string; soft?: string; className?: string }) {
  return (
    <h2 className={cn("text-[1.484375rem] leading-[1.06] font-medium tracking-[-0.045em] sm:text-[1.8125rem]", className)}>
      {strong}
      {soft && <span className="text-foreground/40"> {soft}</span>}
    </h2>
  );
}

export default function Home() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-background">
      <Header />
      <main>
        <Frame className="border-t-0" corners={false}>
          <Hero />
        </Frame>

        {/* Product band: the live call window on a grey field. */}
        <Frame inner="bg-muted/70 px-3 pt-12 sm:px-10 sm:pt-16">
          <ProductShot />
        </Frame>

        {/* Cited questions */}
        <Frame>
          <div className="grid md:grid-cols-2">
            <Reveal className="px-5 py-14 sm:px-10 sm:py-20">
              <Kicker label="Cited questions" detail="From your own repo" />
              <Heading className="mt-6" strong="Questions that come" soft="from your code" />
              <p className="mt-4 max-w-sm text-body text-muted-foreground">
                No generic trivia. Every question is built from a file, a README claim or a line on your LinkedIn, and
                says where it came from.
              </p>
              <Link href="/auth?mode=signup" className={cn(buttonVariants(), "mt-7")}>
                Explore
              </Link>
              <div className="mt-12 grid gap-8 sm:grid-cols-2">
                {[
                  { icon: Quote, t: "Claim checks", d: "Bold claims in your README get tested against the code.", href: "#features" },
                  { icon: Waypoints, t: "Follow-ups", d: "Vague answers get a second, sharper question.", href: "#how" },
                ].map((f) => (
                  <div key={f.t}>
                    <f.icon className="size-4 text-foreground/80" strokeWidth={1.75} />
                    <p className="mt-3 text-body-sm font-medium">{f.t}</p>
                    <p className="mt-1 text-body-sm text-muted-foreground">{f.d}</p>
                    <a href={f.href} className="mt-2 inline-flex items-center gap-0.5 text-body-sm text-live hover:underline">
                      Learn more <ChevronRight className="size-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </Reveal>
            <div className="grid-lines grid place-items-center border-t border-border bg-muted/50 px-4 py-12 md:border-t-0 md:border-l">
              <CitedList />
            </div>
          </div>
        </Frame>

        {/* Features */}
        <Frame id="features" inner="px-3 py-16 sm:px-6 sm:py-24">
          <Reveal className="max-w-2xl px-2 sm:px-4">
            <Kicker label="Features" detail="Each card runs live" />
            <Heading className="mt-6" strong="Everything a sharp" soft="interviewer notices" />
          </Reveal>
          <div className="mt-12">
            <Bento />
          </div>
          <ul className="mt-16 grid gap-10 px-2 sm:grid-cols-3 sm:px-4">
            {PERKS.map((p, i) => (
              <li key={p.title}>
                <Reveal delay={i * 0.06}>
                  <p.icon className="size-4 text-foreground/80" strokeWidth={1.75} />
                  <h3 className="mt-4 text-body-sm font-medium">{p.title}</h3>
                  <p className="mt-1.5 max-w-xs text-body-sm text-muted-foreground">{p.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Frame>

        {/* How it works */}
        <Frame id="how">
          <Reveal className="px-5 pt-16 text-center sm:pt-24">
            <Kicker label="How it works" detail="About ten minutes" />
            <Heading className="mx-auto mt-6" strong="Read. Ask." soft="Report." />
            <p className="mx-auto mt-4 max-w-md text-body text-muted-foreground">
              Your repos and profile go in. A plan, a five-minute call and a scored report come out.
            </p>
          </Reveal>
          <div className="mt-10">
            <Flow />
          </div>
          <ol className="grid gap-px border-t border-border bg-border md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="bg-background">
                <Reveal delay={i * 0.08} className="h-full p-6 sm:p-8">
                  <span className="text-caption text-live tabular-nums">{s.n}</span>
                  <h3 className="mt-5 text-body font-medium">{s.title}</h3>
                  <p className="mt-1.5 text-body-sm text-muted-foreground">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </Frame>

        {/* Report */}
        <Frame id="report">
          <div className="grid items-center md:grid-cols-2">
            <Reveal className="px-5 py-14 sm:px-10 sm:py-20">
              <Kicker label="The report" detail="With receipts" />
              <Heading className="mt-6" strong="Every score" soft="quotes what you said" />
              <dl className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                {REPORT_POINTS.map(([t, d]) => (
                  <div key={t}>
                    <dt className="text-body-sm font-medium">{t}</dt>
                    <dd className="mt-1 text-body-sm text-muted-foreground">{d}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
            <div className="grid-lines h-full border-t border-border bg-muted/50 md:border-t-0 md:border-l">
              <IsoReport />
            </div>
          </div>
        </Frame>

        {/* Scope */}
        <Frame id="scope">
          <div className="grid md:grid-cols-3">
            <Reveal className="px-5 py-12 sm:px-10">
              <Heading className="text-[1.28125rem] sm:text-[1.484375rem]" strong="Honest about" soft="what ships first" />
            </Reveal>
            {[
              { title: "In v1", items: IN_V1, on: true },
              { title: "Not yet", items: NOT_YET, on: false },
            ].map((col) => (
              <div key={col.title} className="border-t border-border px-5 py-12 sm:px-10 md:border-t-0 md:border-l">
                <p className="text-caption text-muted-foreground">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.items.map((it) => (
                    <li key={it} className="flex gap-2.5 text-body-sm">
                      <span
                        className={
                          col.on
                            ? "mt-[0.4rem] size-1.5 shrink-0 rounded-full bg-live"
                            : "mt-[0.4rem] size-1.5 shrink-0 rounded-full border border-foreground/30"
                        }
                      />
                      <span className={col.on ? "text-foreground" : "text-muted-foreground"}>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Frame>

        {/* Closing CTA */}
        <Frame>
          <div className="grid items-center gap-12 px-5 py-16 sm:px-10 sm:py-24 md:grid-cols-2">
            <Reveal>
              <Heading className="sm:text-[2.125rem]" strong="Start practising on your own code today." />
              <p className="mt-5 max-w-md text-body text-muted-foreground">
                Connect GitHub and your first interview is ready in under a minute. Five questions, five minutes, one
                honest report.
              </p>
              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link href="/auth?mode=signup" className={cn(buttonVariants({ size: "lg" }), "group")}>
                  Get started <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link href="/auth" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  Sign in
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <CtaCollage />
            </Reveal>
          </div>
        </Frame>

        <Frame>
          <footer className="grid gap-10 px-5 py-12 sm:grid-cols-[1fr_auto] sm:px-10">
            <div className="flex flex-col items-start gap-4">
              <Logo />
              <ModeToggle className="-ml-1.5" />
              <p className="text-caption text-muted-foreground">© 2026 CodeTalk. All rights reserved.</p>
            </div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-8">
              {FOOTER.map((col) => (
                <div key={col.title}>
                  <p className="text-body-sm font-medium">{col.title}</p>
                  <ul className="mt-3 space-y-2.5">
                    {col.links.map(([label, href]) => (
                      <li key={label}>
                        <Link href={href} className="text-body-sm text-muted-foreground transition-colors hover:text-foreground">
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </footer>
        </Frame>
      </main>
    </div>
  );
}
