-- CreateTable
CREATE TABLE "identity_statement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "iam" TEXT NOT NULL,
    "because" TEXT NOT NULL,
    "when" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);