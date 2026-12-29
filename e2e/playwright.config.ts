import { defineConfig, devices } from "@playwright/test";

const DEFAULT_BACKEND_PORT = "8080";
const DEFAULT_FRONTEND_PORT = "5173";
const BACKEND_PORT = process.env.E2E_BACKEND_PORT ?? DEFAULT_BACKEND_PORT;
const FRONTEND_PORT = process.env.E2E_FRONTEND_PORT ?? DEFAULT_FRONTEND_PORT;
const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
const FRONTEND_URL = `http://localhost:${FRONTEND_PORT}`;
const BACKEND_READY_URL = `${BACKEND_URL}/v3/api-docs`;
const BACKEND_DIR = "../backend";
const BACKEND_COMMAND = "./gradlew bootRun";
const BACKEND_TIMEOUT_MS = 180_000;
const SHUTDOWN_TIMEOUT_MS = 30_000;
const FRONTEND_DIR = "../frontend";
const FRONTEND_COMMAND = `npm run dev -- --port ${FRONTEND_PORT} --strictPort`;
const ACTION_TIMEOUT_MS = 10_000;
const TEST_TIMEOUT_MS = 30_000;
const CI_RETRIES = 2;
const SHARED_DATABASE_WORKERS = 1;

const isCi = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests",
  timeout: TEST_TIMEOUT_MS,
  fullyParallel: false,
  workers: SHARED_DATABASE_WORKERS,
  forbidOnly: isCi,
  retries: isCi ? CI_RETRIES : 0,
  reporter: isCi ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: FRONTEND_URL,
    actionTimeout: ACTION_TIMEOUT_MS,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: BACKEND_COMMAND,
      cwd: BACKEND_DIR,
      url: BACKEND_READY_URL,
      timeout: BACKEND_TIMEOUT_MS,
      env: { SERVER_PORT: BACKEND_PORT },
      gracefulShutdown: { signal: "SIGTERM", timeout: SHUTDOWN_TIMEOUT_MS },
      reuseExistingServer: !isCi,
    },
    {
      command: FRONTEND_COMMAND,
      cwd: FRONTEND_DIR,
      url: FRONTEND_URL,
      env: { VITE_API_PROXY_TARGET: BACKEND_URL },
      reuseExistingServer: !isCi,
    },
  ],
});
