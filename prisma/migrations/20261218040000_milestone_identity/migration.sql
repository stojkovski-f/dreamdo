-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN "identityStatementId" TEXT;

-- CreateIndex
CREATE INDEX "Milestone_identityStatementId_idx" ON "Milestone"("identityStatementId");