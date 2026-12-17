-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Project" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "goal" TEXT,
    "description" TEXT,
    "status" TEXT NOT NULL DEFAULT 'idle',
    "isPrio" BOOLEAN NOT NULL DEFAULT false,
    "targetDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "nextTaskId" TEXT,
    CONSTRAINT "Project_nextTaskId_fkey" FOREIGN KEY ("nextTaskId") REFERENCES "Task" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Project" ("createdAt", "description", "goal", "id", "isPrio", "name", "status", "targetDate", "updatedAt") SELECT "createdAt", "description", "goal", "id", "isPrio", "name", "status", "targetDate", "updatedAt" FROM "Project";
DROP TABLE "Project";
ALTER TABLE "new_Project" RENAME TO "Project";
CREATE UNIQUE INDEX "Project_nextTaskId_key" ON "Project"("nextTaskId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
