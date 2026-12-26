import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      // Next.js provides this module at build time; it is a no-op in tests.
      "server-only": "next/dist/compiled/server-only/empty.js",
    },
  },
  test: {
    environment: "node",
    // Database tests must never touch the real data file.
    env: { DATABASE_PATH: ":memory:" },
  },
});
