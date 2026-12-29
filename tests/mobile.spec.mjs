import { expect } from '@playwright/test';
import { test, games } from './site.mjs';
import { touch } from './touch.mjs';
import { verifyCacheReady, reopenOffline } from './offline.mjs';

async function checkWidth(page) {
  // A missing viewport meta tag can make a desktop layout appear to fit by zooming out.
  const { width } = page.viewportSize();
  const dimensions = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
  for (const actual of dimensions) expect(Math.abs(actual - width)).toBeLessThanOrEqual(1);
}

for (const game of games) {
  if (!Object.hasOwn(touch, game.slug)) throw new Error('Add a scenario for ' + game.slug + ' in tests/touch.mjs');

  test(game.slug + ' | mobile layout and touch gameplay', async ({ page, site, browserName }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await test.step('Open the device installation guide from the gallery', async () => {
      await page.goto(site.url);
      const install = page.getByRole('button', { name: 'Install ' + game.title, exact: true });
      await expect(install).toBeVisible();
      await checkWidth(page);
      // Exercise the manual path even when Chromium offers native installation.
      await page.evaluate(() => Object.defineProperty(navigator, 'install', { value: undefined }));
      await install.tap();
      const guide = page.getByRole('dialog', { name: 'Install ' + game.title });
      await expect(guide.getByRole('combobox')).toHaveValue(browserName === 'webkit' ? 'ios' : 'android');
      await guide.getByRole('button', { name: 'Continue to game' }).tap();
      await expect(guide).toHaveCount(0);
      await expect(page).toHaveURL(new URL(game.url, site.url).href);
      await checkWidth(page);
    });

    await test.step('Play using touch controls', () => touch[game.slug](page, browserName));
    await checkWidth(page);
    expect(errors).toEqual([]);
  });

  test(game.slug + ' | offline touch gameplay', async ({ context, page, site, browserName }) => {
    const errors = [];
    context.on('weberror', error => errors.push(error.error().message));
    await test.step('Cache the game on its first online visit', async () => {
      const url = new URL(game.url, site.url).href;
      await page.goto(url);
      await verifyCacheReady(page, url);
    });
    const offline = await reopenOffline(context, site, game);
    await checkWidth(offline);
    await test.step('Play offline using touch controls', () => touch[game.slug](offline, browserName));
    await checkWidth(offline);
    expect(errors, 'Uncaught browser errors').toEqual([]);
  });
}
