import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4173/exhibition/'
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: process.env.CI ? 180000 : 120000,
  expect: { timeout: process.env.CI ? 60000 : 30000 },
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 1024, height: 720 },
    trace: { mode: 'retain-on-failure', screenshots: false, snapshots: true },
    contextOptions: { reducedMotion: 'reduce' },
  },
  webServer: process.env.TEST_STATIC
    ? undefined
    : {
        command: 'npm run preview -- --base /exhibition/ --host 127.0.0.1 --port 4173 --strictPort',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 60000,
      },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        // Limit SwiftShader pixel cost while preserving CSS viewport dimensions.
        deviceScaleFactor: process.env.CI ? 0.5 : 1,
        launchOptions: {
          executablePath: process.env.CHROMIUM_PATH,
          args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
        },
      },
    },
    {
      name: 'firefox',
      use: {
        browserName: 'firefox',
        launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } },
      },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
