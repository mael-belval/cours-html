// Tests de bout en bout : voir tests/README.md. `npm test` construit le site puis le teste en local.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4399;

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    // Les aperçus d'exercices chargent parfois des images distantes : le réseau extérieur est coupé (voir tests/support/site.js)
    locale: "fr-FR"
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } }
  ],
  // Sert le site GÉNÉRÉ (dist/) : `npm run build` doit avoir été exécuté (c'est le cas avec `npm test`)
  webServer: {
    command: `node scripts/serve-dist.mjs ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000
  }
});
