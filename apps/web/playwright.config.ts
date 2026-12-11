import { defineConfig, devices } from "@playwright/test";

const port = 3210;
const baseURL = `http://127.0.0.1:${port}`;
const bundledChromium = process.env.HTW_PLAYWRIGHT_BROWSER === "chromium";

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    channel: bundledChromium ? "chromium" : "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } },
    },
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `node e2e/serve-export.mjs ${port}`,
    url: `${baseURL}/__htw_e2e_ready`,
    reuseExistingServer: false,
  },
});
