-- Interview type, difficulty, length and retest focus, plus the background job lock the worker uses.
ALTER TABLE "Interview" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "difficulty" TEXT NOT NULL DEFAULT 'mid',
ADD COLUMN     "focus" TEXT,
ADD COLUMN     "lockedUntil" TIMESTAMP(3),
ADD COLUMN     "minutes" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "retestOf" TEXT,
ADD COLUMN     "type" TEXT NOT NULL DEFAULT 'project';

-- A resume uploaded as a PDF.
ALTER TABLE "Candidate" ADD COLUMN     "resume" JSONB;

-- CreateIndex
CREATE INDEX "Interview_status_lockedUntil_idx" ON "Interview"("status", "lockedUntil");
