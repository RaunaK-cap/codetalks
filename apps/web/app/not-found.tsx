import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found · CodeTalk",
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <Logo />
          <div className="flex items-center gap-1">
            <ModeToggle />
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-foreground/75",
              )}
            >
              <ArrowLeft /> Home
            </Link>
          </div>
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
              404
            </span>
            Page not found
          </p>

          <h1 className="mt-6 text-[2.25rem] leading-[1.02] font-medium tracking-[-0.045em] sm:text-[2.75rem]">
            This page isn&rsquo;t <span className="text-foreground/40">here.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-sm text-body text-muted-foreground">
            The link may be old, or the page may have moved. The interview is
            still one click away.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            <Link href="/" className={buttonVariants({ size: "lg" })}>
              Back home
            </Link>
            <Link
              href="/auth?mode=signup"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Start an interview <ArrowRight />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
