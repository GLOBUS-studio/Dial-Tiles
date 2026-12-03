import { defineConfig } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: '.',
  testMatch: ['**/*.spec.js'],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 900 },
    actionTimeout: 5_000
  },
  webServer: {
    command: 'node serve.mjs',
    cwd: here,
    port: 4173,
    reuseExistingServer: true,
    timeout: 15_000
  }
});
