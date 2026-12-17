// Postgres track: migrations for Vercel / production (see npm run db:postgres:*).
import "dotenv/config";
import {
  isPostgresDatabaseUrl,
  resolveMigrationDatabaseUrl,
} from "./src/lib/database-url";
import { defineConfig } from "prisma/config";

const postgresUrl = resolveMigrationDatabaseUrl();

if (!postgresUrl || !isPostgresDatabaseUrl(postgresUrl)) {
  throw new Error(
    [
      "Postgres migrate deploy needs a direct database URL.",
      "On Vercel set DATABASE_URL_POSTGRES (recommended) to your non-pooled URL,",
      "or ensure POSTGRES_URL / POSTGRES_URL_NON_POOLING / DATABASE_URL points at Postgres.",
      "Runtime pooling uses DATABASE_URL_POOLED separately (see src/lib/database-url.ts).",
    ].join(" "),
  );
}

export default defineConfig({
  schema: "prisma/schema.postgres.prisma",
  migrations: {
    path: "prisma/migrations-postgres",
  },
  datasource: {
    url: postgresUrl,
  },
});