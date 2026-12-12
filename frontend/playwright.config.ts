import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  globalTeardown: './tests/teardown.ts',
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: 'http://localhost:5174',
    channel: 'chrome',
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'npm run build -w backend && npm exec -w backend -- tsx test/ui-server.ts',
      cwd: '..',
      url: 'http://localhost:3002/api/auth/me',
      timeout: 60000,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5174 --strictPort --bypass-lock',
      url: 'http://localhost:5174',
      env: { API_PROXY_TARGET: 'http://localhost:3002' },
      reuseExistingServer: false,
    },
  ],
});
