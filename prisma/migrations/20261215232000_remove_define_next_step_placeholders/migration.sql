-- Clear next-step pointer when it referenced a legacy placeholder task
UPDATE "Project"
SET "nextTaskId" = NULL
WHERE "nextTaskId" IN (
  SELECT "id" FROM "Task" WHERE "name" = 'define next step'
);

DELETE FROM "Task" WHERE "name" = 'define next step';