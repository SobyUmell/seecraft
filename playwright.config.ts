import { defineConfig, devices } from "@playwright/test"

const apiBaseURL = process.env.API_BASE_URL ?? "http://localhost:3101"
const webBaseURL = process.env.WEB_BASE_URL ?? "http://localhost:3100"
const apiPort = new URL(apiBaseURL).port || "3101"
const webPort = new URL(webBaseURL).port || "3100"
const databaseURL =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@localhost:5433/seecraft?schema=public"

export default defineConfig({
  testDir: ".",
  testMatch: ["tests/**/*.spec.ts"],
  fullyParallel: false,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  outputDir: "test-results/playwright-artifacts",
  use: {
    baseURL: webBaseURL,
    locale: "en-US",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  webServer: [
    {
      command: "pnpm --filter api dev",
      url: `${apiBaseURL}/health`,
      reuseExistingServer: false,
      env: {
        ...process.env,
        API_PORT: apiPort,
        BETTER_AUTH_SECRET:
          process.env.BETTER_AUTH_SECRET ??
          "test-secret-at-least-32-characters-long",
        BETTER_AUTH_URL: apiBaseURL,
        DATABASE_URL: databaseURL,
        WEB_ORIGIN: webBaseURL,
      },
    },
    {
      command: `pnpm --filter web exec next dev --turbopack --port ${webPort}`,
      url: webBaseURL,
      reuseExistingServer: false,
      env: {
        ...process.env,
        NEXT_PUBLIC_API_URL: apiBaseURL,
      },
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
})
