// Makes the film at public/how/. Needs ffmpeg: set FFMPEG to its path if it isn't on PATH.
//   npm run film                  the whole film
//   npm run film -- 27.5 54       only look at those moments (node_modules/.film/look-*.jpg)
// It plays the real game to photograph it, then draws tools/film.tsx one frame at a time.
// The narration is fixed (film-narration.m4a), so the pictures follow its timing.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { build, preview } from 'vite';

const FPS = 30;
const LENGTH = 103.8;
const WORKERS = 6;
const TYPED = 36; // matches film.tsx
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const out = 'node_modules/.film';
const moments = process.argv.slice(2).map(Number);

const run = (args) => {
  const p = spawn(ffmpeg, ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = once(p, 'exit').then(([code]) => {
    if (code) throw new Error(`ffmpeg failed: ${args.join(' ')}`);
  });
  return { p, done };
};
const site = async (outDir, port, options) => {
  await build({ logLevel: 'warn', base: '/', build: { outDir, emptyOutDir: true, ...options } });
  return preview({ base: '/', build: { outDir }, preview: { port, strictPort: true } });
};

/** Real screens from the real game. */
async function photograph() {
  const server = await site(`${out}/game`, 5197);
  const browser = await chromium.launch({ channel: 'chrome' });
  const dir = `${out}/plates`;
  mkdirSync(dir, { recursive: true });
  try {
    const visit = async (viewport, scale, fn) => {
      const page = await browser.newPage({ viewport, deviceScaleFactor: scale });
      page.setDefaultTimeout(8000);
      await page.goto('http://localhost:5197/');
      await fn(page, (name) => page.screenshot({ path: `${dir}/${name}.jpg`, type: 'jpeg', quality: 92 }));
      await page.close();
    };
    const click = (page, name) => page.getByRole('button', { name }).first().click();
    await Promise.all([
      visit({ width: 1280, height: 2600 }, 1.5, async (page, shoot) => {
        await click(page, 'Climb the beard');
        await page.waitForTimeout(1500);
        await shoot('map');
      }),
      visit({ width: 1280, height: 1400 }, 1.5, async (page, shoot) => {
        await click(page, 'The 75');
        await page.waitForTimeout(1500);
        await shoot('seventy');
      }),
      visit({ width: 1280, height: 720 }, 2.5, async (page, shoot) => {
        await click(page, 'The 75');
        await page.locator('.s-row.play', { hasText: 'The Potion Shop' }).click();
        const editor = page.locator('.cm-content');
        await editor.waitFor();
        await page.waitForTimeout(3500);
        await shoot('shop');
        await page.locator('.file', { hasText: 'inventory.test.js' }).click();
        await page.waitForTimeout(400);
        await editor.click();
        await page.keyboard.press('Control+End');
        const test = `\n\ntest('refuses to sell more than the shelf holds', () => {\n  const inventory = createInventory({ healing: 2 });\n  try { inventory.take('healing', 5); } catch {}\n  expect(inventory.count('healing')).toBe(2);\n});\n`;
        for (let i = 0; i < TYPED; i++) {
          await page.keyboard.insertText(test.slice(Math.floor((i * test.length) / TYPED), Math.floor(((i + 1) * test.length) / TYPED)));
          await page.keyboard.press('Escape'); // no suggestion box over the code
          await shoot(`type-${i}`);
        }
      }),
    ]);
  } finally {
    await browser.close();
    await server.close();
  }
}

if (!existsSync(`${out}/plates/type-${TYPED - 1}.jpg`) || !moments.length) await photograph();
const server = await site(`${out}/page`, 5196, { rollupOptions: { input: 'tools/film.html' } });
// The photographs are added after the build, which empties the folder.
cpSync(`${out}/plates`, `${out}/page/plates`, { recursive: true });

const open = async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto('http://localhost:5196/tools/film.html');
  await page.waitForFunction(() => 'seek' in window);
  await page.evaluate(() => window.seek(0));
  const frame = async (t, quality = 95) => {
    await page.evaluate((s) => window.seek(s), t);
    return page.screenshot({ type: 'jpeg', quality });
  };
  return { browser, frame };
};

try {
  if (moments.length) {
    const { browser, frame } = await open();
    for (const [i, t] of moments.entries()) writeFileSync(`${out}/look-${String(i).padStart(2, '0')}.jpg`, await frame(t));
    await browser.close();
  } else {
    const frames = Math.round(LENGTH * FPS);
    const size = Math.ceil(frames / WORKERS);
    await Promise.all(
      Array.from({ length: WORKERS }, async (_, w) => {
        const { browser, frame } = await open();
        const { p, done } = run(['-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-tune', 'animation', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', `${out}/part-${w}.mp4`]);
        for (let f = w * size; f < Math.min(frames, (w + 1) * size); f++) {
          if (!p.stdin.write(await frame(f / FPS))) await once(p.stdin, 'drain');
        }
        p.stdin.end();
        await done;
        await browser.close();
      }),
    );
    writeFileSync(`${out}/parts.txt`, Array.from({ length: WORKERS }, (_, w) => `file part-${w}.mp4`).join('\n'));
    await run(['-f', 'concat', '-i', `${out}/parts.txt`, '-i', 'tools/film-narration.m4a', '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', 'public/how/film.mp4']).done;
    const { browser, frame } = await open();
    writeFileSync('public/how/poster.jpg', await frame(1.2, 86));
    await browser.close();
  }
} finally {
  await server.close();
}
