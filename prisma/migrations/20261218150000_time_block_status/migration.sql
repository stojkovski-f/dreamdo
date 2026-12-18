-- CreateEnum
-- SQLite: Prisma stores enums as TEXT
-- AlterTable
ALTER TABLE "time_block" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'scheduled';