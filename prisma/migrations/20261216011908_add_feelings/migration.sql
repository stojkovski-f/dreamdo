-- CreateTable
CREATE TABLE "Feeling" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "emoji" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Feeling_name_key" ON "Feeling"("name");

-- Seed default feelings
INSERT INTO "Feeling" ("id", "name", "emoji", "sortOrder", "createdAt", "updatedAt") VALUES
    ('feel_seed_loved', 'loved', '❤️', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_connected', 'connected', '🤝', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_safe', 'safe', '🛡️', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_proud', 'proud', '🏅', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_happy', 'happy', '😊', 4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_lucky', 'lucky', '🍀', 5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_supported', 'supported', '🫂', 6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_healthy', 'healthy', '💚', 7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_energetic', 'energetic', '⚡', 8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_free', 'free', '🕊️', 9, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_hopeful', 'hopeful', '🌈', 10, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_creative', 'creative', '🎨', 11, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    ('feel_seed_smart', 'smart', '🧠', 12, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
