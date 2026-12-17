/**
 * Exits non-zero when migrate deploy cannot resolve a direct Postgres URL.
 * Used at the start of `build:vercel` before `prisma migrate deploy`.
 */
import "dotenv/config";
import {
  isPostgresDatabaseUrl,
  resolveMigrationDatabaseUrl,
} from "../src/lib/database-url";

const url = resolveMigrationDatabaseUrl();

if (!url || !isPostgresDatabaseUrl(url)) {
  console.error(
    "[build:vercel] Missing direct Postgres URL for migrations.\n" +
      "  Set DATABASE_URL_POSTGRES (or POSTGRES_URL_NON_POOLING) on Vercel Production.\n" +
      "  Runtime should use DATABASE_URL_POOLED for serverless.\n" +
      "  See .env.prod for a checklist.",
  );
  process.exit(1);
}

console.log("[build:vercel] Postgres migrate URL: OK (direct connection configured)");