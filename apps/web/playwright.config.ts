import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);
const host = "localhost";
const port = 5173;
const baseURL = `http://${host}:${port}`;
const smokeTagPattern = /@smoke/;

export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: {
    timeout: 5_000,
  },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `pnpm run ${isCI ? "preview" : "dev"} --host ${host} --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "smoke",
      grep: smokeTagPattern,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "regression",
      grepInvert: smokeTagPattern,
      dependencies: ["smoke"],
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
