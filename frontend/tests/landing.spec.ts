import { test, expect, type Page } from '@playwright/test';

async function seek(page: Page, fraction: number) {
  await page.evaluate(
    (p) =>
      window.scrollTo({
        top: (document.documentElement.scrollHeight - innerHeight) * p,
        behavior: 'instant',
      }),
    fraction,
  );
}

test('the creator journey is reversible and skip moves keyboard focus to registration', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Human influence.');
  await expect(page.getByRole('link', { name: 'Explore creators' })).toHaveAttribute(
    'href',
    '/explore',
  );
  await page.getByRole('button', { name: 'Skip experience' }).click();
  await expect(page.locator('#cu-end')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Start your first campaign' })).toHaveAttribute(
    'href',
    '/register/brand',
  );
  await expect(page.getByRole('link', { name: 'Become a creator' })).toHaveAttribute(
    'href',
    '/register/creator',
  );
  await seek(page, 0.88);
  await page.getByRole('button', { name: 'Pause ad' }).click();
  await expect(page.getByRole('button', { name: 'Play ad' })).toBeVisible();
  await seek(page, 0.625);
  await expect(page.getByText('Voice permission granted')).toBeVisible();
  await seek(page, 0.42);
  await expect(page.getByText('Voice permission granted')).toBeHidden();
  await expect(page.getByText('98% match')).toBeVisible();
  await seek(page, 0);
  await page.getByRole('link', { name: 'Start creating' }).click();
  await expect(page).toHaveURL(/\/register\/brand$/);
});

test('reduced motion on mobile keeps navigation and the full campaign available', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Open navigation' });
  await menu.click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await seek(page, 0.88);
  await expect(page.getByText('Creator approved')).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pause ad' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Next scene, Campaigns' }).click();
  await expect(page.getByRole('link', { name: 'Become a creator' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});
