"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Logo />
          <ModeToggle />
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-20">
        <div
          aria-hidden
          className="grid-lines pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        />

        <div className="relative max-w-lg text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-caption text-muted-foreground">
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">
              Error
            </span>
            Something went wrong
          </p>

          <h1 className="mt-6 text-[1.90625rem] leading-[1.02] font-medium tracking-[-0.045em] sm:text-[2.34375rem]">
            We hit a snag <span className="text-foreground/40">on our side.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-body text-muted-foreground">
            Your interview and report are saved. Try the page again, or head back
            home.
          </p>

          {error.digest ? (
            <p className="mt-3 text-caption text-muted-foreground/70">
              Reference: {error.digest}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            <Button size="lg" onClick={reset}>
              <RotateCcw /> Try again
            </Button>
            <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Back home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
