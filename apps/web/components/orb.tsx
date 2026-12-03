import { cn } from "@/lib/utils";

/*
 * The CodeTalk voice orb. Two blurred colour blobs orbit inside a glassy sphere,
 * with a soft bloom behind it. Pure CSS, so it costs nothing per frame in React.
 * "thinking" spins faster; "quiet" drops the bloom (for small sizes and dense UI).
 */
export function Orb({
  size = 160,
  state = "idle",
  quiet = false,
  className,
}: {
  size?: number;
  state?: "idle" | "thinking";
  quiet?: boolean;
  className?: string;
}) {
  const fast = state === "thinking";
  return (
    <div aria-hidden className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      {!quiet && <div className="glow absolute -inset-[45%] opacity-90" />}
      <div className="orb-breathe relative size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_50%_60%,oklch(0.5_0.17_258),oklch(0.26_0.11_262))] shadow-[inset_0_0_0_1px_oklch(1_0_0/10%),inset_0_-12px_30px_oklch(0_0_0/45%)]">
        <div className={cn("absolute inset-0", fast ? "orb-spin [animation-duration:2.2s]" : "orb-spin")}>
          <span className="absolute top-[8%] left-[12%] size-[62%] rounded-full bg-[oklch(0.62_0.2_256)] [filter:blur(calc(var(--s)*0.12))]" style={{ "--s": `${size}px` } as React.CSSProperties} />
        </div>
        <div className={cn("absolute inset-0", fast ? "orb-spin-rev [animation-duration:3s]" : "orb-spin-rev")}>
          <span className="absolute right-[6%] bottom-[10%] size-[58%] rounded-full bg-[oklch(0.84_0.1_215)] [filter:blur(calc(var(--s)*0.12))]" style={{ "--s": `${size}px` } as React.CSSProperties} />
        </div>
        <span className="absolute inset-[18%] rounded-full bg-[oklch(0.97_0.02_240/40%)] [filter:blur(calc(var(--s)*0.1))]" style={{ "--s": `${size}px` } as React.CSSProperties} />
        {/* Specular highlight and rim */}
        <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_24%,oklch(1_0_0/55%),transparent_32%)]" />
        <span className="absolute inset-0 rounded-full shadow-[inset_0_1px_1px_oklch(1_0_0/35%)]" />
      </div>
    </div>
  );
}

/* Static mini orb for the logo and avatars: no animation, no bloom. */
export function OrbMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-block size-5 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_30%_25%,oklch(1_0_0/70%),transparent_35%),radial-gradient(circle_at_70%_75%,oklch(0.84_0.1_215),transparent_60%),radial-gradient(circle_at_30%_40%,oklch(0.62_0.2_256),oklch(0.3_0.12_262)_80%)] shadow-[inset_0_0_0_1px_oklch(1_0_0/12%)]",
        className,
      )}
    />
  );
}
