import type { ReactNode } from "react";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/* Small blue label with a short line either side: "— Features —". */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("inline-flex items-center gap-2 text-micro font-medium tracking-[0.08em] text-live uppercase", className)}>
      <span className="h-px w-4 bg-live/40" />
      {children}
      <span className="h-px w-4 bg-live/40" />
    </p>
  );
}

/* One landing section: centred eyebrow, title and line, then its content. */
export function Section({
  id,
  eyebrow,
  title,
  sub,
  children,
  className,
}: {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  sub?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-6 px-4 py-20 sm:px-6 sm:py-28", className)}>
      <Reveal className="mx-auto max-w-xl text-center">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-4 text-[1.375rem] leading-tight tracking-[-0.03em] sm:text-h2">{title}</h2>
        {sub && <p className="mx-auto mt-3 max-w-md text-body-sm text-muted-foreground">{sub}</p>}
      </Reveal>
      <div className="mx-auto mt-12 max-w-5xl">{children}</div>
    </section>
  );
}
