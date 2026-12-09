import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthForm, type AuthMode } from "@/components/auth/auth-form";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { CallPanel, ReadyChip, ReportPanel } from "@/components/landing/panels";
import { Sky } from "@/components/landing/sky";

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
    <div className="grid min-h-dvh bg-background lg:grid-cols-[1fr_1.1fr]">
      {/* Form column */}
      <div className="flex flex-col">
        <div className="flex h-14 items-center justify-between px-5 sm:px-8">
          <Logo />
          <div className="flex items-center gap-1">
            <ModeToggle />
            <Link
              href="/"
              className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-label text-muted-foreground transition-colors hover:bg-foreground/[0.04] hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" /> Home
            </Link>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 py-12 sm:px-12">
          <AuthForm initial={initial} next={next} />
        </div>

        <p className="px-5 py-5 text-center text-caption text-muted-foreground sm:px-8">
          Public repos only. Your data only feeds your own interviews.
        </p>
      </div>

      {/* Sky column */}
      <div className="hidden p-3 lg:block">
        <Sky className="flex h-full min-h-[40rem] flex-col">
          <div className="px-12 pt-20">
            <h2 className="max-w-sm text-h2 leading-[1.1] tracking-[-0.035em]">Every repo becomes an interview</h2>
            <p className="mt-3 max-w-xs text-body text-white/80">
              Five questions from your own code, a five-minute voice call, and a report that quotes you.
            </p>
          </div>
          <div className="mt-16 px-12 pb-40">
            <div className="relative mx-auto w-full max-w-[23rem]">
              <CallPanel className="float-y" />
              <ReportPanel className="float-y relative mt-3 ml-auto w-60 [animation-delay:-3s]" />
              <ReadyChip className="float-y absolute bottom-10 -left-6 [animation-delay:-1.5s]" />
            </div>
          </div>
        </Sky>
      </div>
    </div>
  );
}
