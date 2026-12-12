import { test, expect } from '@playwright/test';
test('real product/campaign flow, prompt editor, dirty guard, saved versions and mobile layout', async ({
  page,
}) => {
  const login = await page.request.post('/api/auth/login', {
    data: { email: 'ui-brand@example.com', password: 'UiPassword123' },
  });
  expect(login.ok()).toBeTruthy();
  await page.goto('/brand/products');
  await page.getByRole('button', { name: 'Adaugă produs', exact: true }).click();
  const productModal = page.getByRole('dialog', { name: 'Produs nou' });
  await productModal.getByLabel('Nume produs').fill('UI Notebook');
  await productModal
    .getByLabel('Descriere', { exact: true })
    .fill('A notebook with 80 plain pages.');
  await productModal.getByRole('button', { name: 'Salvează produsul' }).click();
  await expect(productModal).toBeHidden();
  await page.goto('/brand/campaigns/new');
  await page.getByLabel('Nume campanie').fill('UI Notebook campaign');
  await page
    .getByLabel('Brief pentru creatori')
    .fill('Present this notebook clearly and invite viewers to discover the product.');
  await page.getByRole('button', { name: 'Lansează campania' }).click();
  await expect(page).toHaveURL(/\/brand\/campaigns\/[a-f0-9-]+$/);
  const campaigns = await (await page.request.get('/api/brand/campaigns')).json();
  const campaign = campaigns[0];
  await expect
    .poll(async () => {
      const r = await page.request.get(`/api/ai-studio/products/${campaign.productId}/scripts`);
      return (await r.json())[0]?.status;
    })
    .toBe('READY');
  await page.goto('/brand/products');
  await page.getByRole('button', { name: 'Vezi prompt' }).click();
  const editor = page.getByRole('dialog', { name: /Prompt publicitar/ });
  await expect(editor.getByLabel('Hook', { exact: true })).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Generează video', exact: true })).toBeDisabled();
  await editor.getByLabel('Hook', { exact: true }).fill('Manual unsaved hook');
  await expect(editor.getByText('Modificări nesalvate', { exact: true })).toBeVisible();
  page.once('dialog', (d) => d.dismiss());
  await editor.getByRole('button', { name: 'Închide', exact: true }).click();
  await expect(editor).toBeVisible();
  await editor.getByRole('button', { name: 'Salvează modificările' }).click();
  await expect(editor.getByText('Versiunea 2 salvată')).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Vezi prompt' }).click();
  await expect(editor.getByLabel('Hook', { exact: true })).toHaveValue('Manual unsaved hook');
  await editor.getByRole('tab', { name: 'Audio', exact: true }).click();
  await expect(editor.getByLabel('Text pentru Mistral TTS')).toBeVisible();
  await editor.getByRole('tab', { name: 'Imagine', exact: true }).click();
  await expect(editor.getByLabel('Prompt imagine (English)', { exact: true })).toBeVisible();
  await editor.getByRole('tab', { name: 'Video', exact: true }).click();
  await expect(editor.getByLabel('Prompt video (English)', { exact: true })).toBeVisible();
  await editor.getByRole('tab', { name: 'Scene', exact: true }).click();
  await expect(editor.getByLabel('Dialog', { exact: true })).toBeVisible();
  await editor.getByRole('tab', { name: 'Istoric', exact: true }).click();
  await expect(editor.getByText('Versiunea 2 · Modificare manuală')).toBeVisible();
  await editor.getByRole('button', { name: 'Restaurează', exact: true }).last().click();
  await expect(editor.getByText('Versiunea 3 salvată')).toBeVisible();
  await editor.getByRole('button', { name: 'Regenerează cu AI' }).click();
  const regen = page.getByRole('dialog', { name: 'Regenerează cu AI', exact: true });
  await regen.getByLabel('Instrucțiuni suplimentare (opțional)').fill('Keep it factual.');
  await regen.getByRole('button', { name: 'Regenerează', exact: true }).click();
  await expect
    .poll(async () => {
      const list = await (
        await page.request.get(`/api/ai-studio/products/${campaign.productId}/scripts`)
      ).json();
      return list[0]?.version;
    })
    .toBe(4);
  await expect(editor.getByText('Versiunea 4 salvată')).toBeVisible();
  await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 10000 });
  await editor.getByRole('tab', { name: 'Scenariu', exact: true }).click();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(editor).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBeTruthy();
    const videoBox = await editor
      .getByRole('button', { name: 'Generează video', exact: true })
      .boundingBox();
    expect(videoBox && videoBox.y + videoBox.height <= 900).toBeTruthy();
    await page.screenshot({ path: `test-results/prompt-editor-${width}.png`, fullPage: true });
  }
});


test('draft editing preserves persisted campaign fields', async ({page}) => {
  await page.request.post('/api/auth/login', {data:{email:'ui-brand@example.com',password:'UiPassword123'}});
  const product = await (await page.request.post('/api/brand/products', {data:{name:'Draft product',category:'tech',price:20}})).json();
  const response = await page.request.post('/api/brand/campaigns', {headers:{'Idempotency-Key':crypto.randomUUID()},data:{name:'Draft original',productId:product.id,objective:'Awareness',type:'classic',status:'draft',budget:1500,startDate:'2026-01-01',endDate:'2099-12-31',channels:['instagram'],brief:'Original draft brief for the creator.',targetAudience:'Original audience',deliverables:['Original deliverable'],creators:[]}});
  expect(response.ok()).toBeTruthy();
  const campaign = await response.json();
  await page.goto('/brand/campaigns/'+campaign.id);
  await page.getByRole('button',{name:'Editează draftul'}).click();
  await expect(page.getByLabel('Nume campanie')).toHaveValue('Draft original');
  await page.getByLabel('Nume campanie').fill('Draft updated');
  await page.getByRole('button',{name:/Salveaz.*draft/i}).click();
  await expect(page.getByRole('heading',{name:'Draft updated',exact:true})).toBeVisible();
  const saved = await (await page.request.get('/api/brand/campaigns/'+campaign.id)).json();
  expect(saved.targetAudience).toBe('Original audience');
  expect(saved.deliverables).toEqual(['Original deliverable']);
  expect(saved.productId).toBe(product.id);
});
