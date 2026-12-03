"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Report", href: "#report" },
  { label: "Scope", href: "#scope" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
      <header
        className={cn(
          "sticky top-0 z-50 border-b border-border transition-[background-color,backdrop-filter] duration-300",
          scrolled ? "bg-background/80 backdrop-blur-xl" : "bg-background",
        )}
      >
        <div className="relative mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          <Logo />
          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
            <ul className="flex items-center gap-0.5">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="rounded-md px-3 py-1.5 text-label text-foreground/65 transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-1">
            <ModeToggle />
            <Link href="/auth" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden text-foreground/75 sm:inline-flex")}>
              Sign in
            </Link>
            <Link href="/auth?mode=signup" className={buttonVariants({ size: "sm" })}>
              Start free
            </Link>
          </div>
        </div>
      </header>
  );
}
