-- AlterTable
ALTER TABLE "Milestone" ADD COLUMN "userFeelingId" TEXT;

CREATE INDEX "Milestone_userFeelingId_idx" ON "Milestone"("userFeelingId");

ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_userFeelingId_fkey" FOREIGN KEY ("userFeelingId") REFERENCES "user_feeling"("id") ON DELETE SET NULL ON UPDATE CASCADE;