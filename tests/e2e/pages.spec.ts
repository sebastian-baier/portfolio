import { expect, test } from '@playwright/test';

const pages = [
  '/',
  '/work/learning-platform/',
  '/work/hr-platform/',
  '/work/coding-agents/',
  '/work/maintenance-dashboard/',
  '/work/ai-enablement/',
  '/work/web-development-unit/',
  '/impressum/',
  '/datenschutz/',
];

for (const path of pages) {
  test(`${path} renders cleanly`, async ({ page }) => {
    const errors: string[] = [];
    const hosts = new Set<string>();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('request', (request) => hosts.add(new URL(request.url()).host));

    const response = await page.goto(path, { waitUntil: 'networkidle' });

    expect(response?.status()).toBe(200);
    expect([...hosts], 'nothing is loaded from other hosts').toEqual(['localhost:4173']);
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('home page links to every case study', async ({ page }) => {
  await page.goto('/');
  for (const path of pages.filter((path) => path.startsWith('/work/'))) {
    await expect(page.locator(`#work a[href="${path}"]`)).toBeVisible();
  }
});

test('every skill links to a place that exists', async ({ page }) => {
  await page.goto('/');
  const links = await page
    .locator('#skills a')
    .evaluateAll((all) => all.map((link) => (link as HTMLAnchorElement).href));
  expect(links.length).toBeGreaterThan(0);
  for (const link of links) {
    const response = await page.goto(link);
    expect(response === null || response.ok()).toBe(true);
    const hash = new URL(link).hash;
    if (hash) await expect(page.locator(hash)).toHaveCount(1);
  }
});

test('unknown pages show the 404 page', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Back to the home page' })).toBeVisible();
});
