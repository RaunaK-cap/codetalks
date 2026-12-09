import { Check } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { CallTimer, RepoScan, ScoreBars, TypedQuestion, Waveform } from "@/components/landing/live";
import { cn } from "@/lib/utils";

/* A small app window floating on the sky. */
export function Panel({ title, meta, children, className }: { title: string; meta?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[12px] border border-black/5 bg-card p-3.5 text-left text-foreground shadow-[0_1px_2px_oklch(0_0_0/6%),0_18px_40px_-16px_oklch(0.3_0.12_262/45%)] dark:border-white/10",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-caption font-medium">{title}</p>
        {meta && <span className="text-micro text-muted-foreground">{meta}</span>}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

export function CallPanel({ className }: { className?: string }) {
  return (
    <Panel
      className={className}
      title="Live call"
      meta={
        <span className="inline-flex items-center gap-1.5">
          <span className="relative flex size-1.5">
            <span className="live-ping absolute inset-0 rounded-full bg-red-500" />
            <span className="relative size-1.5 rounded-full bg-red-500" />
          </span>
          <CallTimer />
        </span>
      }
    >
      <div className="flex items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-full bg-live/10 text-live">
          <LogoMark className="size-4 text-live" />
        </span>
        <Waveform bars={22} className="h-6 flex-1 text-live" />
      </div>
      <TypedQuestion className="mt-3" />
      <p className="mt-3 border-t border-border pt-2.5 text-micro text-muted-foreground">Question 3 of 5</p>
    </Panel>
  );
}

export function RepoPanel({ className }: { className?: string }) {
  return (
    <Panel className={className} title="Reading your repos" meta="codetalks">
      <RepoScan />
    </Panel>
  );
}

export function ReportPanel({ className }: { className?: string }) {
  return (
    <Panel className={className} title="Report" meta="Screen: pass">
      <p className="text-h3 font-semibold tabular-nums">
        3.9<span className="text-caption font-normal text-muted-foreground">/5</span>
      </p>
      <ScoreBars className="mt-2.5" />
    </Panel>
  );
}

export function ReadyChip({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-black/5 bg-card py-1.5 pr-3 pl-1.5 text-caption font-medium text-foreground shadow-[0_12px_30px_-12px_oklch(0.3_0.12_262/45%)] dark:border-white/10",
        className,
      )}
    >
      <span className="grid size-5 place-items-center rounded-full bg-live text-white">
        <Check className="size-3" />
      </span>
      Report ready
    </div>
  );
}
