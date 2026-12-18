-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_identity_statement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "iam" TEXT NOT NULL,
    "because" TEXT,
    "when" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "identity_statement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_identity_statement" ("id", "userId", "iam", "because", "when", "createdAt", "updatedAt")
SELECT "id", "userId", "iam", "because", "when", "createdAt", "updatedAt" FROM "identity_statement";
DROP TABLE "identity_statement";
ALTER TABLE "new_identity_statement" RENAME TO "identity_statement";
CREATE INDEX "identity_statement_userId_idx" ON "identity_statement"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;