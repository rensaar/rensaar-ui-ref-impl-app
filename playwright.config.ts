import { defineConfig, devices } from "@playwright/test";

const PORT = 3200;
const baseURL = `http://localhost:${String(PORT)}`;

/**
 * End-to-end tests against a production build, at the design system's three
 * reference widths. The server runs with the in-memory store, fault
 * injection for the error boundaries and Next's testing API for instant().
 * Tests that change data run serially (one server, one store).
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  // No retries: the flow tests change the server's in-memory data, so a
  // retry after a failure can't pass, and a flaky test should fail anyway.
  retries: 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 360, height: 780 },
        hasTouch: true,
        isMobile: true,
      },
    },
    {
      name: "tablet",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 768, height: 1024 },
      },
    },
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm start --port ${String(PORT)}`,
    url: baseURL,
    env: { REF_APP_FAULTS: "1", EXPOSE_TESTING_API: "1" },
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
  },
});
