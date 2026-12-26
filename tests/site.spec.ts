import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const ARTICLE = '/blog/spec-driven-development-design-system-components-figma/';
const CASE_STUDY = '/work/watson-token-architecture-ci/';
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const TEMPLATES = [
  ['home', '/', '/es/'],
  ['blog index', '/blog/', '/es/blog/'],
  ['article', ARTICLE, `/es${ARTICLE}`],
  ['case study', CASE_STUDY, `/es${CASE_STUDY}`],
  ['work hub', '/work/', '/es/work/'],
  ['about hub', '/about/', '/es/about/'],
  ['404', '/missing-page'],
] as const;

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
  expect(overflow, `${page.url()} at ${page.viewportSize()?.width}px`).toBeLessThanOrEqual(1);
}

for (const [template, ...routes] of TEMPLATES) {
  test(`${template} passes axe and reflows at 320px in both themes`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(template === '404' ? 404 : 200);
      if (template === '404') {
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
        await expect(page.locator('meta[property="og:locale:alternate"]')).toHaveCount(0);
      }
      const html = page.locator('html');
      const isSpanish = route.startsWith('/es/');
      await expect(html).toHaveAttribute('lang', isSpanish ? 'es' : 'en');
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      for (const colorScheme of ['dark', 'light'] as const) {
        await page.emulateMedia({ colorScheme });
        await expect(html).toHaveAttribute('data-theme', colorScheme);
        await expectNoHorizontalOverflow(page);
        const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        expect(violations, `${route} in ${colorScheme}`).toEqual([]);
      }
    }
  });
}

test('language switch and canonical URLs agree for the same article', async ({ page }) => {
  await page.goto(ARTICLE);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new RegExp(`^https://[^/]+${ARTICLE}$`),
  );
  await expect(page.locator('link[hreflang="es"]')).toHaveAttribute(
    'href',
    new RegExp(`/es${ARTICLE}$`),
  );

  await page.getByRole('link', { name: /Cambiar a español/ }).click();
  await expect(page).toHaveURL(new RegExp(`/es${ARTICLE}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
    'href',
    new RegExp(`^https://[^/]+${ARTICLE}$`),
  );

  await page.getByRole('link', { name: /Switch to English/ }).click();
  await expect(page).toHaveURL(new URL(ARTICLE, page.url()).href);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('home anchor, brand reveal, and browser history work together', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const brand = page.locator('header .brand');
  await expect(brand).toHaveCSS('opacity', '0');

  await page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Experience' })
    .click();
  await expect(page).toHaveURL(/\/#experience$/);
  await expect(page.locator('#experience')).toBeFocused();
  await expect(brand).toHaveCSS('opacity', '1');

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(brand).toHaveCSS('opacity', '0');

  await page.goto('/');
  const blogLink = page.locator('#blog').getByRole('link', { name: 'View all blog posts →' });
  await blogLink.scrollIntoViewIfNeeded();
  const previousScroll = await page.evaluate(() => window.scrollY);
  expect(previousScroll).toBeGreaterThan(0);
  await blogLink.click();
  await expect(page).toHaveURL(/\/blog\/$/);

  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect
    .poll(() => page.evaluate((previous) => Math.abs(window.scrollY - previous), previousScroll))
    .toBeLessThanOrEqual(2);

  await blogLink.click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await brand.click();
  await expect(page).toHaveURL(/\/$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(brand).toHaveCSS('opacity', '0');
});

test('theme starts from the system preference and a manual choice survives a reload', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');

  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('link', { name: /Cambiar a español/ }).click();
  await expect(page).toHaveURL(/\/es\/$/);
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test('home reflows at header breakpoints, wide screens, and 200% text size', async ({ page }) => {
  for (const home of ['/', '/es/']) {
    await page.goto(home);

    for (const width of [375, 390, 768, 832, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoHorizontalOverflow(page);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await expectNoHorizontalOverflow(page);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the site follows the system theme and hides the inactive toggle', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/es/');
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.locator('#theme-toggle')).toBeHidden();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(245, 246, 247)');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(9, 11, 13)');
  });
});
