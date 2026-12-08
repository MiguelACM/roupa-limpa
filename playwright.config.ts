import { defineConfig, devices } from '@playwright/test';

const base = process.env.BASE_PATH || '/';

export default defineConfig({
  testDir: './tests',
  testMatch: ['e2e/**/*.spec.ts', 'a11y/**/*.spec.ts'],
  use: {
    baseURL: `http://localhost:4321${base}`,
    trace: 'off',
  },
  // Tests run against the fixture build (npm run build:fixtures).
  // Every E2E test runs on desktop and on a phone (FR-025).
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'OUT_DIR=./dist-e2e npx tsx scripts/serve.ts',
    url: `http://localhost:4321${base}`,
    reuseExistingServer: !process.env.CI,
  },
});
