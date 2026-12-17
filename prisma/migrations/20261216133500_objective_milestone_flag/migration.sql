-- AlterTable
ALTER TABLE "Objective" ADD COLUMN "createMilestoneWhenReached" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Objective" ADD COLUMN "milestoneCreated" BOOLEAN NOT NULL DEFAULT false;