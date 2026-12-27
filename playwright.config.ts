import { defineConfig, devices } from '@playwright/test';

const useLocalChrome = !process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : 4,
  reporter: [['list'], ['html', { open: 'never' }]],
  timeout: 30_000,
  expect: {
    timeout: 8_000,
  },
  use: {
    baseURL: 'http://127.0.0.1:4591',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...(useLocalChrome
      ? {
          launchOptions: {
            executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
          },
        }
      : {}),
  },
  projects: [
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      use: {
        baseURL: 'http://127.0.0.1:4591',
      },
    },
    {
      name: 'desktop-chromium',
      testMatch: /e2e\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'mobile-chromium',
      testMatch: /e2e\/(accessibility-responsive|navigation|crm|polish-and-mobile)\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
  webServer: {
    command:
      'rm -rf .wrangler/test-state && CI=true npx wrangler d1 migrations apply paws-of-la-db --local --persist-to .wrangler/test-state && npx wrangler dev --local --persist-to .wrangler/test-state --ip 127.0.0.1 --port 4591 --var ALLOW_DEMO_ACCOUNTS:1 --var CRM_ADMIN_PASSWORD:paws-admin-dev',
    url: 'http://127.0.0.1:4591/api/health',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
