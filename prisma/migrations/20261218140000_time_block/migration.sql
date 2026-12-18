-- CreateTable
CREATE TABLE "time_block" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "startMinute" INTEGER NOT NULL,
    "endMinute" INTEGER NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "isEvent" BOOLEAN NOT NULL DEFAULT false,
    "location" TEXT,
    "eventLink" TEXT,
    "color" TEXT NOT NULL DEFAULT 'violet',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "time_block_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "time_block_userId_idx" ON "time_block"("userId");

-- CreateIndex
CREATE INDEX "time_block_userId_date_idx" ON "time_block"("userId", "date");