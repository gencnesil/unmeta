import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const response = await page.request.post('/api/auth/login/', {
      form: { username: 'login', password: 'playwright-test-password' },
      headers: { Origin: 'http://127.0.0.1:3100' },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(303);
    expect(response.headers()['set-cookie']).toContain('unmeta_session=');
    await use(page);
  },
});
export { expect };
