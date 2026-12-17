-- Drop orphan tasks (left over when demo users were deleted with ON DELETE SET NULL).
DELETE FROM "Task" WHERE "projectId" IS NULL;

ALTER TABLE "Task" DROP CONSTRAINT "Task_projectId_fkey";

ALTER TABLE "Task" ADD CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;