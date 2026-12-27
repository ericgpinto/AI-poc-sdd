import { defineConfig, devices } from "@playwright/test";

const FRONTEND_URL = "http://localhost:5173";
const FRONTEND_DIR = "../frontend";
const FRONTEND_COMMAND = "npm run dev";
const ACTION_TIMEOUT_MS = 10_000;
const TEST_TIMEOUT_MS = 30_000;
const CI_RETRIES = 2;

const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests",
  timeout: TEST_TIMEOUT_MS,
  fullyParallel: true,
  forbidOnly: isCi,
  retries: isCi ? CI_RETRIES : 0,
  reporter: isCi ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: FRONTEND_URL,
    actionTimeout: ACTION_TIMEOUT_MS,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: FRONTEND_COMMAND,
    cwd: FRONTEND_DIR,
    url: FRONTEND_URL,
    reuseExistingServer: !isCi,
  },
});
