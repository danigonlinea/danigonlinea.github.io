import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const EN_ROUTES = [
  '/',
  '/work',
  '/work/watson-token-architecture-ci',
  '/work/ai-harness-context-engineering',
  '/work/multi-agent-code-review',
  '/work/ai-cli-orchestrator',
  '/work/engineering-beyond-code-platform',
  '/blog',
  '/blog/building-this-site-with-ai-adversarial-review',
  '/blog/working-with-coding-agents-verification-first',
  '/now',
  '/about',
];

const ES_ROUTES = [
  '/es',
  '/es/work',
  '/es/work/watson-token-architecture-ci',
  '/es/work/ai-harness-context-engineering',
  '/es/work/multi-agent-code-review',
  '/es/work/ai-cli-orchestrator',
  '/es/work/engineering-beyond-code-platform',
  '/es/blog',
  '/es/blog/building-this-site-with-ai-adversarial-review',
  '/es/blog/working-with-coding-agents-verification-first',
  '/es/now',
  '/es/about',
];

const ALL_ROUTES = [...EN_ROUTES, ...ES_ROUTES];

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

test.use({ colorScheme: 'dark' });

for (const route of ALL_ROUTES) {
  const expectedLang = route === '/es' || route.startsWith('/es/') ? 'es' : 'en';

  test(`route ${route} renders cleanly with zero WCAG 2.2 AA violations (dark & light)`, async ({
    page,
  }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    // Language attribute & single h1 per page
    await expect(page.locator('html')).toHaveAttribute('lang', expectedLang);
    await expect(page.locator('h1')).toHaveCount(1);

    // hreflang alternates present
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveCount(1);

    // Dark theme axe check
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(darkResults.violations, `Dark axe violations on ${route}`).toEqual([]);

    // Switch to light theme via toggle and wait for color transitions to settle
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(250);

    const lightResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(lightResults.violations, `Light axe violations on ${route}`).toEqual([]);
  });
}

for (const mobileRoute of [
  '/',
  '/es',
  '/work/ai-harness-context-engineering',
  '/es/work/ai-harness-context-engineering',
  '/blog',
  '/es/blog',
]) {
  test(`mobile viewport (375x812) axe WCAG 2.2 AA clean on ${mobileRoute} (dark & light)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(mobileRoute);

    const darkResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(darkResults.violations, `Mobile dark axe violations on ${mobileRoute}`).toEqual([]);

    await page.locator('#theme-toggle').click();
    await page.waitForTimeout(250);

    const lightResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(lightResults.violations, `Mobile light axe violations on ${mobileRoute}`).toEqual([]);
  });
}

test('language switcher navigates cleanly between EN and ES routes', async ({ page }) => {
  await page.goto('/work/ai-harness-context-engineering');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.locator('.lang-switch').click();
  await expect(page).toHaveURL(/\/es\/work\/ai-harness-context-engineering$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');

  await page.locator('.lang-switch').click();
  await expect(page).toHaveURL(/\/work\/ai-harness-context-engineering$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('homepage hero avoids duplicate name/company/location and highlights harness/context engineering', async ({
  page,
}) => {
  for (const home of ['/', '/es']) {
    await page.goto(home);
    const heroText = await page.locator('.hero-intro').innerText();
    expect(heroText).not.toContain('Daniel González');
    expect(heroText).not.toContain('Docplanner');
    expect(heroText).not.toContain('Spain');
    expect(heroText).not.toContain('España');

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('Jul 2021');
    expect(bodyText.toLowerCase()).toContain('harness');
    expect(bodyText.toLowerCase()).toContain('context engineering');
  }
});

test('respects system prefers-color-scheme: light on first visit', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await context.close();
});

test('theme preference persists across page reloads and language switches', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.locator('.lang-switch').click();
  await expect(page).toHaveURL(/\/es$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('skip link moves keyboard focus to main landmark', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('homepage restores scroll on back navigation and resets on explicit brand click', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.waitForTimeout(100);

  await page.locator('a[href="/work"]').first().click();
  await expect(page).toHaveURL(/\/work$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);

  // Explicit click on brand link from internal page should land cleanly at top of /
  await page.locator('a[href="/work"]').first().click();
  await expect(page).toHaveURL(/\/work$/);
  await page.locator('header .brand').click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(150);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

for (const vp of VIEWPORTS) {
  test(`no horizontal overflow on / and /es at ${vp.width}x${vp.height}`, async ({ page }) => {
    await page.setViewportSize(vp);
    for (const home of ['/', '/es']) {
      await page.goto(home);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow on ${home} at ${vp.width}px`).toBeLessThanOrEqual(1);
    }
  });
}

for (const route of ALL_ROUTES) {
  test(`no horizontal overflow on ${route} at 320px mobile`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `320px overflow on ${route}`).toBeLessThanOrEqual(1);
  });
}

test('200% text scaling on / and /es reflows without horizontal overflow at 1280px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const home of ['/', '/es']) {
    await page.goto(home);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await page.waitForTimeout(100);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `200% zoom overflow on ${home}`).toBeLessThanOrEqual(1);
  }
});

test('EN & ES RSS feeds, sitemap, and PNG Open Graph image are served', async ({ request }) => {
  const rssEn = await request.get('/rss.xml');
  expect(rssEn.status()).toBe(200);
  expect(await rssEn.text()).toContain('<rss');

  const rssEs = await request.get('/es/rss.xml');
  expect(rssEs.status()).toBe(200);
  expect(await rssEs.text()).toContain('<rss');

  const sitemapRes = await request.get('/sitemap-index.xml');
  expect(sitemapRes.status()).toBe(200);

  const ogRes = await request.get('/og-default.png');
  expect(ogRes.status()).toBe(200);
  expect(ogRes.headers()['content-type']).toContain('image/png');
});
