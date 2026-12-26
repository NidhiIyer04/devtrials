import { defineConfig, devices } from '@playwright/test';

const ci = Boolean(process.env.CI);
// Served from a subfolder, like GitHub Pages, so broken asset paths are caught.
const base = process.env.BASE_PATH || '/devtrials/';
const port = 4173;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${port}${base}`,
    // Locally, use the Chrome you already have. CI installs its own Chromium.
    channel: ci ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  webServer: {
    // CI has already built dist/; test that exact build.
    command: `${ci ? '' : 'npm run build && '}npm run preview -- --port ${port} --strictPort`,
    env: { BASE_PATH: base },
    url: `http://localhost:${port}${base}`,
    reuseExistingServer: false,
  },
});
