import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * Smoke tests run against a production build with NO Supabase/Paystack keys, so they use the
 * built-in catalogue and never touch real data or payments.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  // Set PW_CHANNEL=msedge (or chrome) to use an installed browser instead of downloading Chromium.
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: process.env.PW_CHANNEL || undefined } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      SUPABASE_SERVICE_ROLE_KEY: "",
      PAYSTACK_SECRET_KEY: "",
    },
  },
});
