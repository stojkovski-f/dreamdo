import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import fs from "node:fs";
import path from "node:path";
import pg from "pg";

function isPostgresDatabaseUrl(url: string) {
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaClientStamp?: string;
};

function createPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";

  if (isPostgresDatabaseUrl(databaseUrl)) {
    const pool = new pg.Pool({ connectionString: databaseUrl });
    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter });
  }

  const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
  return new PrismaClient({ adapter });
}

function generatedClientStamp() {
  try {
    const classPath = path.join(
      process.cwd(),
      "src/generated/prisma/internal/class.ts",
    );
    return String(fs.statSync(classPath).mtimeMs);
  } catch {
    return "unknown";
  }
}

function getPrisma(): PrismaClient {
  const stamp = generatedClientStamp();

  if (
    process.env.NODE_ENV !== "production" &&
    globalForPrisma.prisma &&
    globalForPrisma.prismaClientStamp !== stamp
  ) {
    void globalForPrisma.prisma.$disconnect();
    globalForPrisma.prisma = undefined;
    globalForPrisma.prismaClientStamp = undefined;
  }

  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = createPrismaClient();
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prismaClientStamp = stamp;
    }
  }

  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver) as unknown;
    if (typeof value === "function") {
      return (value as (...args: unknown[]) => unknown).bind(client);
    }
    return value;
  },
});