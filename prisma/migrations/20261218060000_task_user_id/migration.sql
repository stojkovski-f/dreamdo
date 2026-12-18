-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Task" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "count" INTEGER NOT NULL DEFAULT 1,
    "checked" INTEGER NOT NULL DEFAULT 0,
    "projectId" TEXT,
    "userId" TEXT NOT NULL,
    "scheduledAt" DATETIME,
    "repeating" TEXT NOT NULL DEFAULT '-------',
    "repeatingWeekStart" DATETIME,
    "repeatingMonthly" BOOLEAN NOT NULL DEFAULT false,
    "repeatingMonthWeeks" TEXT NOT NULL DEFAULT '0000',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Task_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Task_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Task" (
    "id",
    "name",
    "done",
    "count",
    "checked",
    "projectId",
    "userId",
    "scheduledAt",
    "repeating",
    "repeatingWeekStart",
    "repeatingMonthly",
    "repeatingMonthWeeks",
    "createdAt"
)
SELECT
    t."id",
    t."name",
    t."done",
    t."count",
    t."checked",
    t."projectId",
    p."userId",
    t."scheduledAt",
    t."repeating",
    t."repeatingWeekStart",
    t."repeatingMonthly",
    t."repeatingMonthWeeks",
    t."createdAt"
FROM "Task" AS t
INNER JOIN "Project" AS p ON t."projectId" = p."id";
DROP TABLE "Task";
ALTER TABLE "new_Task" RENAME TO "Task";
CREATE INDEX "Task_projectId_idx" ON "Task"("projectId");
CREATE INDEX "Task_userId_idx" ON "Task"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;