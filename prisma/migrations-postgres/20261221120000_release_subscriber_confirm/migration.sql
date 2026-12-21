-- AlterTable
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmedAt" TIMESTAMP(3);
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmationTokenHash" TEXT;
ALTER TABLE "ReleaseSubscriber" ADD COLUMN "confirmationExpiresAt" TIMESTAMP(3);

-- Existing rows were subscribed before double opt-in
UPDATE "ReleaseSubscriber" SET "confirmedAt" = "consentedAt" WHERE "confirmedAt" IS NULL;