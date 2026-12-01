import { test, expect } from '@playwright/test';

test('login, invalid credentials, reload and logout protect the workspace', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await expect(page).toHaveURL('/login/');
  await expect(page.getByRole('button', { name: 'Görsel seç' })).toHaveCount(0);
  await page.getByLabel('Kullanıcı adı').fill('login');
  await page.getByLabel('Şifre').fill('wrong');
  await page.getByRole('button', { name: 'Giriş yap' }).click();
  await expect(page.getByRole('alert')).toHaveText('Kullanıcı adı veya şifre hatalı.');
  await page.getByLabel('Kullanıcı adı').fill('login');
  await page.getByLabel('Şifre').fill('playwright-test-password');
  await page.getByRole('button', { name: 'Giriş yap' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('button', { name: 'Görsel seç' })).toBeVisible();
  const session = (await context.cookies()).find((cookie) => cookie.name === 'unmeta_session');
  expect(session?.httpOnly).toBe(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Görsel seç' })).toBeVisible();
  await page.getByRole('button', { name: 'Çıkış yap' }).click();
  await expect(page).toHaveURL('/login/');
  await page.goto('/');
  await expect(page).toHaveURL('/login/');
});

test('forged cookies do not grant access and robots block every crawler', async ({
  context,
  page,
  request,
}) => {
  await context.addCookies([
    { name: 'unmeta_session', value: 'forged', url: 'http://127.0.0.1:3100' },
  ]);
  await page.goto('/');
  await expect(page).toHaveURL('/login/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain('User-Agent: *');
  expect(await robots.text()).toContain('Disallow: /');
  const response = await request.get('/', { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()['x-robots-tag']).toContain('noindex');
  expect(response.headers()['cache-control']).toContain('no-store');
});

test('old Unmeta offline caches are removed without touching other applications', async ({
  page,
}) => {
  await page.goto('/login/');
  await page.evaluate(async () => {
    await caches.open('unmeta-static-old');
    await caches.open('other-application');
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => caches.keys())).not.toContain('unmeta-static-old');
  expect(await page.evaluate(() => caches.keys())).toContain('other-application');
});
