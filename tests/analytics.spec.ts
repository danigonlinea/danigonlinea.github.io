import { expect, test } from '@playwright/test';

const measurementId = process.env.PUBLIC_GA_MEASUREMENT_ID?.trim();

test('analytics waits for consent, remembers choices, and stops on rejection', async ({
  page,
  context,
}) => {
  const tagRequests: string[] = [];
  await page.route('https://www.googletagmanager.com/**', (route) => {
    tagRequests.push(route.request().url());
    return route.fulfill({ contentType: 'application/javascript', body: '' });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const panel = page.getByRole('region', { name: 'Analytics cookies' });

  if (!measurementId) {
    await expect(panel).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Cookie settings' })).toHaveCount(0);
    expect(tagRequests).toEqual([]);
    return;
  }

  const googleTag = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  await expect(panel).toBeVisible();
  expect(tagRequests).toEqual([]);
  expect(await page.evaluate(() => Reflect.get(window, 'dataLayer'))).toBeUndefined();
  await panel.getByRole('button', { name: 'Accept analytics cookies' }).click();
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
    cookieNames.map((name) => ({ name, value: 'test', url: new URL('/', page.url()).href })),
  );
  await page.getByRole('button', { name: 'Cookie settings' }).click();
  await panel.getByRole('button', { name: 'Reject analytics cookies' }).click();
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), measurementId)).toBe(
    true,
  );
  expect(await context.cookies()).toEqual([]);

  await page.goto('/es');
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
    cookieNames.map((name) => ({ name, value: 'test', url: new URL('/', page.url()).href })),
  );
  await settings.click();
  await spanishPanel.getByRole('button', { name: 'Rechazar cookies de analítica' }).click();
  await expect(settings).toBeFocused();
  expect(await page.evaluate((id) => Reflect.get(window, `ga-disable-${id}`), measurementId)).toBe(
    true,
  );
  expect(await context.cookies()).toEqual([]);
  await page.goto('/blog');
  await expect(panel).toBeHidden();
  expect(tagRequests).toEqual([googleTag, googleTag, googleTag]);
});
