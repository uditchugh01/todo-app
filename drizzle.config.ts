import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// drizzle-kit doesn't read .env.local by itself.
loadEnvConfig(process.cwd());

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    // Migrations should skip Neon's connection pooler. Its direct address is
    // the same one without "-pooler".
    url: (process.env.DATABASE_URL ?? "").replace("-pooler.", "."),
  },
});
