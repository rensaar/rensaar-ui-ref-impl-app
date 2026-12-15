import { defineConfig } from "vitest/config";

// Unit tests for the domain and application layers and lib/: plain TypeScript, no
// browser, no Next.js. The UI is tested end to end with Playwright (e2e/).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: [
      "domain/**/*.test.ts",
      "application/**/*.test.ts",
      "lib/**/*.test.ts",
    ],
    environment: "node",
  },
});
