import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { ArrowRight, ArrowUpRight, Blocks, MessagesSquare, FileCode2, FileText, IdCard, Play } from "lucide-react";
import { GithubIcon, LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { LiveDemo } from "@/components/landing/live-demo";
import { SampleQuestion } from "./sample-question";
import s from "./landing.module.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const FOOTER: { title: string; links: [string, string][] }[] = [
  { title: "Product", links: [["Features", "#features"], ["How it works", "#how"]] },
  { title: "Account", links: [["Sign in", "/auth"], ["Create account", "/auth?mode=signup"], ["Dashboard", "/dashboard"]] },
];

function Brand() {
  return <Link href="/" className={s.brand}><LogoMark className="size-8 text-current" />CodeTalk</Link>;
}

function Hero() {
  return (
    <div className={s.hero}>
      <header className={s.header}>
        <Brand />
        <nav aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#demo">Live demo</a>
        </nav>
        <div className={s.actions}>
          <Link href="/auth">Sign in</Link>
          <Link className={s.primary} href="/auth?mode=signup">Get started</Link>
        </div>
      </header>
      <div className={s.intro}>
        <a href="#demo" className={s.badge}>
          <span><Play size={10} fill="currentColor" /></span> Watch a sample interview
        </a>
        <h1>A mock interview built<br />around your code.</h1>
        <p>Practice by voice with questions from your GitHub projects and feedback on your answers.</p>
        <SampleQuestion />
      </div>
    </div>
  );
}

function Features() {
  return (
    <section id="features" className={s.features}>
      <h2>From your first answer<br />to a better one.</h2>
      <div className={s.cards}>
        <article className={s.peach}>
          <div className={s.art}>
            <div className={s.code}>
              <span><FileCode2 size={14} /> api/queue.ts</span>
              <pre><b>await</b> queue.add(<em>&quot;sendEmail&quot;</em>, {'{\n'}  retries: <i>3</i>,{'\n'}  backoff: <em>&quot;exponential&quot;</em>{'\n}'})</pre>
            </div>
          </div>
          <h3>Questions from your repo</h3>
          <p>Explain a decision you made in a real project. Say you chose three retries. The interviewer might ask why you stopped there.</p>
          <a className={s.secondary} href="#demo">See the call <ArrowRight size={14} /></a>
        </article>
        <article className={s.lilac}>
          <div className={s.art}>
            <div className={s.report}>
              <span>Trade-offs <strong>3 / 5</strong></span>
              <div className={s.meter}><i /><i /><i /><i /><i /></div>
              <q>Three retries worked well for us.</q>
              <p>What did the extra wait cost your users?</p>
            </div>
          </div>
          <h3>Feedback in your words</h3>
          <p>Review quotes from your call alongside scores for depth, correctness, ownership, communication and trade-offs.</p>
          <Link className={s.primary} href="/auth?mode=signup">Start free <ArrowRight size={14} /></Link>
        </article>
      </div>
      <div className={s.sources}>
        <div className={s.documents} aria-hidden>
          <span><GithubIcon className="size-8" />job-queue</span>
          <span><FileText size={33} />Résumé.pdf</span>
          <span><IdCard size={34} />LinkedIn</span>
        </div>
        <div>
          <h2>Bring the story<br />behind the code.</h2>
          <p>Add a résumé or LinkedIn screenshots to give the interviewer context about your role, the team and what you shipped.</p>
          <Link href="/sources">Connect your sources <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className={`${GeistSans.className} ${s.page}`}>
      <Hero />
      <main className={s.content}>
        <section className={s.formats} aria-label="Interview formats">
          <p>What would you like to practice?</p>
          <ul>
            <li><FileCode2 />Project deep dive</li>
            <li><Blocks />System design</li>
            <li><MessagesSquare />Behavioral questions</li>
          </ul>
        </section>
        <Features />
        <section id="how" className={s.how}>
          <h2>How it works</h2>
          <ol>
            <li><h3>Pick a project</h3><p>Connect GitHub and choose a public repo. Set your target role and interview type.</p></li>
            <li><h3>Talk it through</h3><p>Spend three or five minutes answering questions out loud. The interviewer follows up as you go.</p></li>
            <li><h3>Review your call</h3><p>Read the transcript, check your scores and try another round focused on your weakest area.</p></li>
          </ol>
        </section>
        <section id="demo" className={s.demo}>
          <h2>See a mock interview in action.</h2>
          <p>Follow a backend engineer through a sample exchange about a job queue.</p>
          <LiveDemo />
        </section>
      </main>
      <section className={s.closing}>
        <h2>Ready for your first question?</h2>
        <Link className={s.primary} href="/auth?mode=signup">Start a free interview <ArrowRight size={15} /></Link>
      </section>
      <footer className="mx-auto max-w-[1140px] px-5 pt-12">
        <div className="grid gap-10 sm:grid-cols-[1fr_auto]">
          <div className="max-w-xs">
            <Brand />
            <p className="mt-3 text-caption text-muted-foreground">Voice mock interviews built from your own GitHub projects.</p>
            <ModeToggle className="mt-4 -ml-1.5" />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-8">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <p className="text-body-sm font-medium">{col.title}</p>
                <ul className="mt-3 space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="text-[13px] text-muted-foreground">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <p aria-hidden className="mt-12 bg-gradient-to-b from-foreground/[0.09] to-transparent bg-clip-text text-center text-[clamp(4rem,17vw,11rem)] leading-[0.8] font-medium tracking-[-0.065em] text-transparent select-none">
          CodeTalk
        </p>
        <div className="flex flex-wrap justify-between gap-2 border-t border-border py-5 text-caption text-muted-foreground">
          <span>© 2026 CodeTalk. All rights reserved.</span>
          <span>Public repos only. Your data only feeds your own interviews.</span>
        </div>
      </footer>
    </div>
  );
}
