import { test, expect } from '@playwright/test';

test('empty and failing public APIs never fall back to browser fixtures', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'marketplace_demo_store_v1',
      JSON.stringify({
        creatorProfile: { name: 'SeedOnlyCreator' },
        company: { name: 'SeedOnlyBrand' },
      }),
    ),
  );
  await page.route('**/api/marketplace/creators*', (route) =>
    route.fulfill({ json: { items: [], hasMore: false } }),
  );
  await page.route('**/api/marketplace/stats', (route) =>
    route.fulfill({ json: { creators: 0, categories: 0 } }),
  );
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Hub Demo/i })).toHaveCount(0);
  await expect(page.getByText('SeedOnlyCreator')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('marketplace_demo_store_v1'))).toBeNull();
  await page.goto('/explore');
  await expect(page.getByText(/Nu am g.sit creatori/)).toBeVisible();
  await expect(page.getByRole('link', { name: /^@/ })).toHaveCount(0);
  await page.unroute('**/api/marketplace/creators*');
  await page.route('**/api/marketplace/creators*', (route) =>
    route.fulfill({ status: 503, json: { message: 'Unavailable' } }),
  );
  await page.reload();
  await expect(page.getByRole('alert')).toContainText(/Datele nu au putut/);
  await expect(page.getByText('SeedOnlyCreator')).toHaveCount(0);
  await page.goto('/demo');
  await expect(page.getByText(/Pagina nu exist/)).toBeVisible();
});

test('account screens show API emptiness and unavailable features without simulated actions', async ({
  page,
}) => {
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'ui-brand@example.com', password: 'UiPassword123' },
  });
  expect(login.ok()).toBeTruthy();
  await page.route('**/api/brand/products', (route) => route.fulfill({ json: [] }));
  await page.goto('/brand/products');
  await expect(
    page.getByText(/Nu ai.*produse|Niciun produs|Adaug.*primul produs/i).first(),
  ).toBeVisible();
  await expect(page.getByLabel(/Stare demo/)).toHaveCount(0);
  await page.goto('/brand/matching');
  await expect(page.getByRole('status')).toContainText(/nu este disponibil/);
  await expect(page.getByRole('button', { name: /Recalculeaz/ })).toHaveCount(0);
  await page.goto('/brand/credits');
  await expect(page.getByText('Achizitia de credite nu este disponibila inca.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Alege pachetul|creditele de test/i })).toHaveCount(
    0,
  );
  await page.goto('/brand/dashboard');
  await expect(page.getByText(/Exemplul demo|Date demo|SeedOnly/)).toHaveCount(0);
});
