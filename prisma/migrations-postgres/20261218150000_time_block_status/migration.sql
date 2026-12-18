-- CreateEnum
CREATE TYPE "TimeBlockStatus" AS ENUM ('scheduled', 'attended', 'missed');

-- AlterTable
ALTER TABLE "time_block" ADD COLUMN "status" "TimeBlockStatus" NOT NULL DEFAULT 'scheduled';