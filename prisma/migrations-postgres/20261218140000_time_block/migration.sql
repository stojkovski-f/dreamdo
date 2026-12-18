-- CreateTable
CREATE TABLE "time_block" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "startMinute" INTEGER NOT NULL,
    "endMinute" INTEGER NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "isEvent" BOOLEAN NOT NULL DEFAULT false,
    "location" TEXT,
    "eventLink" TEXT,
    "color" TEXT NOT NULL DEFAULT 'violet',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "time_block_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "time_block_userId_idx" ON "time_block"("userId");

-- CreateIndex
CREATE INDEX "time_block_userId_date_idx" ON "time_block"("userId", "date");

-- AddForeignKey
ALTER TABLE "time_block" ADD CONSTRAINT "time_block_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;