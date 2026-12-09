import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Soft white clouds along the bottom edge. Pure CSS blobs, drifting slowly. */
export function Clouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 dark:hidden">
      <div className="cloud-drift absolute -bottom-16 -left-[10%] h-40 w-[55%] rounded-full bg-white/90 blur-2xl" />
      <div className="cloud-drift-slow absolute -bottom-20 left-[25%] h-36 w-[50%] rounded-full bg-white/80 blur-2xl" />
      <div className="cloud-drift absolute -right-[10%] -bottom-16 h-44 w-[50%] rounded-full bg-white/90 blur-2xl" />
      <div className="cloud-drift-slow absolute bottom-6 left-[8%] h-12 w-[22%] rounded-full bg-white/50 blur-xl" />
      <div className="cloud-drift absolute right-[12%] bottom-10 h-10 w-[18%] rounded-full bg-white/50 blur-xl" />
    </div>
  );
}

/*
 * The sky behind a signed-in page's top section. Its parent is `relative`; it reaches up
 * behind the site header, out to both edges (the inset clips it), and 9rem past the section,
 * where it fades out behind the first cards.
 */
export function PageSky() {
  return (
    <div
      aria-hidden
      className="page-sky pointer-events-none absolute -inset-x-[100vw] -top-[calc(var(--header-height)+2rem)] -bottom-36 -z-10"
    />
  );
}

/* The blue sky panel used by the hero, the closing banner and the sign-in page. */
export function Sky({ children, className, clouds = true }: { children: ReactNode; className?: string; clouds?: boolean }) {
  return (
    <div className={cn("sky relative isolate overflow-hidden rounded-[20px] text-white", className)}>
      {clouds && <Clouds />}
      <div className="relative">{children}</div>
    </div>
  );
}
