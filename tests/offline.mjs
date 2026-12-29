import { expect, test } from '@playwright/test';

function cacheStatus(page) {
  // The closing install guide also quotes this message.
  return page.getByText('Game cached for offline play', { exact: true }).filter({ visible: true });
}

export async function verifyCacheReady(page, url) {
  await expect(cacheStatus(page)).toBeVisible();
  const registration = await page.evaluate(async () => {
    const worker = await navigator.serviceWorker.ready;
    return { scope: worker.scope, script: worker.active.scriptURL };
  });
  expect(registration).toEqual({ scope: url, script: url + 'sw.js' });
}

export async function reopenOffline(context, site, game) {
  const url = new URL(game.url, site.url).href;
  const offline = await test.step('Close online pages and disconnect the origin', async () => {
    // Keep the profile alive, but discard every loaded game and its in-memory state.
    const blank = await context.newPage();
    for (const page of context.pages()) if (page !== blank) await page.close();
    await site.stop();
    await context.setOffline(true);
    return blank;
  });

  await test.step('Reopen both offline URLs through the game service worker', async () => {
    for (const target of [url + 'index.html', url]) {
      const response = await offline.goto(target);
      expect(response.ok(), target).toBe(true);
      expect(response.fromServiceWorker(), target).toBe(true);
      expect(await offline.evaluate(() => navigator.onLine)).toBe(false);
      expect(await offline.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toBe(url + 'sw.js');
      await expect(offline).toHaveTitle(game.title);
      await expect(cacheStatus(offline)).toBeVisible();
    }
  });
  return offline;
}
