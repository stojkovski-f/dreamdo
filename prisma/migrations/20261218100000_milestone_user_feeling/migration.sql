-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Milestone" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "isAchievement" BOOLEAN NOT NULL DEFAULT false,
    "projectId" TEXT NOT NULL,
    "feelingId" TEXT,
    "userFeelingId" TEXT,
    "identityStatementId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Milestone_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Milestone_feelingId_fkey" FOREIGN KEY ("feelingId") REFERENCES "Feeling" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Milestone_userFeelingId_fkey" FOREIGN KEY ("userFeelingId") REFERENCES "user_feeling" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Milestone_identityStatementId_fkey" FOREIGN KEY ("identityStatementId") REFERENCES "identity_statement" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Milestone" ("id", "title", "description", "isAchievement", "projectId", "feelingId", "identityStatementId", "createdAt", "updatedAt")
SELECT "id", "title", "description", "isAchievement", "projectId", "feelingId", "identityStatementId", "createdAt", "updatedAt" FROM "Milestone";
DROP TABLE "Milestone";
ALTER TABLE "new_Milestone" RENAME TO "Milestone";
CREATE INDEX "Milestone_projectId_idx" ON "Milestone"("projectId");
CREATE INDEX "Milestone_feelingId_idx" ON "Milestone"("feelingId");
CREATE INDEX "Milestone_userFeelingId_idx" ON "Milestone"("userFeelingId");
CREATE INDEX "Milestone_identityStatementId_idx" ON "Milestone"("identityStatementId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;