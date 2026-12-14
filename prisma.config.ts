import "dotenv/config";
import { defineConfig } from "prisma/config";

// Neon: міграції йдуть через пряме (unpooled) з'єднання DIRECT_URL,
// застосунок у рантаймі використовує пул DATABASE_URL (див. src/lib/db.ts).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});
