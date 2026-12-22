import { defineConfig } from "vitest/config";

export default defineConfig({
  // Vitest does not read vite.config.ts. A fixed year, so that no test depends on the day it runs.
  define: {
    __BUILD_YEAR__: 2026,
  },
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ["tests/**/*.test.ts"],
  },
});
