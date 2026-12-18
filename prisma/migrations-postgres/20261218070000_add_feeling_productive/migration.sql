INSERT INTO "Feeling" ("id", "name", "emoji", "sortOrder", "createdAt", "updatedAt")
VALUES (
    'feel_seed_productive',
    'productive',
    '💪',
    13,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT ("name") DO UPDATE SET
    "emoji" = EXCLUDED."emoji",
    "sortOrder" = EXCLUDED."sortOrder",
    "updatedAt" = CURRENT_TIMESTAMP;