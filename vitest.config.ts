import { defineConfig } from "vitest/config";

export default defineConfig({
  // Vitest does not read vite.config.ts. A fixed day, so that no test depends on the day it runs.
  define: {
    __BUILD_DAY__: JSON.stringify("2026-12-26"),
  },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
