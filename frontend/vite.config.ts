import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
import { defineConfig, type ViteUserConfig } from "vitest/config";

const API_PREFIX = "/api";
const DEFAULT_PROXY_TARGET = "http://localhost:8080";
const SOURCE_DIR = fileURLToPath(new URL("./src", import.meta.url));
const MIN_COVERAGE_PERCENT = 80;

const testConfig: ViteUserConfig["test"] = {
  environment: "jsdom",
  globals: true,
  setupFiles: "src/shared/test/setup.ts",
  restoreMocks: true,
  unstubEnvs: true,
  unstubGlobals: true,
  coverage: {
    provider: "v8",
    include: ["src/**/*.{ts,tsx}"],
    exclude: ["src/main.tsx", "src/**/types/**", "src/**/test/**"],
    thresholds: {
      lines: MIN_COVERAGE_PERCENT,
      functions: MIN_COVERAGE_PERCENT,
      branches: MIN_COVERAGE_PERCENT,
      statements: MIN_COVERAGE_PERCENT,
    },
  },
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  const target = env.VITE_API_PROXY_TARGET || DEFAULT_PROXY_TARGET;
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": SOURCE_DIR } },
    server: { proxy: { [API_PREFIX]: { target } } },
    test: testConfig,
  };
});
