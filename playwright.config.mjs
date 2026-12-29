import { defineConfig, devices } from '@playwright/test';

const mobile = ['iPhone 14', 'iPad Pro 11', 'Pixel 7'].flatMap(model =>
  ['portrait', 'landscape'].map(orientation => {
    const profile = devices[orientation === 'portrait' ? model : model + ' landscape'];
    const browserName = profile.defaultBrowserType;
    return {
      name: model + ' ' + orientation,
      testMatch: '**/mobile.spec.mjs',
      use: {
        ...profile,
        browserName,
        // Use the same full Chromium build as the desktop install tests.
        channel: browserName === 'chromium' ? 'chromium' : undefined,
      },
    };
  })
);

export default defineConfig({
  testDir: './tests',
  workers: 2,
  projects: [
    { name: 'desktop', testMatch: '**/gallery.spec.mjs' },
    ...mobile,
  ],
  forbidOnly: !!process.env.CI,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
