-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN "feelingId" TEXT;

-- CreateIndex
CREATE INDEX "Milestone_feelingId_idx" ON "Milestone"("feelingId");