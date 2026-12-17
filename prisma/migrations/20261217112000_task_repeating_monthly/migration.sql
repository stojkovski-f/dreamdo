-- AlterTable
ALTER TABLE "Task" ADD COLUMN "repeatingMonthly" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Task" ADD COLUMN "repeatingMonthWeeks" TEXT NOT NULL DEFAULT '0000';