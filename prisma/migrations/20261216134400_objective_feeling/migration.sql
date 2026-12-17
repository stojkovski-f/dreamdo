-- AlterTable
ALTER TABLE "Objective" ADD COLUMN "feelingId" TEXT REFERENCES "Feeling"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateIndex
CREATE INDEX "Objective_feelingId_idx" ON "Objective"("feelingId");