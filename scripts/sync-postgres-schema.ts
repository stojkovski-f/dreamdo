import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const sqliteSchemaPath = path.join(root, "prisma", "schema.prisma");
const postgresSchemaPath = path.join(root, "prisma", "schema.postgres.prisma");

const sqliteSchema = fs.readFileSync(sqliteSchemaPath, "utf8");

if (!sqliteSchema.includes('provider = "sqlite"')) {
  console.error(
    "Expected prisma/schema.prisma datasource provider = \"sqlite\".",
  );
  process.exit(1);
}

const postgresSchema = sqliteSchema.replace(
  'provider = "sqlite"',
  'provider = "postgresql"',
);

fs.writeFileSync(postgresSchemaPath, postgresSchema);
console.log(`Wrote ${path.relative(root, postgresSchemaPath)}`);