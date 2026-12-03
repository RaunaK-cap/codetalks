import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Page structure: each section is a full-width hairline with a centred column framed
 * by two rails. Small solid squares sit where the rails cross a rule.
 */
function Corner({ className }: { className?: string }) {
  return <span aria-hidden className={cn("absolute z-10 size-[7px] bg-foreground/80", className)} />;
}

export function Frame({
  children,
  id,
  className,
  inner,
  corners = true,
}: {
  children: ReactNode;
  id?: string;
  className?: string;
  inner?: string;
  corners?: boolean;
}) {
  return (
    <section id={id} className={cn("border-t border-border px-3 sm:px-5", className)}>
      <div className={cn("relative mx-auto max-w-6xl border-x border-border", inner)}>
        {corners && (
          <>
            <Corner className="-top-[4px] -left-[4px]" />
            <Corner className="-top-[4px] -right-[4px]" />
          </>
        )}
        {children}
      </div>
    </section>
  );
}

/* Small two-part pill above section headings: "Label · detail ›". */
export function Kicker({ label, detail, className }: { label: string; detail?: string; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card py-0.5 pr-2.5 pl-0.5 text-caption text-muted-foreground shadow-[0_1px_2px_oklch(0_0_0/4%)]",
        className,
      )}
    >
      <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">{label}</span>
      {detail}
    </p>
  );
}
