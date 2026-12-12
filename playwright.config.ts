import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 2,
  use: {
    channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
    baseURL: "http://127.0.0.1:4173",
  },
  globalSetup: "./tests/setup.ts",
  timeout: 30000,
});
