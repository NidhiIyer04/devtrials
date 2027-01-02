import { expect, test, type Page } from '@playwright/test';

/** Fails the test on uncaught page errors, which a player would see as something breaking. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

async function enterPotionShop(page: Page) {
  await page.getByRole('button', { name: 'Walk the gallery' }).click();
  await page.getByRole('button', { name: /^The Market District/ }).click();
  await page.getByRole('button', { name: /The Potion Shop/ }).click();
}

test('a new player starts inside the first trial', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await page.getByRole('button', { name: 'Begin at the Gate' }).click();
  await expect(page.getByRole('heading', { name: 'The Locked Gate' })).toBeVisible();
  await expect(page.locator('.cm-content')).toBeVisible();
  expect(errors).toEqual([]);
});

test('proving a bug works end to end and survives a reload', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await enterPotionShop(page);

  await page.getByText('inventory.test.js').first().click();
  const editor = page.locator('.cm-content');
  await expect(editor).toContainText('restocking adds potions');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+End');
  await page.keyboard.insertText(`
test('cannot sell what is not there', () => {
  const inventory = createInventory({ healing: 2 });
  try { inventory.take('healing', 5); } catch {}
  expect(inventory.count('healing')).toBe(2);
});
`);
  await page.getByRole('button', { name: 'Run tests' }).click();

  const proof = page.locator('.proof');
  await expect(proof).toContainText('Bug proven');
  await expect(proof).toContainText('cannot sell what is not there');

  await page.reload();
  await expect(page.locator('.title-streak .num')).toHaveText('1');
  await page.getByRole('button', { name: 'Continue: The Potion Shop' }).click();
  await expect(page.locator('.evidence')).toContainText('cannot sell what is not there');
  expect(errors).toEqual([]);
});

test('the gallery fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Walk the gallery' }).click();
  await expect(page.locator('.card-wall')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('if the editor file is gone after a deploy, the trial stays usable', async ({ page }) => {
  await page.route(/assets\/Editor-.*\.js/, (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('./');
  await enterPotionShop(page);
  await expect(page.getByText('The code editor couldn’t load.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run tests' })).toBeVisible();
});

test('a damaged save shows the crash screen, and starting fresh recovers', async ({ page }) => {
  await page.goto('./icon.svg'); // same origin, without running the app
  await page.evaluate(() => localStorage.setItem('devtrials:v1', JSON.stringify({ version: 1, visits: 1, sageSeen: {}, progress: null })));
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'A bug got out' })).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my save' }).click();
  expect((await download).suggestedFilename()).toBe('devtrials-save.json');

  await page.getByRole('button', { name: 'Start fresh' }).click();
  await page.getByRole('button', { name: 'Yes, erase it' }).click();
  await expect(page.getByRole('button', { name: 'Begin at the Gate' })).toBeVisible();
});

test('link previews have an image that exists', async ({ page, request }) => {
  await page.goto('./');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toMatch(/^https:\/\/.+\/og\.jpg$/);
  const res = await request.get('./og.jpg');
  expect(res.headers()['content-type']).toBe('image/jpeg');
});

test('the film about how it works is there and plays', async ({ page }) => {
  await page.goto('./how/index.html');
  const length = () => page.locator('video').evaluate((v: HTMLVideoElement) => v.duration || 0);
  await expect.poll(length).toBeGreaterThan(60);
});
