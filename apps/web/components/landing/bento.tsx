import { Check, FileCode2, Gauge, IdCard, Lock, MessageSquare, Mic, Quote, Search, Waypoints, X } from "lucide-react";
import { GithubIcon, LogoMark } from "@/components/logo";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/* A bento tile: a picture on top, a short title and one line below. The soft blue wash shows on hover. */
function Tile({ title, body, children, className }: { title: string; body: string; children?: React.ReactNode; className?: string }) {
  return (
    <Reveal className={cn("group relative flex flex-col overflow-hidden rounded-[14px] border border-border bg-card", className)}>
      <div
        aria-hidden
        className="hover-wash pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      {children && <div className="relative flex flex-1 flex-col justify-center">{children}</div>}
      <div className="relative mt-auto p-4">
        <h3 className="text-body-sm font-medium">{title}</h3>
        <p className="mt-1 max-w-sm text-caption text-muted-foreground">{body}</p>
      </div>
    </Reveal>
  );
}

/* A small rounded icon square. `on` makes it the blue one. */
function Node({ children, on, className }: { children: React.ReactNode; on?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-9 place-items-center rounded-[10px] border shadow-[0_6px_16px_-8px_oklch(0.3_0.1_262/35%)]",
        on ? "border-live/40 bg-live text-white" : "border-border bg-card text-foreground/70",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* Your files and profile feeding the interviewer. */
function Sources() {
  return (
    <div className="relative h-44">
      <svg aria-hidden className="absolute inset-0 size-full text-foreground/15" viewBox="0 0 100 100" preserveAspectRatio="none">
        {[
          [50, 24],
          [20, 72],
          [80, 72],
        ].map(([x, y]) => (
          <line key={x} x1="50" y1="64" x2={x} y2={y} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" className="dash-flow" />
        ))}
      </svg>
      <Node on className="absolute top-[24%] left-1/2 size-11 -translate-x-1/2 -translate-y-1/2">
        <GithubIcon className="size-5" />
      </Node>
      <Node className="absolute top-[72%] left-[20%] -translate-x-1/2 -translate-y-1/2">
        <FileCode2 className="size-4" strokeWidth={1.75} />
      </Node>
      <Node className="absolute top-[72%] left-[80%] -translate-x-1/2 -translate-y-1/2">
        <IdCard className="size-4" strokeWidth={1.75} />
      </Node>
      <Node className="absolute top-[64%] left-1/2 size-11 -translate-x-1/2 -translate-y-1/2">
        <LogoMark className="size-5" />
      </Node>
    </div>
  );
}

/* Follow-up questions arranged on an arc around one call. */
function Arc() {
  const around: [React.ElementType, string][] = [
    [Mic, "left-[8%] top-[62%]"],
    [MessageSquare, "left-[24%] top-[22%]"],
    [Quote, "left-[76%] top-[22%]"],
    [Gauge, "left-[92%] top-[62%]"],
  ];
  return (
    <div className="relative mx-auto h-44 w-full max-w-[17rem]">
      <div aria-hidden className="absolute inset-x-[8%] top-[22%] bottom-0 rounded-t-full border border-b-0 border-border" />
      <div aria-hidden className="glow-soft absolute bottom-0 left-1/2 h-24 w-40 -translate-x-1/2 rounded-full bg-live/20 blur-2xl" />
      {around.map(([Icon, at]) => (
        <Node key={at} className={cn("absolute size-8 -translate-x-1/2 -translate-y-1/2", at)}>
          <Icon className="size-3.5" strokeWidth={1.75} />
        </Node>
      ))}
      <Node on className="absolute top-[72%] left-1/2 size-11 -translate-x-1/2 -translate-y-1/2">
        <Waypoints className="size-5" strokeWidth={1.75} />
      </Node>
    </div>
  );
}

const SKILLS = ["Depth", "Correctness", "Ownership", "Communication", "Tradeoffs", "Verdict", "Your quotes", "Next focus"];

/* A big number on the left and slowly drifting pills on the right. */
function Pills() {
  const rows = [SKILLS, [...SKILLS.slice(3), ...SKILLS.slice(0, 3)], [...SKILLS.slice(5), ...SKILLS.slice(0, 5)]];
  return (
    <div className="relative grid grid-cols-[6.5rem_1fr] items-center gap-2 pt-5 pl-4">
      <div>
        <p className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em]">5</p>
        <p className="mt-1 text-body-sm text-muted-foreground">Scores</p>
      </div>
      <div className="grid gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_20%,black_80%,transparent)]">
        {rows.map((row, i) => (
          <div key={i} className={cn("marquee flex w-max gap-1.5", i === 1 && "[animation-direction:reverse]")}>
            {[...row, ...row].map((s, j) => (
              <span key={j} className="rounded-[6px] border border-border bg-card px-2 py-0.5 text-micro whitespace-nowrap text-muted-foreground">
                {s}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* What gets read, and what never does. */
function Checklist() {
  const rows: [string, string, boolean][] = [
    ["Public repos", "Read", true],
    ["LinkedIn screenshots", "Optional", true],
    ["Private repos", "Never", false],
  ];
  return (
    <div className="relative grid grid-cols-[6.5rem_1fr] items-center gap-2 pt-5 pl-4">
      <div>
        <p className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em]">0</p>
        <p className="mt-1 text-body-sm text-muted-foreground">Private repos</p>
      </div>
      <ul className="divide-y divide-border rounded-l-[10px] border border-r-0 border-border bg-card text-caption">
        {rows.map(([label, value, ok]) => (
          <li key={label} className="flex items-center justify-between gap-2 px-3 py-2">
            <span>{label}</span>
            <span className={cn("inline-flex items-center gap-1.5", ok ? "text-live" : "text-muted-foreground")}>
              {value}
              <span className={cn("grid size-4 place-items-center rounded-[4px]", ok ? "bg-live text-white" : "bg-foreground/10")}>
                {ok ? <Check className="size-2.5" strokeWidth={3} /> : <X className="size-2.5" strokeWidth={3} />}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const REPORT: { q: string; skill: string; icon: React.ElementType; score: string; low?: boolean }[] = [
  { q: "Retry limit in the job queue", skill: "Tradeoffs", icon: Waypoints, score: "2.8", low: true },
  { q: "Cache hit rate claim", skill: "Correctness", icon: Check, score: "3.8" },
  { q: "Why polling over websockets", skill: "Depth", icon: Gauge, score: "4.2" },
];

/* A report table with each answer as a lifted row, offset like a stack. */
function ReportTable() {
  return (
    <div className="relative overflow-hidden pt-6 pl-8 sm:pl-24">
      <div className="rounded-tl-[12px] border-t border-l border-border bg-card/70">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-caption text-muted-foreground">
          <Search className="size-3.5" /> Search answers
        </div>
        <div className="grid grid-cols-[1.25rem_1fr_7rem_3rem] gap-3 border-b border-border px-3 py-2 text-micro tracking-[0.06em] text-muted-foreground uppercase">
          <span />
          <span>Question</span>
          <span>Skill</span>
          <span>Score</span>
        </div>
        <div className="h-40" />
      </div>
      <div className="absolute inset-x-0 top-[6.75rem] grid gap-2.5">
        {REPORT.map((r, i) => (
          <div
            key={r.q}
            style={{ marginLeft: `${(2 - i) * 1.25 + 1}rem` }}
            className="grid grid-cols-[1.25rem_1fr_7rem_3rem] items-center gap-3 rounded-l-[10px] border border-r-0 border-border bg-card px-3 py-2.5 text-caption shadow-[0_10px_24px_-14px_oklch(0.3_0.1_262/35%)] transition-transform duration-500 ease-out group-hover:-translate-x-2"
          >
            <span className="size-3.5 rounded-[4px] border border-foreground/25" />
            <span className="truncate">{r.q}</span>
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <r.icon className="size-3.5 text-live" strokeWidth={1.75} />
              {r.skill}
            </span>
            <span
              className={cn(
                "w-fit rounded-[5px] border px-1.5 font-mono text-micro tabular-nums",
                r.low ? "border-amber-500/30 text-amber-600 dark:text-amber-400" : "border-border",
              )}
            >
              {r.score}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Small icon in the corner of the short tiles. */
function Corner({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <div className="p-4 pb-0">
      <Icon className="size-4 text-foreground/70" strokeWidth={1.75} />
    </div>
  );
}

export function Bento() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      <Tile className="md:min-h-72" title="Questions from your own work" body="Built from your repos, READMEs and LinkedIn, and each one names its source.">
        <Sources />
      </Tile>
      <div className="grid gap-3">
        <Tile title="Five minutes, voice only" body="Short enough to do before a real call.">
          <Corner icon={Mic} />
        </Tile>
        <Tile title="Public repos only" body="Read through the official GitHub API. Nothing kept.">
          <Corner icon={Lock} />
        </Tile>
      </div>
      <Tile title="Follow-ups that dig in" body="A vague answer gets a second, sharper question.">
        <Arc />
      </Tile>
      <Tile className="md:col-start-1 md:row-start-2 md:min-h-44" title="Scored on what matters" body="Five skills, a verdict, and your own words.">
        <Pills />
      </Tile>
      <Tile className="md:col-span-2 md:col-start-2 md:row-span-2 md:row-start-2" title="A report with receipts" body="Every score points to the answer and the file it came from.">
        <ReportTable />
      </Tile>
      <Tile className="md:col-start-1 md:row-start-3 md:min-h-44" title="Your code stays yours" body="Only public data, only for your own interviews.">
        <Checklist />
      </Tile>
    </div>
  );
}
