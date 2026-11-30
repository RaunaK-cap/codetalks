import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/* Hairline white panel, the one surface used across the app. */
export function Card({ className, children, id }: { className?: string; children: ReactNode; id?: string }) {
  return (
    <section
      id={id}
      className={cn(
        "rounded-[14px] border border-border bg-card",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHead({
  title,
  hint,
  action,
  className,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-start justify-between gap-4 px-5 pt-4", className)}>
      <div>
        <h2 className="text-[0.8125rem] font-medium tracking-[-0.01em]">{title}</h2>
        {hint && <p className="mt-0.5 text-[0.75rem] text-muted-foreground">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.375rem] leading-tight font-medium tracking-[-0.035em] sm:text-[1.625rem]">
          {title}
          {description && !/[.!?]$/.test(title) && "."}
          {description && <span className="block text-muted-foreground sm:inline"> {description}</span>}
        </h1>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function MonoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("font-mono text-[0.625rem] tracking-[0.06em] text-muted-foreground uppercase", className)}>
      {children}
    </p>
  );
}
