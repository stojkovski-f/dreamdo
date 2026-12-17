import { spawn } from "node:child_process";
import path from "node:path";
import "dotenv/config";

/** Prisma Studio expects `file://…`; `file:./dev.db` is misread as the protocol name. */
function studioDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL ?? "file:./dev.db";
  if (!raw.startsWith("file:")) {
    return raw;
  }
  if (raw.includes("://")) {
    return raw;
  }
  const filePath = path.resolve(process.cwd(), raw.slice("file:".length));
  return `file://${filePath}`;
}

const url = studioDatabaseUrl();
const prismaBin = path.join(
  process.cwd(),
  "node_modules",
  "prisma",
  "build",
  "index.js",
);

const child = spawn(process.execPath, [prismaBin, "studio", "--url", url], {
  stdio: "inherit",
  cwd: process.cwd(),
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});