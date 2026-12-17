/** Pooled URL for serverless runtime (Vercel + Prisma Postgres). */
export function resolveApplicationDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL_POOLED ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    "file:./dev.db"
  );
}

/** Direct URL for Prisma CLI migrations / deploy. */
export function resolveMigrationDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL_POSTGRES ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.POSTGRES_URL_NON_POOLING
  );
}

export function isPostgresDatabaseUrl(url: string) {
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}