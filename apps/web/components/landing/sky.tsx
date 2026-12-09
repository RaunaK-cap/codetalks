import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Soft white clouds along the bottom edge. Pure CSS blobs, drifting slowly. */
function Clouds() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40">
      <div className="cloud-drift absolute -bottom-16 -left-[10%] h-40 w-[55%] rounded-full bg-white/90 blur-2xl dark:bg-white/25" />
      <div className="cloud-drift-slow absolute -bottom-20 left-[25%] h-36 w-[50%] rounded-full bg-white/80 blur-2xl dark:bg-white/20" />
      <div className="cloud-drift absolute -right-[10%] -bottom-16 h-44 w-[50%] rounded-full bg-white/90 blur-2xl dark:bg-white/25" />
      <div className="cloud-drift-slow absolute bottom-6 left-[8%] h-12 w-[22%] rounded-full bg-white/50 blur-xl dark:bg-white/10" />
      <div className="cloud-drift absolute right-[12%] bottom-10 h-10 w-[18%] rounded-full bg-white/50 blur-xl dark:bg-white/10" />
    </div>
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
