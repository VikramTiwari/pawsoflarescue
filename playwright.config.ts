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
      testMatch: /e2e\/(accessibility-responsive|navigation|crm)\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
      },
    },
  ],
  webServer: {
    command:
      'SERVE_STATIC=1 PGLITE_DATA_DIR=memory:// CRM_ADMIN_PASSWORD=paws-admin-dev API_WRITE_RATE_LIMIT=500 AUTH_RATE_LIMIT=200 PUBLIC_INTAKE_RATE_LIMIT=300 PORT=4591 npx tsx server/index.ts',
    url: 'http://127.0.0.1:4591/api/health',
    reuseExistingServer: false,
    timeout: 45_000,
  },
});
