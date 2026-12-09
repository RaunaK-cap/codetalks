import { Check, Mic } from "lucide-react";
import { LogoMark } from "@/components/logo";

/* A loose collage of product fragments that fades out at the edges, for the closing CTA. */
export function CtaCollage() {
  return (
    <div
      aria-hidden
      className="relative grid h-[22rem] grid-cols-2 gap-3 overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent),linear-gradient(to_right,black_75%,transparent)] [mask-composite:intersect] select-none"
    >
      <div className="flex flex-col gap-3 pt-10">
        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <p className="text-caption text-muted-foreground">Overall score</p>
          <p className="mt-1 text-[1.484375rem] leading-none font-semibold tracking-[-0.04em]">
            3.4<span className="text-body text-muted-foreground">/5</span>
          </p>
          <div className="mt-3 flex h-10 items-end gap-1.5">
            {[4, 3, 2, 4, 3].map((v, i) => (
              <span key={i} className="flex-1 rounded-sm bg-live/80" style={{ height: `${v * 25}%`, opacity: 0.35 + v * 0.15 }} />
            ))}
          </div>
        </div>
        <div className="grid place-items-center rounded-xl border border-border bg-card py-8 shadow-soft">
          <LogoMark className="size-12 rounded-[14px]" />
          <p className="mt-4 text-caption text-muted-foreground">Listening…</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-soft">
          {[
            ["Why does the upload retry exactly three times?", false],
            ["Three covered a slow minute without hammering S3.", true],
            ["And if S3 is down for ten?", false],
          ].map(([t, me], i) => (
            <p
              key={i}
              className={
                me
                  ? "ml-6 rounded-lg rounded-br-sm bg-foreground px-2.5 py-1.5 text-caption text-background"
                  : "mr-6 rounded-lg rounded-bl-sm bg-muted px-2.5 py-1.5 text-caption"
              }
            >
              {t}
            </p>
          ))}
        </div>
        <div className="rounded-xl border border-border bg-card p-4 shadow-soft">
          <p className="text-caption text-muted-foreground">Next focus</p>
          <ul className="mt-2 space-y-1.5 text-caption">
            {["Name the tradeoff out loud", "Say what you decided yourself", "Quote a number"].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check className="size-3 text-live" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card p-3 shadow-soft">
          <span className="grid size-6 place-items-center rounded-full bg-live text-white">
            <Mic className="size-3" />
          </span>
          <span className="text-caption text-muted-foreground">Recording · 03:12</span>
        </div>
      </div>
    </div>
  );
}
