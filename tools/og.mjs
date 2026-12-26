// Renders tools/og.html with the game's real art and saves it as public/og.jpg.
import { chromium } from '@playwright/test';
import { createServer } from 'vite';

const server = await createServer({ server: { port: 5199 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${server.resolvedUrls.local[0]}tools/og.html`, { waitUntil: 'networkidle' });
  await page.locator('.og').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 88 });
} finally {
  await browser.close();
  await server.close();
}
