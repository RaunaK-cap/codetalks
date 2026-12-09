import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { CallPanel, ReadyChip, RepoPanel, ReportPanel } from "@/components/landing/panels";
import { Reveal } from "@/components/landing/reveal";
import { Sky } from "@/components/landing/sky";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Why CodeTalk", href: "#why" },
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
        <Link href="/auth?mode=signup" className={buttonVariants({ variant: "outline", size: "sm" })}>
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
        <div className="px-5 pt-16 pb-10 text-center sm:pt-20">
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
              <Link href="/auth?mode=signup" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "group")}>
                Start free <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a href="#how" className={cn(buttonVariants({ variant: "ghost", size: "lg" }), onSky, "border-white/30 bg-white/15 text-white hover:bg-white/25")}>
                How it works
              </a>
            </div>
          </Reveal>

          {/* Floating product windows. The clouds cover their bottom edge. */}
          <Reveal delay={0.15} className="relative mx-auto mt-16 h-[300px] max-w-4xl sm:h-[330px]">
            <RepoPanel className="float-y absolute top-14 left-0 hidden w-56 md:block [animation-delay:-2s]" />
            <CallPanel className="float-y absolute top-0 left-1/2 w-[min(100%,22rem)] -translate-x-1/2" />
            <ReportPanel className="float-y absolute top-10 right-0 hidden w-60 md:block [animation-delay:-4s]" />
            <ReadyChip className="float-y absolute top-[16.5rem] left-[17%] hidden md:inline-flex [animation-delay:-1s]" />
          </Reveal>
        </div>
      </Sky>
    </div>
  );
}
