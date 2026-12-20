import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthForm, type AuthMode } from "@/components/auth/auth-form";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import styles from "./auth.module.css";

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
    <div className={styles.page}>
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

      <aside className={styles.art}>
        <div>
          <h2>Every repo becomes an interview</h2>
          <p>Talk through the code you wrote and get feedback on your answers.</p>
        </div>
      </aside>
    </div>
  );
}
