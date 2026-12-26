import { defineConfig, devices } from "@playwright/test"

// Per due esecuzioni insieme: PORTA=4318 CARTELLA=/altra/cartella. SENZA_BUILD=1 riusa la build già pronta.
const PORTA = Number(process.env.PORTA ?? 4317)
const CARTELLA = process.env.CARTELLA ?? "dist"
// ALTRI_BROWSER=1 npm test aggiunge Firefox e WebKit (vanno installati: npx playwright install firefox webkit)
const altri = process.env.ALTRI_BROWSER
  ? [
      { name: "firefox", testIgnore: /telefono/, use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } },
      { name: "webkit", testIgnore: /telefono/, use: { ...devices["Desktop Safari"], viewport: { width: 1440, height: 900 } } },
    ]
  : []

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORTA}`,
    trace: "retain-on-failure",
    acceptDownloads: true,
  },
  webServer: {
    command: `${process.env.SENZA_BUILD ? "" : `npm run build -- --outDir ${CARTELLA} --emptyOutDir && `}npm run preview -- --outDir ${CARTELLA} --port ${PORTA} --strictPort --bypass-lock`,
    url: `http://localhost:${PORTA}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    // al telefono il tool non si apre: i suoi test sono solo in telefono.spec.ts
    { name: "desktop", testIgnore: /telefono/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // un computer con la pagina ingrandita: 1280 px al 400%
    { name: "zoom", testMatch: /rotte|flusso/, use: { ...devices["Desktop Chrome"], viewport: { width: 320, height: 256 } } },
    {
      name: "telefono",
      testMatch: /telefono/,
      use: { ...devices["Desktop Chrome"], viewport: { width: 375, height: 812 }, screen: { width: 375, height: 812 }, isMobile: true, hasTouch: true },
    },
    ...altri,
  ],
})
