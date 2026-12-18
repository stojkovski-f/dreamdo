-- CreateTable
CREATE TABLE "dream" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dream_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dream_userId_idx" ON "dream"("userId");

-- AddForeignKey
ALTER TABLE "dream" ADD CONSTRAINT "dream_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;