import { expect, test, type Page } from '@playwright/test';

/** Fails the test on uncaught page errors, which a player would see as something breaking. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

async function enterPotionShop(page: Page) {
  await page.getByRole('button', { name: 'Climb the beard' }).click();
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

test('breaking the same thing twice makes Sage erupt, and you can get back to work', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await enterPotionShop(page);
  await page.getByRole('button', { name: 'inventory.js', exact: true }).first().click();
  const editor = page.locator('.cm-content');
  const setFile = async (from: string, to: string) => {
    const text = (await editor.locator('.cm-line').allInnerTexts()).map((l) => (l === '\n' ? '' : l)).join('\n');
    expect(text).toContain(from);
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(text.replace(from, to));
    await page.getByRole('button', { name: 'Run tests' }).click();
    await expect(page.getByRole('button', { name: 'Run tests' })).toBeEnabled();
  };
  await setFile('return shelves[potion] || 0;', 'return 0;');
  await expect(page.locator('.trial-screen')).toHaveClass(/feels-furious/);
  await expect(page.locator('.eruption')).toHaveCount(0);

  await setFile('return 0;', 'return shelves[potion] || 0;');
  await setFile('return shelves[potion] || 0;', 'return 0;');
  await expect(page.getByRole('alertdialog')).toContainText('That WORKED a minute ago');
  await page.getByRole('button', { name: 'Back to the code' }).click();
  await expect(page.locator('.eruption')).toHaveCount(0);
  await expect(editor).toBeVisible();
  expect(errors).toEqual([]);
});

test('the Realm and the 75 fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Climb the beard' }).click();
  await expect(page.locator('.card-wall')).toBeVisible();
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.getByRole('button', { name: 'The 75' }).click();
  await expect(page.getByRole('heading', { name: 'The DevTrials 75' })).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(0);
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

/** A save with the Lamplighter cleared, so there is something to show and to send. */
async function withClearedTrial(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('devtrials:v1')) return;
    const day = new Date().toLocaleDateString('en-CA');
    const report = { trialId: 'gate-lamplighter', cleared: true, shippedAt: 1, elapsedMs: 1000, lines: [], score: 100 };
    const lamp = { files: { 'lamps.js': '// changed' }, elapsedMs: 1000, events: [], focus: 10, hintsUsed: 0, commands: 1, opened: {}, proven: ['off-by-one'], fixed: ['off-by-one'], regressions: [], testsWritten: 1, reproduced: 0, failedRuns: 0, cleared: true, report };
    localStorage.setItem('devtrials:v1', JSON.stringify({ version: 1, activeTrial: null, progress: { 'gate-lamplighter': lamp }, sageSeen: {}, visits: 1, activity: { [day]: 3 } }));
  });
}

test('a profile can be shared with a link, and leaves the viewer’s own progress alone', async ({ page, browser, context }) => {
  const errors = watchErrors(page);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await withClearedTrial(page);
  await page.goto('./');
  await page.getByRole('button', { name: 'My profile' }).click();
  await page.getByRole('button', { name: 'Copy my link' }).click();
  await expect(page.getByRole('status')).toContainText('Add a name first');
  await page.getByLabel('Name on your profile').fill('Ada <b>L</b>');
  await page.getByRole('button', { name: 'Copy my link' }).click();
  await expect(page.getByRole('status')).toContainText('Link copied');
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download my card' }).click();
  expect((await saved).suggestedFilename()).toBe('devtrials-card.png');

  const friend = await (await browser.newContext()).newPage();
  await friend.goto(link);
  await expect(friend.getByRole('heading', { level: 1 })).toHaveText('Ada <b>L</b>');
  await expect(friend.getByText('Self-reported.')).toBeVisible();
  await expect(friend.locator('.badges')).toContainText('First Witness');
  await friend.getByRole('button', { name: 'Try DevTrials' }).click();
  await expect(friend.getByRole('button', { name: 'Begin at the Gate' })).toBeVisible();
  expect(friend.url()).not.toContain('#');
  expect(errors).toEqual([]);
});

test('the leaderboard ranks players, opens their profile, and sends an entry to GitHub', async ({ page, context }) => {
  const errors = watchErrors(page);
  const r = (score: number) => ({ 'potion-shop': { score, proven: 3, fixed: 4, bugs: 4, at: '2027-01-02T10:00:00Z' } });
  await context.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ json: { version: 1, players: { 1: { login: 'second', trials: r(70) }, 2: { login: 'first', trials: r(94) } } } }));
  await context.route('https://github.com/**', (route) => route.fulfill({ contentType: 'text/html', body: 'GitHub' }));
  await withClearedTrial(page);
  await page.goto('./');
  await page.getByRole('button', { name: 'Leaderboard' }).click();
  await expect(page.locator('.board tbody tr').first()).toContainText('first');

  const popup = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Enter with GitHub' }).click();
  const github = await popup;
  await github.waitForURL(/NidhiIyer04\/devtrials\/issues\/new\?title=Leaderboard%20entry&body=.*devtrials%3A1%3A/);

  await page.getByRole('link', { name: 'first' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('first');
  await expect(page.getByText('Number 1 on the leaderboard')).toBeVisible();
  expect(errors).toEqual([]);
});

test('the leaderboard copes when GitHub is down, and when nobody is on it', async ({ page, context }) => {
  let status = 500;
  await context.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ status, body: '' }));
  await page.goto('./');
  await page.getByRole('button', { name: 'Leaderboard' }).click();
  await expect(page.getByRole('alert')).toContainText("didn't answer");
  status = 404;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Nobody has made it up here yet')).toBeVisible();
});

test('an entry too long for a link is copied instead', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await context.route('https://raw.githubusercontent.com/**', (route) => route.fulfill({ status: 404 }));
  await withClearedTrial(page);
  // Runs after the one above, before the game reads the save.
  await page.addInitScript(() => {
    const save = JSON.parse(localStorage.getItem('devtrials:v1')!);
    save.progress['gate-lamplighter'].files['notes.js'] = '//' + Array.from({ length: 900 }, () => Math.random().toString(36)).join('');
    localStorage.setItem('devtrials:v1', JSON.stringify(save));
  });
  await page.goto('./');
  await page.getByRole('button', { name: 'Leaderboard' }).click();
  await page.getByRole('button', { name: 'Copy my entry' }).click();
  const link = page.getByRole('link', { name: 'Open GitHub' });
  await expect(link).toHaveAttribute('href', /issues\/new\?title=Leaderboard%20entry/);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('devtrials:1:');
});
