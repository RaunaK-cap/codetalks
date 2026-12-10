import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { LiveDemo } from "@/components/landing/live-demo";
import { Reveal } from "@/components/landing/reveal";
import { Sky } from "@/components/landing/sky";
import { Particles } from "@/components/ui/particles";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
];

/* White text buttons on the sky. */
const onSky = "text-white/85 hover:bg-white/10 hover:text-white";

/* The header's links: black on the light sky, white on the dark one. */
const ink = "text-foreground/85 hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10";

function Nav() {
  return (
    <header className="relative flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-2 text-foreground" aria-label="CodeTalk home">
        <LogoMark />
        <span className="text-title font-semibold">CodeTalk</span>
      </Link>
      <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
        <ul className="flex items-center gap-0.5">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className={cn("rounded-md px-3 py-1.5 text-label transition-colors", ink)}>
                {n.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex items-center gap-1">
        <ModeToggle className={ink} />
        <Link href="/auth" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden sm:inline-flex", ink)}>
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
        {/* White specks rising slowly behind the text. Off for reduced motion. */}
        <Particles
          aria-hidden
          quantity={110}
          size={0.9}
          ease={60}
          vx={0.06}
          vy={-0.22}
          color="#ffffff"
          className="absolute inset-0 -z-10 motion-reduce:hidden dark:opacity-80"
        />
        <Nav />
        <div className="px-5 pt-16 text-center sm:pt-24">
          <Reveal>
            <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-caption text-white/90 backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-white" />
              Voice mock interviews from your GitHub
            </p>
            <h1 className="mx-auto mt-6 max-w-2xl text-[1.875rem] leading-[1.08] tracking-[-0.04em] sm:text-display">
              Practise the <span className="text-foreground">interview</span> on the code you wrote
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

          {/* The live interview page, playing a short call on a loop. Its lower part fades into the page. */}
          <Reveal delay={0.15} className="mx-auto mt-14 max-w-5xl sm:mt-16">
            <LiveDemo />
          </Reveal>
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-background sm:h-32" />
      </Sky>
    </div>
  );
}
