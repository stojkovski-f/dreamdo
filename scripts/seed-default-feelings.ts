import { ensureDefaultFeelings } from "@/lib/default-feelings";

await ensureDefaultFeelings();
console.log("Default feelings ensured.");
process.exit(0);