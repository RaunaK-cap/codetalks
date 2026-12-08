import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthForm, type AuthMode } from "@/components/auth/auth-form";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { Kicker } from "@/components/landing/frame";
import { IsoQuestions } from "@/components/landing/iso-questions";

export const metadata: Metadata = {
  title: "Sign in",
  alternates: { canonical: "/auth" },
};

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const { mode, next } = await searchParams;
  const initial: AuthMode = mode === "signup" ? "signup" : "signin";

  return (
    <div className="grid min-h-dvh bg-background lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col">
        <div className="flex h-14 items-center justify-between border-b border-border px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-1">
            <ModeToggle />
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-label text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" /> Home
            </Link>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-14 sm:px-12">
          <AuthForm initial={initial} next={next} />
        </div>

        <p className="border-t border-border px-5 py-4 text-caption text-muted-foreground sm:px-8">
          Public repos only. Your data only feeds your own interviews.
        </p>
      </div>

      {/* Product column */}
      <div className="relative hidden flex-col overflow-hidden border-l border-border bg-muted/70 lg:flex">
        <div aria-hidden className="grid-lines absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className="relative px-12 pt-20">
          <Kicker label="CodeTalk" detail="Voice mock interviews" />
          <h2 className="mt-6 max-w-md text-[1.703125rem] leading-[1.05] font-medium tracking-[-0.045em]">
            Every repo becomes <span className="text-foreground/40">an interview</span>
          </h2>
          <p className="mt-4 max-w-sm text-body text-muted-foreground">
            Five questions from your own code, a five-minute voice call, and a report that quotes you.
          </p>
        </div>
        <IsoQuestions className="relative mt-auto ml-6" />
      </div>
    </div>
  );
}
