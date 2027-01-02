// Renders tools/og.html with the game's real art and saves it as public/og.jpg.
// Built first, not served from source, so it also works while `npm run dev` is open.
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';

const outDir = 'node_modules/.og';
await build({ logLevel: 'warn', base: '/', build: { outDir, emptyOutDir: true, rollupOptions: { input: 'tools/og.html' } } });
const server = await preview({ base: '/', build: { outDir }, preview: { port: 5198, strictPort: true } });
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto('http://localhost:5198/tools/og.html', { waitUntil: 'networkidle' });
  await page.locator('.og').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 88 });
} finally {
  await browser.close();
  await server.close();
}
