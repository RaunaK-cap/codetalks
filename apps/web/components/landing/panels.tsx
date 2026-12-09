import { LogoMark } from "@/components/logo";
import { CallTimer, TypedQuestion, Waveform } from "@/components/landing/live";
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
        "group flex flex-col rounded-[18px] border border-black/[0.06] bg-card p-1.5 text-left text-foreground shadow-[0_1px_2px_oklch(0_0_0/5%),0_18px_40px_-20px_oklch(0.3_0.12_262/35%)] dark:border-white/10",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden rounded-[13px] bg-muted/60 p-3.5", mediaClassName)}>
        <div aria-hidden className="soft-fill absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="relative">{media}</div>
      </div>
      <div className="flex flex-1 flex-col px-2.5 pt-3 pb-2">
        {meta && <div className="flex items-center gap-1.5 text-micro text-muted-foreground">{meta}</div>}
        <h3 className="mt-0.5 text-body-sm font-medium">{title}</h3>
        {body && <p className="mt-1 text-caption text-muted-foreground">{body}</p>}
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
