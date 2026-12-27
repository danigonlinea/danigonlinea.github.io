import { expect, test } from '@playwright/test';

const measurementId = process.env.PUBLIC_GA_MEASUREMENT_ID?.trim();
const productionOrigin = 'https://danigonlinea.github.io';

test('analytics stays inactive on non-production hosts and tracks properly on production host', async ({
  page,
  context,
  baseURL,
}) => {
  const tagRequests: string[] = [];
  await page.route('https://www.googletagmanager.com/**', (route) => {
    tagRequests.push(route.request().url());
    return route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });

  // Non-production hosts (localhost / 127.0.0.1 / Lighthouse CI) must never fire GA4 hits.
  await page.goto('/');
  const panel = page.getByRole('region', { name: 'Analytics cookies' });
  const settingsButton = page.getByRole('button', { name: 'Cookie settings' });

  if (!measurementId) {
    await expect(panel).toHaveCount(0);
    await expect(settingsButton).toHaveCount(0);
    expect(tagRequests).toEqual([]);
    return;
  }

  await expect(panel).toBeHidden();
  await expect(settingsButton).toBeHidden();
  expect(tagRequests).toEqual([]);

  // Serve the compiled local dist/ under the production origin to test the real GA4 consent flow.
  const localOrigin = baseURL ?? 'http://127.0.0.1:4399';
  await page.route(`${productionOrigin}/**`, async (route) => {
    const incoming = new URL(route.request().url());
    const localUrl = new URL(incoming.pathname + incoming.search, localOrigin).toString();
    const response = await route.fetch({ url: localUrl });
    await route.fulfill({ response });
  });

  await page.goto(`${productionOrigin}/`);
  const googleTag = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  await expect(panel).toBeVisible();
  await expect.poll(() => tagRequests).toEqual([googleTag]);
  const dataLayer: unknown = await page.evaluate(() => Reflect.get(window, 'dataLayer'));
  expect(dataLayer).toEqual([
    expect.objectContaining({ 0: 'js', 1: expect.any(Date) }),
    expect.objectContaining({
      0: 'config',
      1: measurementId,
      2: {
        cookie_expires: 180 * 24 * 60 * 60,
        cookie_update: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      },
    }),
  ]);

  const cookieNames = ['_ga', `_ga_${measurementId.slice(2)}`];
  await context.addCookies(
    cookieNames.map((name) => ({ name, value: 'test', url: `${productionOrigin}/` })),
  );
  await panel.getByRole('button', { name: 'Reject analytics cookies' }).click();
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), measurementId)).toBe(
    true,
  );
  expect(await context.cookies()).toEqual([]);

  await page.goto(`${productionOrigin}/es/`);
  const spanishPanel = page.getByRole('region', { name: 'Cookies de analítica' });
  await expect(spanishPanel).toBeHidden();
  expect(tagRequests).toEqual([googleTag]);

  const settings = page.getByRole('button', { name: 'Preferencias de cookies' });
  await settings.focus();
  await page.keyboard.press('Enter');
  await expect(spanishPanel.getByText('Cookies de analítica', { exact: true })).toBeFocused();
  await spanishPanel.getByRole('button', { name: 'Aceptar cookies de analítica' }).click();
  await expect.poll(() => tagRequests).toEqual([googleTag, googleTag]);
  await expect(settings).toBeFocused();

  await page.reload();
  await expect.poll(() => tagRequests).toEqual([googleTag, googleTag, googleTag]);
  await expect(spanishPanel).toBeHidden();

  await context.addCookies(
    cookieNames.map((name) => ({ name, value: 'test', url: `${productionOrigin}/` })),
  );
  await settings.click();
  await spanishPanel.getByRole('button', { name: 'Rechazar cookies de analítica' }).click();
  await expect(settings).toBeFocused();
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), measurementId)).toBe(
    true,
  );
  expect(await context.cookies()).toEqual([]);
  await page.goto(`${productionOrigin}/de/`);
  const germanPanel = page.getByRole('region', { name: 'Analyse-Cookies' });
  await expect(germanPanel).toBeHidden();
  await expect(page.getByRole('button', { name: 'Cookie-Einstellungen' })).toBeVisible();

  await page.goto(`${productionOrigin}/blog/`);
  await expect(panel).toBeHidden();
  expect(tagRequests).toEqual([googleTag, googleTag, googleTag]);
});
