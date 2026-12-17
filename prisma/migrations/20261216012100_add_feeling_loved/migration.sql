UPDATE "Feeling" SET "sortOrder" = "sortOrder" + 1;

INSERT INTO "Feeling" ("id", "name", "emoji", "sortOrder", "createdAt", "updatedAt")
VALUES (
    'feel_seed_loved',
    'loved',
    '❤️',
    0,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);