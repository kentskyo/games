import { expect } from '@playwright/test';

// Check the whole control group together. Scrolling to each control separately
// could mask clipping or a button covering the center of another button.
async function checkTargets(targets, count) {
  await expect(targets).toHaveCount(count);
  const problems = await targets.evaluateAll(elements => elements.flatMap(element => {
    const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
    const hit = document.elementFromPoint(left + width / 2, top + height / 2);
    const name = element.id || element.textContent || element.className;
    if (left < -1 || top < -1 || right > innerWidth + 1 || bottom > innerHeight + 1) return [name + ' clipped'];
    if (width < 24 || height < 24) return [name + ' smaller than 24 CSS pixels'];
    if (!element.contains(hit)) return [name + ' covered'];
    return [];
  }));
  expect(problems).toEqual([]);
}

async function moveStick(page, browserName) {
  const stick = page.locator('#pad .stick:visible');
  const { x, y, width, height } = await stick.boundingBox();
  // Observe the knob before the pointer-up handler recenters it, even if a tap
  // starts and ends between animation frames.
  await stick.evaluate(element => {
    element.addEventListener('pointerup', event => {
      const knob = element.querySelector('.knob').getBoundingClientRect();
      const base = element.getBoundingClientRect();
      window.stickMoved = event.pointerType === 'touch' && knob.x + knob.width / 2 > base.x + base.width * 0.65;
    }, { capture: true, once: true });
  });
  await page.touchscreen.tap(x + width * 0.8, y + height / 2);
  expect(await page.evaluate(() => window.stickMoved)).toBe(true);
  await expect(stick.locator('.knob')).toHaveCSS('transform', 'none');

  // Chromium also exposes held touch and drag through the DevTools protocol.
  if (browserName === 'chromium') {
    const cdp = await page.context().newCDPSession(page);
    const point = { x: x + width / 2, y: y + height / 2 };
    const start = await page.evaluate(() => P[lead].x);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    try {
      point.x += width * 0.3;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
      await expect.poll(() => page.evaluate(() => P[lead].x)).toBeGreaterThan(start + 5);
    } finally {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    }
    await expect(stick.locator('.knob')).toHaveCSS('transform', 'none');
  }
}

export const touch = {
  async balloons(page) {
    const secret = page.getByLabel('Secret word or phrase');
    await expect(secret).toHaveAttribute('type', 'text');
    await expect(secret).toHaveClass(/\bmasked\b/);
    await expect(secret).toHaveCSS('-webkit-text-security', 'disc');
    await secret.tap();
    await expect(secret).toBeFocused();
    await secret.fill('MOON');
    await page.getByRole('button', { name: 'Show secret' }).tap();
    await expect(secret).not.toHaveClass(/\bmasked\b/);
    await expect(secret).toHaveCSS('-webkit-text-security', 'none');
    await expect(page.getByRole('button', { name: 'Hide secret' })).toBeVisible();
    await page.getByRole('button', { name: /Lock it in/ }).tap();
    await page.getByRole('button', { name: /Ready to guess/ }).tap();
    await page.locator('#keys').scrollIntoViewIfNeeded();
    await checkTargets(page.locator('#keys button'), 26);
    await page.locator('#keyZ').tap();
    await expect(page.locator('#keyZ')).toBeDisabled();
    await expect(page.locator('#status')).toContainText('5 balloons left');
    await page.locator('#keyO').tap();
    await expect(page.locator('#slots i')).toHaveText(['', 'O', 'O', '']);
    await page.locator('#keyM').tap();
    await page.locator('#keyN').tap();
    await expect(page.getByRole('heading', { name: 'Bunny saved!' })).toBeVisible();
    await expect(page.locator('.score strong')).toHaveText(['0', '1']);
    // Check the victory sound through the media URL, including its version query.
    // Mobile browsers can request only a range of bytes from a cached sound.
    const audio = await page.evaluate(async () => {
      const response = await fetch(sugoi.src, { headers: { Range: 'bytes=0-3' } });
      return { status: response.status, header: await response.text() };
    });
    expect(audio).toEqual({ status: 206, header: 'RIFF' });
    await page.getByRole('button', { name: /Swap roles/ }).tap();
    await expect(page.getByText('Player 2 • Word setter')).toBeVisible();
    await expect(secret).toHaveValue('');
  },

  async 'bens-black-dragon-battle'(page, browserName) {
    await checkTargets(page.locator('#menu.home button'), 5);
    await expect(page.locator('#offline')).toBeInViewport({ ratio: 0.99 });
    await page.getByRole('button', { name: 'Single Player' }).tap();
    await page.getByRole('button', { name: 'Easy' }).tap();
    await page.getByRole('button', { name: 'Start adventure' }).tap();
    await expect(page.locator('canvas')).toBeInViewport({ ratio: 0.99 });
    await expect.poll(() => page.evaluate(() => bg.naturalWidth)).toBeGreaterThan(0);
    await checkTargets(page.locator('#pause, #pad .key:visible'), 5);
    await moveStick(page, browserName);
    await page.getByText('Smash', { exact: true }).tap();
    await expect.poll(() => page.evaluate(() => P[lead].en)).toBeLessThan(100);
    expect(await page.evaluate(() => E.length)).toBeGreaterThan(0);
    await page.getByText('★', { exact: true }).filter({ visible: true }).tap();
    // Spirit spends the charge and the next simulation tick removes defeated enemies.
    // Spawning wave two takes at least 41 rendered frames, which can be slow in CI.
    await expect.poll(() => page.evaluate(() => ({
      spentCharge: charge < 100,
      clearedWave: E.length === 0 || wave > 1,
    }))).toEqual({ spentCharge: true, clearedWave: true });
    await page.locator('#pause').tap();
    await expect(page.getByRole('heading', { name: 'Trail paused' })).toBeVisible();
    await page.getByRole('button', { name: 'Resume' }).tap();
    await expect(page.locator('#pause')).toBeVisible();

    // Co-op replaces the solo pad with two sets of controls sharing one screen.
    await page.locator('#pause').tap();
    await page.getByRole('button', { name: 'Title screen' }).tap();
    await page.getByRole('button', { name: 'Two Players' }).tap();
    await page.getByRole('button', { name: 'Start adventure' }).tap();
    await checkTargets(page.locator('#pause, #pad .key:visible'), 9);
    await page.getByText('Smash', { exact: true }).tap();
    await page.getByText('Howl', { exact: true }).tap();
    await expect.poll(() => page.evaluate(() => P.map(player => player.en < 100))).toEqual([true, true]);
  },
};
