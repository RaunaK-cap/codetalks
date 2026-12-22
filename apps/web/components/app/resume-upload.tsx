"use client";

import { useRef, useState } from "react";
import { FileText, FileUp, Loader2, Trash2 } from "lucide-react";
import type { CandidateView, ResumeProfile } from "@repo/contracts";
import { UPLOADS_ENABLED } from "@repo/contracts/uploads";
import { Card, CardHead, MonoLabel } from "@/components/app/card";
import { Button } from "@/components/ui/button";
import { api, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/labels";
import { cn } from "@/lib/utils";

const MAX_BYTES = 5 * 1024 * 1024;

function ResumeSummary({ resume }: { resume: ResumeProfile }) {
  const words = resume.text.split(/\s+/).length;
  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3 rounded-xl border border-foreground/[0.07] p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-foreground/[0.08]">
          <FileText className="size-4" />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-body-sm font-medium">{resume.fileName}</span>
          <span className="block text-caption text-muted-foreground">
            {words} words · added {formatDate(resume.uploadedAt)}
          </span>
        </span>
      </div>
      <div>
        <MonoLabel>What we read</MonoLabel>
        <p className="mt-2 line-clamp-6 text-body-sm leading-relaxed whitespace-pre-line text-foreground/80">{resume.text}</p>
      </div>
    </div>
  );
}

export function ResumeUpload({
  candidate,
  onChange,
}: {
  candidate: CandidateView | undefined;
  onChange: (c: CandidateView) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replacing, setReplacing] = useState(false);

  const run = async (action: () => Promise<CandidateView>) => {
    setBusy(true);
    setError(null);
    try {
      onChange(await action());
      setReplacing(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const upload = (file: File | undefined) => {
    if (!file || !UPLOADS_ENABLED) return;
    if (file.type !== "application/pdf" || file.size > MAX_BYTES) {
      setError(`${file.name}: use a PDF under 5 MB.`);
      return;
    }
    void run(() => api.uploadResume(file));
  };

  const saved = candidate?.resume;
  const showUploader = !saved || replacing;

  return (
    <Card id="resume" className="mt-3 scroll-mt-16">
      <CardHead
        title="Resume"
        hint="Optional. Upload a PDF; we keep only its text."
        action={
          saved && !replacing ? (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled={busy || !UPLOADS_ENABLED} onClick={() => setReplacing(true)}>
                Replace
              </Button>
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => run(api.removeResume)}>
                {busy ? <Loader2 className="animate-spin" /> : <Trash2 />} Remove
              </Button>
            </div>
          ) : undefined
        }
      />
      <div className="p-5">
        {showUploader ? (
          <>
            <button
              type="button"
              disabled={busy || !UPLOADS_ENABLED}
              onClick={() => input.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                upload(e.dataTransfer.files[0]);
              }}
              className={cn(
                "flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-foreground/15 px-4 py-10 text-center",
                UPLOADS_ENABLED ? "disabled:cursor-wait" : "cursor-not-allowed opacity-50",
              )}
            >
              <span className="grid size-8 place-items-center rounded-full border border-foreground/10 bg-card">
                {busy ? <Loader2 className="size-3.5 animate-spin" /> : <FileUp className="size-3.5" />}
              </span>
              <span className="text-body-sm font-medium">{busy ? "Reading your resume…" : "Add your resume"}</span>
              <span className="text-caption text-muted-foreground">PDF, up to 5 MB</span>
            </button>
            <input
              ref={input}
              type="file"
              accept="application/pdf"
              className="sr-only"
              tabIndex={-1}
              disabled={!UPLOADS_ENABLED}
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            {replacing && (
              <Button variant="ghost" className="mt-3" onClick={() => setReplacing(false)} disabled={busy}>
                Cancel
              </Button>
            )}
          </>
        ) : (
          <ResumeSummary resume={saved!} />
        )}
        {(error || showUploader) && (
          <p className={cn("mt-2 text-caption", error ? "text-destructive" : "text-muted-foreground")}>
            {error ?? "The file is read once and not stored. Only its text is saved."}
          </p>
        )}
      </div>
    </Card>
  );
}
