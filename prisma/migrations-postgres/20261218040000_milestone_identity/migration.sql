-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN "identityStatementId" TEXT;

-- CreateIndex
CREATE INDEX "Milestone_identityStatementId_idx" ON "Milestone"("identityStatementId");

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_identityStatementId_fkey" FOREIGN KEY ("identityStatementId") REFERENCES "identity_statement"("id") ON DELETE SET NULL ON UPDATE CASCADE;