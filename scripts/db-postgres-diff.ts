import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const migrationsDir = path.join(root, "prisma", "migrations-postgres");
const postgresConfig = path.join(root, "prisma7.postgres.config.ts");
const postgresSchema = path.join(root, "prisma", "schema.postgres.prisma");

spawnSync("npx", ["tsx", path.join(root, "scripts", "sync-postgres-schema.ts")], {
  cwd: root,
  stdio: "inherit",
});

const hasMigrations =
  fs.existsSync(migrationsDir) &&
  fs
    .readdirSync(migrationsDir)
    .some((entry) => entry !== "migration_lock.toml");

if (hasMigrations && !process.env.DATABASE_URL_POSTGRES && !process.env.POSTGRES_URL) {
  console.error(
    "Set DATABASE_URL_POSTGRES (direct Postgres URL) to preview diff vs migrations-postgres.",
  );
  process.exit(1);
}

const diffArgs = [
  "prisma",
  "migrate",
  "diff",
  ...(hasMigrations
    ? ["--from-migrations", migrationsDir, "--config", postgresConfig]
    : ["--from-empty"]),
  "--to-schema",
  postgresSchema,
  "--script",
];

const result = spawnSync("npx", diffArgs, {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

process.exit(result.status ?? 1);