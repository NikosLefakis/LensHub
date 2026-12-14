import { defineConfig, devices } from "@playwright/test";

// E2E_BASE_URL lets the same tests run against the production container (http://localhost:3300).
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  globalTeardown: "./tests/e2e/global-teardown.ts",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: { command: process.env.CI ? "npm run start" : "npm run dev", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
