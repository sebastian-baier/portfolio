import { expect, type Page, test } from '@playwright/test';

const studies = [
  { path: '/work/hr-platform/', steps: 5 },
  { path: '/work/coding-agents/', steps: 6 },
  { path: '/work/ai-enablement/', steps: 6 },
  { path: '/work/web-development-unit/', steps: 8 },
  { path: '/work/learning-platform/', steps: 5 },
  { path: '/work/maintenance-dashboard/', steps: 5 },
];

const stage = (page: Page) => page.locator('.story-visual .story-stage');
const thumbnails = (page: Page) => page.locator('.story-thumbnail');

for (const { path, steps } of studies) {
  test.describe(path, () => {
    test('the visual follows the text', async ({ page }) => {
      await page.goto(path);
      await expect(stage(page)).toHaveAttribute('data-step', '1');

      for (const step of [...Array(steps).keys(), ...[...Array(steps).keys()].reverse()]) {
        await page
          .locator('[data-story-step]')
          .nth(step)
          .evaluate((element) => {
            element.scrollIntoView({ block: 'center' });
          });
        await expect(stage(page)).toHaveAttribute('data-step', String(step + 1));
        await expect(stage(page)).toBeInViewport({ ratio: 0.9 });
      }
    });

    test('jumping to the end shows the last scene', async ({ page }) => {
      await page.goto(path);
      await expect(stage(page)).toHaveAttribute('data-step', '1');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(stage(page)).toHaveAttribute('data-step', String(steps));
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect(stage(page)).toHaveAttribute('data-step', '1');
    });

    test('reduced motion shows the finished story', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(path);
      await expect(page.locator('.story')).toHaveAttribute('data-mode', 'final');
      await expect(stage(page)).toHaveAttribute('data-step', String(steps));
    });

    test('printing shows the finished story', async ({ page }) => {
      await page.goto(path);
      await expect(stage(page)).toHaveAttribute('data-step', '1');
      await page.emulateMedia({ media: 'print' });
      await expect(stage(page)).toHaveAttribute('data-step', String(steps));
    });
  });
}

test('home page thumbnails play once and end on the finished story', async ({ page }) => {
  // Two seconds per step, and on phones the thumbnails play one after another.
  test.setTimeout(120_000);
  await page.goto('/');
  for (const [index, { steps }] of studies.entries()) {
    // Each thumbnail plays when it comes into view. On phones the cards are stacked.
    await thumbnails(page).nth(index).scrollIntoViewIfNeeded();
    await expect(thumbnails(page).nth(index)).toHaveAttribute('data-step', String(steps), {
      timeout: 20_000,
    });
  }
});

test('with reduced motion the thumbnails do not play', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const [index, { steps }] of studies.entries()) {
    await expect(thumbnails(page).nth(index)).toHaveAttribute('data-step', String(steps));
  }
});

async function expectStripsToPlay(page: Page) {
  await page.goto('/');
  for (const strip of await page.locator('.comic-strip').all()) {
    await strip.scrollIntoViewIfNeeded();
    await expect(strip).toHaveAttribute('data-step', '4', { timeout: 8000 });
    await expect(strip.locator('li')).toHaveCount(4);
  }
}

test('comic strips play once and end with all four pictures', async ({ page }) => {
  await expectStripsToPlay(page);
});

test.describe('on a phone held sideways', () => {
  test.use({ viewport: { width: 844, height: 390 } });

  test('comic strips play, although they are taller than the screen', async ({ page }) => {
    await expectStripsToPlay(page);
  });
});

test('turning the screen moves the line where a step counts as read', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/work/hr-platform/');
  await expect(stage(page)).toHaveAttribute('data-step', '1');
  await page.setViewportSize({ width: 390, height: 844 });
  // Step 2 at half height: read on a phone, not yet read next to the visual.
  await page
    .locator('[data-story-step]')
    .nth(1)
    .evaluate((element) => {
      window.scrollBy(0, element.getBoundingClientRect().top - window.innerHeight * 0.5);
    });
  await expect(stage(page)).toHaveAttribute('data-step', '2');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the comic strips are complete', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.comic-strip')).toHaveCount(3);
    for (const picture of await page.locator('.comic-strip svg').all()) {
      await expect(picture).toBeVisible();
    }
  });

  for (const { path, steps } of studies) {
    test(`${path} shows the finished story`, async ({ page }) => {
      await page.goto(path);
      await expect(stage(page)).toBeVisible();
      await expect(stage(page)).toHaveAttribute('data-step', String(steps));
    });
  }

  test('the home page shows all thumbnails', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.story-thumbnail svg')).toHaveCount(studies.length);
    for (const thumbnail of await page.locator('.story-thumbnail svg').all()) {
      await expect(thumbnail).toBeVisible();
    }
  });
});
