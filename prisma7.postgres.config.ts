// Postgres track: migrations for Vercel / production (see npm run db:postgres:*).
import "dotenv/config";
import { defineConfig } from "prisma/config";

/** Direct (non-pooled) Postgres URL — required for migrate deploy and incremental diff. */
const postgresUrl =
  process.env.DATABASE_URL_POSTGRES ??
  process.env.POSTGRES_URL ??
  process.env.POSTGRES_URL_NON_POOLING;

export default defineConfig({
  schema: "prisma/schema.postgres.prisma",
  migrations: {
    path: "prisma/migrations-postgres",
  },
  datasource: {
    url: postgresUrl,
  },
});