import { cn } from "@/lib/utils";

/* Voice bars that bounce while someone speaks. */
export function Waveform({ bars = 28, className }: { bars?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex h-8 items-center gap-[3px]", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="eq-bar h-full w-[3px] rounded-full bg-current"
          style={{ animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${900 + ((i * 211) % 600)}ms` }}
        />
      ))}
    </div>
  );
}
