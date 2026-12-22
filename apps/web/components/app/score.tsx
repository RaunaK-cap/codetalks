import { FileUser } from "lucide-react";
import { GithubIcon } from "@/components/logo";
import { cn } from "@/lib/utils";

export function ScoreNumber({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("tabular-nums", className)}>
      {value.toFixed(1)}
      <span className="text-muted-foreground">/5</span>
    </span>
  );
}

/** GitHub for interviews about repos, a profile card for ones built from a resume or LinkedIn. */
export function SourceIcon({ kind, className }: { kind: "github" | "profile"; className?: string }) {
  const c = cn("size-3.5", className);
  return kind === "github" ? <GithubIcon className={c} /> : <FileUser className={c} />;
}
