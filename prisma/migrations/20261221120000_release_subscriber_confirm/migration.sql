-- AlterTable
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmedAt" DATETIME;
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmationTokenHash" TEXT;
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmationExpiresAt" DATETIME;

-- Existing rows were subscribed before double opt-in
UPDATE "ReleaseSubscriber" SET "confirmedAt" = "consentedAt" WHERE "confirmedAt" IS NULL;