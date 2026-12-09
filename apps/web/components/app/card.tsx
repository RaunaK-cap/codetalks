import type { ReactNode } from "react";
import { Sky } from "@/components/landing/sky";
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
        <h2 className="text-body-sm font-medium">{title}</h2>
        {hint && <p className="mt-1 text-caption text-muted-foreground">{hint}</p>}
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
    <Sky clouds={false} className="px-6 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="max-w-2xl text-[1.375rem] leading-tight tracking-[-0.03em] sm:text-h2">
          {title}
          {description && <span className="mt-1 block text-body text-white/85 sm:mt-2">{description}</span>}
        </h1>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </Sky>
  );
}

export function MonoLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("eyebrow", className)}>
      {children}
    </p>
  );
}
