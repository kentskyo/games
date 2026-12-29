import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import sirv from 'sirv';
import { gameplay } from './gameplay.mjs';

const games = JSON.parse(readFileSync('_site/games.json', 'utf8'));
if (!games.length) throw new Error('The staged gallery has no games to test.');
const installOnRunner = process.env.PWA_INSTALL === '1';

const test = base.extend({
  // A fresh, non-incognito profile lets Chromium perform its real installability checks.
  context: async ({ playwright }, use) => {
    const context = await playwright.chromium.launchPersistentContext('', {
      channel: 'chromium',
      headless: !installOnRunner,
      // Keep Chromium's app-window metrics and display mode instead of emulating a tab.
      viewport: null,
    });
    try { await use(context); }
    finally { await context.close(); }
  },
  site: async ({}, use) => {
    const serve = sirv('_site');
    const server = createServer((req, res) => {
      if (!req.url.startsWith('/games/')) return res.writeHead(404).end();
      req.url = req.url.slice('/games'.length);
      res.setHeader('Cache-Control', 'no-store');
      serve(req, res);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    async function stop() {
      if (!server.listening) return;
      const closed = once(server, 'close');
      server.close();
      server.closeAllConnections();
      await closed;
    }
    try { await use({ url: 'http://127.0.0.1:' + server.address().port + '/games/', stop }); }
    finally { await stop(); }
  },
});

for (const game of games) {
  test(game.slug + ' | gallery installation and offline gameplay', async ({ context, page, site }) => {
    expect(Object.hasOwn(gameplay, game.slug), 'Add an offline scenario for ' + game.slug + ' in tests/gameplay.mjs').toBe(true);
    const url = new URL(game.url, site.url).href;
    const manifest = new URL('game.webmanifest', url).href;
    // The closing guide also quotes this message until its asynchronous close event.
    const ready = page.getByText('Game cached for offline play', { exact: true }).filter({ visible: true });
    const errors = [];
    context.on('weberror', error => errors.push(error.error().message));

    await test.step('Check the gallery Install target and the manual installation path', async () => {
      await page.goto(site.url);
      const install = page.getByRole('button', { name: 'Install ' + game.title, exact: true });
      const open = page.getByRole('link', { name: 'Open ' + game.title, exact: true });
      await expect(open).toHaveAttribute('href', game.url);
      // Capture both consent outcomes. Real browser installation runs separately below.
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'install', {
          configurable: true,
          value: async options => {
            window.installRequest = options;
            if (!window.acceptInstall) throw new DOMException('Canceled by test', 'AbortError');
          },
        });
      });
      await install.click();
      await expect(page.getByRole('link', { name: 'Install from the game page' })).toHaveAttribute('href', url + '#install');
      expect(await page.evaluate(() => window.installRequest)).toEqual({ manifest, manifestId: url });
      await page.evaluate(() => { window.acceptInstall = true; });
      await install.click();
      await expect(page.getByText(/Open the app online once/)).toBeVisible();
      await page.evaluate(() => Object.defineProperty(navigator, 'install', { value: undefined }));
      await install.click();
      const guide = page.getByRole('dialog', { name: 'Install ' + game.title });
      await expect(guide).toBeVisible();
      await expect(page).toHaveURL(url);
      await guide.getByRole('combobox').selectOption('ios');
      await expect(guide.getByText('Add to Home Screen')).toBeVisible();
      await guide.getByRole('button', { name: 'Continue to game' }).click();
      await expect(guide).toHaveCount(0);
    });

    const browser = await context.browser().newBrowserCDPSession();
    const cdp = await context.newCDPSession(page);
    await test.step('Verify manifest, installability and service worker scope', async () => {
      await expect(ready).toBeVisible();
      const registration = await page.evaluate(async () => {
        const worker = await navigator.serviceWorker.ready;
        return { scope: worker.scope, script: worker.active.scriptURL };
      });
      expect(registration).toEqual({ scope: url, script: url + 'sw.js' });
      const app = await cdp.send('Page.getAppManifest');
      expect(app.url).toBe(manifest);
      expect(app.errors).toEqual([]);
      expect((await cdp.send('Page.getAppId')).appId, 'Chromium app identity must match the gallery request').toBe(url);
      expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors).toEqual([]);
    });

    if (installOnRunner) {
      await test.step('Install the PWA in the disposable runner profile', async () => {
        // Install from the actual page the gallery opened, using its linked manifest.
        await cdp.send('PWA.install', { manifestId: url });
        await browser.send('PWA.getOsAppState', { manifestId: url });
        await browser.send('PWA.changeAppUserSettings', { manifestId: url, displayMode: 'standalone' });
      });
    }

    await test.step('Close the online game and disconnect the origin', async () => {
      await page.goto('about:blank');
      for (const other of context.pages()) if (other !== page) await other.close();
      await site.stop();
      await context.setOffline(true);
    });

    await test.step('Reopen both offline URLs through the service worker', async () => {
      for (const target of [url + 'index.html', url]) {
        const response = await page.goto(target);
        expect(response.ok(), target).toBe(true);
        expect(response.fromServiceWorker(), target).toBe(true);
        await expect(page).toHaveTitle(game.title);
        await expect(ready).toBeVisible();
      }
    });

    let gamePage = page;
    if (installOnRunner) {
      await test.step('Launch the installed app offline', async () => {
        await page.goto('about:blank');
        const [app] = await Promise.all([
          context.waitForEvent('page'),
          browser.send('PWA.launch', { manifestId: url }),
        ]);
        await expect(app).toHaveURL(url);
        await expect(app).toHaveTitle(game.title);
        await expect.poll(() => app.evaluate(() => matchMedia('(display-mode: standalone)').matches)).toBe(true);
        gamePage = app;
      });
    }
    await test.step('Play offline', () => gameplay[game.slug](gamePage));
    expect(errors, 'Uncaught browser errors').toEqual([]);
  });
}
