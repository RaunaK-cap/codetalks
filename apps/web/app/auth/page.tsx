import type { Metadata } from "next";
import Image from "next/image";
import { AuthForm, type AuthMode } from "@/components/auth/auth-form";
import { AuthShowcase } from "@/components/auth/showcase";
import { ModeToggle } from "@/components/mode-toggle";

export const metadata: Metadata = {
  title: "Sign in · CodeTalk",
};

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const { mode, next } = await searchParams;
  const initial: AuthMode = mode === "signup" ? "signup" : "signin";

  return (
    <div className="relative grid min-h-dvh bg-background md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <ModeToggle className="absolute top-4 right-4 z-20 bg-background/70 backdrop-blur md:left-4 md:right-auto" />

      {/* Sky panel: a short banner on phones, the right half on larger screens. */}
      <div className="relative order-first h-36 overflow-hidden md:order-last md:h-auto">
        <Image src="/hero.webp" alt="" fill priority sizes="(min-width: 768px) 55vw, 100vw" className="object-cover object-[60%_90%]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,oklch(0.45_0.12_250/20%),transparent_50%)]" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-background md:hidden" />
        <div className="absolute inset-0 hidden items-center justify-center p-10 md:flex">
          <AuthShowcase />
        </div>
      </div>

      <div className="flex items-center justify-center px-6 pt-2 pb-12 sm:px-12 md:py-12">
        <AuthForm initial={initial} next={next} />
      </div>
    </div>
  );
}
