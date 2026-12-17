import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";
import "dotenv/config";

const FILIP_EMAIL = "filip.stojkovski.bt@gmail.com";
const FILIP_NAME = "Filip";
const FILIP_PASSWORD = "123";

async function main() {
  const adapter = new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  });
  const prisma = new PrismaClient({ adapter });

  let user = await prisma.user.findUnique({ where: { email: FILIP_EMAIL } });
  if (!user) {
    const passwordHash = await bcrypt.hash(FILIP_PASSWORD, 10);
    user = await prisma.user.create({
      data: {
        name: FILIP_NAME,
        email: FILIP_EMAIL,
        passwordHash,
      },
    });
    console.log("Created user", user.id, user.email);
  } else {
    console.log("User already exists", user.id);
  }

  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});