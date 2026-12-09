import { Check } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { CallTimer, RepoScan, ScoreBars, TypedQuestion, Waveform } from "@/components/landing/live";
import { cn } from "@/lib/utils";

/*
 * The landing card: a white frame, a soft-gradient window on top that holds the live bit,
 * then a short meta line, the title, and an optional footer row.
 */
export function FrameCard({
  media,
  meta,
  title,
  body,
  footer,
  mediaClassName,
  className,
}: {
  media: React.ReactNode;
  meta?: React.ReactNode;
  title: string;
  body?: string;
  footer?: React.ReactNode;
  mediaClassName?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-[18px] border border-black/[0.06] bg-card p-1.5 text-left text-foreground shadow-[0_1px_2px_oklch(0_0_0/5%),0_18px_40px_-20px_oklch(0.3_0.12_262/35%)] dark:border-white/10",
        className,
      )}
    >
      <div className={cn("soft-fill relative overflow-hidden rounded-[13px] p-3.5", mediaClassName)}>{media}</div>
      <div className="flex flex-1 flex-col px-2.5 pt-3 pb-2">
        {meta && <div className="flex items-center gap-1.5 text-micro text-muted-foreground">{meta}</div>}
        <h3 className="mt-0.5 text-title font-medium">{title}</h3>
        {body && <p className="mt-1 text-body-sm text-muted-foreground">{body}</p>}
        {footer && (
          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5 text-micro text-muted-foreground">
              {footer}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Dot() {
  return <span className="size-0.5 rounded-full bg-current" />;
}

export function CallPanel({ className }: { className?: string }) {
  return (
    <FrameCard
      className={className}
      media={
        <>
          <div className="flex items-center gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-card shadow-sm">
              <LogoMark className="size-4 text-live" />
            </span>
            <Waveform bars={22} className="h-6 flex-1 text-live" />
          </div>
          <TypedQuestion className="mt-3" />
        </>
      }
      meta={
        <>
          <span className="relative flex size-1.5">
            <span className="live-ping absolute inset-0 rounded-full bg-red-500" />
            <span className="relative size-1.5 rounded-full bg-red-500" />
          </span>
          Live
          <Dot />
          <CallTimer />
        </>
      }
      title="Mock interview call"
      footer={
        <>
          <span>Question 3 of 5</span>
          <span className="font-mono">codetalks</span>
        </>
      }
    />
  );
}

export function RepoPanel({ className }: { className?: string }) {
  return (
    <FrameCard
      className={className}
      media={<RepoScan />}
      meta={
        <>
          Step 1 <Dot /> Reading
        </>
      }
      title="Reading your repos"
      footer={
        <>
          <span className="font-mono">codetalks</span>
          <span>4 files</span>
        </>
      }
    />
  );
}

export function ReportPanel({ className }: { className?: string }) {
  return (
    <FrameCard
      className={className}
      media={
        <>
          <p className="text-h3 font-semibold tabular-nums">
            3.9<span className="text-caption font-normal text-muted-foreground">/5</span>
          </p>
          <ScoreBars className="mt-2.5" />
        </>
      }
      meta={
        <>
          Just now <Dot /> Screen: pass
        </>
      }
      title="Your report"
    />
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
