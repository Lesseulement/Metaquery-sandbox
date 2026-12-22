import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:5187',
    channel: process.platform === 'win32' ? 'chrome' : undefined,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5187 --strictPort',
    url: 'http://127.0.0.1:5187/health',
    env: { VITE_USE_MOCKS: 'true' },
  },
});
