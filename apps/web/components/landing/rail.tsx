import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Page structure for the landing page: every section is a full-width hairline rule
 * with a centred column framed by two vertical rails. "+" marks sit where they cross.
 */

export function Cross({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute z-10 size-[11px] text-foreground/30", className)}>
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current" />
    </span>
  );
}

export function Rail({
  children,
  id,
  className,
  inner,
  cross = true,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
  inner?: string;
  cross?: boolean;
}) {
  return (
    <section id={id} className={cn("border-t border-border px-3 sm:px-5", className)}>
      <div className={cn("relative mx-auto max-w-6xl border-x border-border", inner)}>
        {cross && (
          <>
            <Cross className="-top-[6px] -left-[6px]" />
            <Cross className="-top-[6px] -right-[6px]" />
          </>
        )}
        {children}
      </div>
    </section>
  );
}

/* The small square with a 3x3 dot grid that leads primary CTAs. */
export function DotChip({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-5 grid-cols-3 place-items-center gap-[2px] rounded-[5px] bg-live p-[4px]",
        className,
      )}
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span key={i} className={cn("size-[2.5px] rounded-full bg-white", i % 2 ? "opacity-60" : "")} />
      ))}
    </span>
  );
}

/* Black + grey headline, as in the references. */
export function TwoTone({ strong, soft, className }: { strong: ReactNode; soft: ReactNode; className?: string }) {
  return (
    <h2 className={cn("text-[1.75rem] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[2.375rem]", className)}>
      {strong} <span className="text-muted-foreground">{soft}</span>
    </h2>
  );
}
