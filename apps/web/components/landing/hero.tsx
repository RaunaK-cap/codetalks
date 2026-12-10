import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/landing/reveal";
import { Sky } from "@/components/landing/sky";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
];

/* White text buttons on the sky. */
const onSky = "text-white/85 hover:bg-white/10 hover:text-white";

function Nav() {
  return (
    <header className="relative flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2" aria-label="CodeTalk home">
        <LogoMark className="text-white" />
        <span className="text-title font-semibold">CodeTalk</span>
      </Link>
      <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
        <ul className="flex items-center gap-0.5">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className={cn("rounded-md px-3 py-1.5 text-label transition-colors", onSky)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-1">
        <ModeToggle className={onSky} />
        <Link href="/auth" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex", onSky)}>
          Sign in
        </Link>
        <Link href="/auth" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Get started
        </Link>
      </div>
    </header>
  );
}

export function Hero() {
  return (
    <div className="px-2 pt-2 sm:px-3 sm:pt-3">
      <Sky>
        <Nav />
        <div className="px-5 pt-16 text-center sm:pt-24">
          <Reveal>
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-caption text-white/90 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-white" />
              Voice mock interviews from your GitHub
            </p>
            <h1 className="mx-auto mt-6 max-w-2xl text-[1.875rem] leading-[1.08] tracking-[-0.04em] sm:text-display">
              Practise the interview on the code you wrote
            </h1>
            <p className="mx-auto mt-4 max-w-md text-body text-white/80">
              Five questions built from your own repos, a five-minute voice call, and a report that quotes what you
              said.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              <Link href="/auth" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "group")}>
                Start free <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a href="#how" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), onSky, "border-white/30 bg-white/15 text-white hover:bg-white/25")}>
                How it works
              </a>
            </div>
          </Reveal>

          {/* The live interview page, light or dark to match, inside a dotted outline with a small gap. Its lower part fades into the page. */}
          <Reveal delay={0.15} className="mx-auto mt-14 max-w-5xl sm:mt-16">
            <div className="rounded-[22px] border border-dotted border-white/60 p-2 sm:p-2.5 dark:border-white/25">
              <Image
                src="/landing/interview-light.webp"
                alt="A CodeTalk interview call: the interviewer and you, with the live transcript beside you"
                width={2512}
                height={1472}
                sizes="(min-width: 1100px) 64rem, 100vw"
                priority
                className="rounded-[14px] shadow-[0_30px_60px_-30px_oklch(0.25_0.12_262/55%)] dark:hidden"
              />
              <Image
                src="/landing/interview-dark.webp"
                alt="A CodeTalk interview call: the interviewer and you, with the live transcript beside you"
                width={2512}
                height={1472}
                sizes="(min-width: 1100px) 64rem, 100vw"
                className="hidden rounded-[14px] dark:block"
              />
            </div>
          </Reveal>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-background sm:h-56" />
      </Sky>
    </div>
  );
}
