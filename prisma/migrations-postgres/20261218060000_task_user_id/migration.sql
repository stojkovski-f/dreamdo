-- Backfill userId from owning project; drop tasks with no resolvable owner.
DELETE FROM "Task" AS t
WHERE t."projectId" IS NULL
   OR NOT EXISTS (
     SELECT 1 FROM "Project" AS p
     WHERE p."id" = t."projectId"
   );

ALTER TABLE "Task" ADD COLUMN "userId" TEXT;

UPDATE "Task" AS t
SET "userId" = p."userId"
FROM "Project" AS p
WHERE t."projectId" = p."id";

ALTER TABLE "Task" ALTER COLUMN "userId" SET NOT NULL;

CREATE INDEX "Task_userId_idx" ON "Task"("userId");

ALTER TABLE "Task" ADD CONSTRAINT "Task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;