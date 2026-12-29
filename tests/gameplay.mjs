import { expect } from '@playwright/test';

// Every published slug needs a playable scenario. Use real controls and assert an outcome.
export const gameplay = {
  async balloons(page) {
    await expect(page.locator('input[type="password"], form')).toHaveCount(0);
    for (const field of [
      page.getByLabel('Secret word or phrase'),
      page.getByLabel('Clue', { exact: false }),
    ]) {
      await expect(field).toHaveAttribute('type', 'text');
      await expect(field).toHaveAttribute('data-1p-ignore', '');
      await expect(field).toHaveAttribute('data-bwignore', '');
      await expect(field).toHaveAttribute('data-lpignore', 'true');
      await expect(field).toHaveAttribute('data-form-type', 'other');
      await expect(field).toHaveAttribute('data-protonpass-ignore', 'true');
    }
    // Player 2 wins once as the setter and twice as the guesser.
    for (const [round, guesses] of ['OMN', 'ABCDEF', 'OMN'].entries()) {
      await page.getByLabel('Secret word or phrase').fill('MOON');
      await page.getByLabel('Clue', { exact: false }).fill('Night sky');
      await page.getByRole('button', { name: /Lock it in/ }).click();
      await page.getByRole('button', { name: /Ready to guess/ }).click();
      await expect(page.getByText('Clue • Night sky')).toBeVisible();
      for (const letter of guesses) {
        await page.getByRole('button', { name: letter, exact: true }).click();
      }
      await expect(page.locator('#answer')).toHaveText('MOON');
      await expect(page.locator('.score strong')).toHaveText(['0', String(round + 1)]);
      if (round === 1) {
        await expect(page.getByText('Bunny is hopping mad!')).toBeVisible();
      } else {
        await expect(page.getByText('Bunny saved!')).toBeVisible();
        await expect.poll(() => page.evaluate(() => sugoi.ended), { message: 'Victory audio finished offline' }).toBe(true);
      }
      if (round < 2) await page.getByRole('button', { name: /Swap roles/ }).click();
    }
    await expect(page.getByText('Player 2 wins the match!')).toBeVisible();
  },

  async 'bens-black-dragon-battle'(page) {
    await page.getByRole('button', { name: 'Single Player' }).click();
    await page.getByRole('button', { name: 'Easy' }).click();
    await page.getByRole('button', { name: 'Start adventure' }).click();
    await expect(page.locator('canvas')).toBeVisible();
    // The HUD is painted on a canvas. Read the simulation without modifying it.
    await expect.poll(() => page.evaluate(() => bg.naturalWidth)).toBeGreaterThan(0);
    const startX = await page.evaluate(() => P[lead].x);
    await page.keyboard.down('d');
    await expect.poll(() => page.evaluate(() => P[lead].x)).toBeGreaterThan(startX + 5);
    await page.keyboard.up('d');
    await page.keyboard.press('r'); // Spirit of the Forest clears the first wave.
    await expect.poll(() => page.evaluate(() => wave)).toBe(2);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('heading', { name: 'Trail paused' })).toBeVisible();
    await page.getByRole('button', { name: 'Resume' }).click();
    await expect(page.locator('#pause')).toBeVisible();
  },
};
