import { test, expect, type APIResponse, type Page } from '@playwright/test';

const creator = 'Studio Test Creator';
const credentials = { password: 'UiPassword123' };

async function json<T>(response: APIResponse): Promise<T> {
  expect(response.ok(), await response.text()).toBeTruthy();
  return response.json();
}

async function expectStep(page: Page, name: string) {
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => window.innerWidth),
  );
}

test('brand login opens the wizard and a first product can be added in place', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/login');
  const email = page.getByRole('textbox', { name: 'Email', exact: true });
  await email.fill('ui-new-brand@example.com');
  await page.getByLabel(/^Parolă/).fill(credentials.password);
  await page.getByRole('button', { name: 'Autentifică-te', exact: true }).click();

  await expect(page).toHaveURL(/\/brand\/ai-studio$/);
  await expectStep(page, 'Ce vrei să promovezi?');
  await expect(page.getByRole('navigation', { name: 'Navigare brand' })).toHaveCount(0);
  await page.getByLabel('Nume produs', { exact: true }).fill('Product added in studio');
  await page.getByLabel('Categorie', { exact: true }).fill('tech');
  await page.getByRole('button', { name: 'Continuă', exact: true }).click();
  await expectStep(page, 'Cine spune povestea?');
  await expect(page.getByRole('button', { name: new RegExp(creator) })).toBeVisible();
  const products = await json<Array<{ name: string }>>(
    await page.request.get('/api/brand/products'),
  );
  expect(products).toEqual([expect.objectContaining({ name: 'Product added in studio' })]);

  for (const url of ['/', '/brand', '/brand/dashboard']) {
    await page.goto(url);
    await expect(page).toHaveURL(/\/brand\/ai-studio$/);
    await expectStep(page, 'Cine spune povestea?');
  }
  await page.getByRole('button', { name: 'Deconectare', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(email).toBeVisible();
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  const mobile = viewport.width < 600;
  const device = mobile ? 'mobile' : 'desktop';

  test.describe(device, () => {
    test.use({
      viewport,
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: mobile ? 'reduce' : 'no-preference',
    });
    test(`guided AI Studio reaches playable export on ${device}`, async ({ page, request }) => {
      test.setTimeout(90000);
      const login = await page.request.post('/api/auth/login', {
        data: { email: 'ui-brand@example.com', ...credentials },
      });
      await expect(login).toBeOK();
      const creatorLogin = await request.post('/api/auth/login', {
        data: { email: 'ui-creator@example.com', ...credentials },
      });
      await expect(creatorLogin).toBeOK();

      const productName = `Guided notebook ${device}`;
      const campaignName = `Guided notebook campaign ${device}`;
      const audience = `Notebook readers ${device}`;
      const message = 'Show how this notebook keeps daily tasks organized.';
      const product = await json<{ id: string }>(
        await page.request.post('/api/brand/products', {
          data: {
            name: productName,
            price: 42,
            category: 'tech',
            description: 'A daily planning notebook with plain pages.',
            targetAudience: audience,
            keyBenefits: ['Easy to carry'],
          },
        }),
      );

      if (mobile) {
        const campaign = await page.request.post('/api/brand/campaigns', {
          headers: { 'Idempotency-Key': crypto.randomUUID() },
          data: {
            name: campaignName,
            productId: product.id,
            objective: 'Awareness',
            type: 'ai_ads',
            status: 'draft',
            budget: 1500,
            startDate: '2026-01-01',
            endDate: '2099-12-31',
            channels: ['instagram'],
            brief: message,
            targetAudience: audience,
            deliverables: [],
            creators: [],
            callToAction: 'Learn more',
          },
        });
        await expect(campaign).toBeOK();
      }

      await page.goto('/brand/ai-studio');
      const guided = page.getByRole('button', { name: 'Ghidat', exact: true });
      const professional = page.getByRole('button', { name: 'Control profesional', exact: true });
      const next = page.getByRole('button', { name: 'Continuă', exact: true });
      const back = page.getByRole('button', { name: 'Înapoi', exact: true });
      await expect(guided).toHaveAttribute('aria-pressed', 'true');
      await expectStep(page, 'Ce vrei să promovezi?');
      if (mobile) await page.getByRole('button', { name: 'Campanii', exact: true }).click();
      const firstChoice = page.getByRole('button', {
        name: mobile ? new RegExp(campaignName) : new RegExp(productName),
      });
      await firstChoice.click();
      await expect(firstChoice).toHaveAttribute('aria-pressed', 'true');
      await next.click();

      await expectStep(page, 'Cine spune povestea?');
      await expect(page.getByRole('heading', { name: 'Cine spune povestea?' })).toBeFocused();
      const search = page.getByRole('searchbox', { name: 'Caută creatori' });
      const creatorChoice = page.getByRole('button', { name: new RegExp(creator) });
      await search.fill('No creator has this name');
      await expect(creatorChoice).toHaveCount(0);
      await search.fill(creator);
      await page.getByRole('combobox', { name: 'Categorie', exact: true }).selectOption('tech');
      await expect(creatorChoice).toContainText('Recomandat');
      await creatorChoice.focus();
      await creatorChoice.press('Space');
      await expect(creatorChoice).toHaveAttribute('aria-pressed', 'true');
      await next.click();

      await expectStep(page, 'Cum vrei să se simtă reclama?');
      const cinematic = page.getByRole('button', { name: 'Cinematic', exact: true });
      await cinematic.click();
      await page.getByRole('button', { name: 'Orizontal', exact: true }).click();
      await page.getByRole('button', { name: '30 sec', exact: true }).click();
      await page.screenshot({ path: `test-results/guided-studio-${device}.png`, fullPage: true });
      await professional.click();
      await expect(professional).toHaveAttribute('aria-pressed', 'true');
      await guided.click();
      await expect(cinematic).toHaveAttribute('aria-pressed', 'true');
      await page.reload();
      await expectStep(page, 'Cum vrei să se simtă reclama?');
      await expect(cinematic).toHaveAttribute('aria-pressed', 'true');
      await back.click();
      await expect(creatorChoice).toHaveAttribute('aria-pressed', 'true');
      await next.click();
      await expect(page.getByRole('button', { name: 'Orizontal', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await next.click();

      await expectStep(page, 'Ce vrei să transmită reclama?');
      const scriptAction = page.getByRole('button', { name: 'Generează scenariul', exact: true });
      const messageField = page.getByRole('textbox', { name: 'Mesajul principal', exact: true });
      if (mobile) {
        await expect(messageField).toHaveValue(message);
      } else {
        await messageField.fill('Too short');
        await scriptAction.click();
        await expect(page.getByRole('alert')).toBeVisible();
        await messageField.fill(message);
      }
      await expect(page.getByRole('textbox', { name: /Public/ })).toHaveValue(audience);
      await scriptAction.click();
      const confirm = page.getByRole('button', { name: 'Confirmă scenariul', exact: true });
      await expect(confirm).toBeVisible({ timeout: 10000 });
      await expect(page.getByText('Product introduction', { exact: true })).toBeVisible();
      await expect(page.getByText(/Prompt imagine|Mistral/)).toHaveCount(0);
      await confirm.click();

      await expectStep(page, 'Totul e gata?');
      const generate = page.getByRole('button', { name: 'Generează video', exact: true });
      const approveRequest = page.getByRole('button', {
        name: 'Trimite cererea de aprobare',
        exact: true,
      });
      await expect(approveRequest).toBeEnabled();
      expect((await generate.count()) ? await generate.isEnabled() : false).toBe(false);
      await approveRequest.click();
      const pending = page.locator('svg[data-kind="pending"]');
      await expect(pending).toBeVisible({ timeout: 10000 });
      await page.reload();
      await expect(pending).toBeVisible({ timeout: 10000 });
      if (mobile) {
        const moving = await pending.evaluate((element) =>
          element
            .getAnimations({ subtree: true })
            .some((animation) => Number(animation.effect?.getTiming().duration) > 10),
        );
        expect(moving).toBe(false);
      }
      expect((await generate.count()) ? await generate.isEnabled() : false).toBe(false);

      const scriptList = await json<Array<{ id: string; version: number }>>(
        await page.request.get(`/api/ai-studio/products/${product.id}/scripts`),
      );
      expect(scriptList).toHaveLength(1);
      let [script] = scriptList;
      const invitations = await json<Array<{ id: string; product: string }>>(
        await request.get('/api/creator/requests'),
      );
      const invitation = invitations.find((item) => item.product === productName);
      expect(invitation).toBeDefined();
      const collaborationId = invitation!.id;
      const submitVideo = `/api/ai-studio/scripts/${script.id}/generate-video`;
      let videoInput = { collaborationId, scriptVersion: script.version };
      expect((await page.request.post(submitVideo, { data: videoInput })).status()).toBe(403);
      await expect(
        await request.post(`/api/creator/requests/${collaborationId}/respond`, {
          data: { decision: 'accepted' },
        }),
      ).toBeOK();
      const licenses = await json<Array<{ id: string; product: string }>>(
        await request.get('/api/creator/licenses'),
      );
      const license = licenses.find((item) => item.product === productName);
      expect(license).toBeDefined();
      await expect(
        await request.post(`/api/creator/licenses/${license!.id}/consent`, {
          data: { image: true, voice: true, terms: true },
        }),
      ).toBeOK();
      expect((await page.request.post(submitVideo, { data: videoInput })).status()).toBe(403);
      const approvalPath = `/api/creator/approvals/${script.id}:${collaborationId}`;
      if (!mobile) {
        const reason = 'Show a clearer customer benefit.';
        await expect(
          await request.post(approvalPath, {
            data: { decision: 'reject', version: script.version, reason },
          }),
        ).toBeOK();
        await expect(page.getByText(reason, { exact: true })).toBeVisible({ timeout: 10000 });
        await page.getByRole('button', { name: 'Revizuiește scenariul', exact: true }).click();
        await page.getByRole('button', { name: 'Editează scenariul', exact: true }).click();
        const dialogue = 'Planifică-ți ziua cu un caiet ușor de purtat.';
        await page
          .getByRole('textbox', { name: 'Text rostit în scena 1', exact: true })
          .fill(dialogue);
        await confirm.click();
        await approveRequest.click();
        await expect(pending).toBeVisible({ timeout: 10000 });
        const approval = await json<Array<{ scriptId: string; version: number; script: string }>>(
          await request.get('/api/creator/approvals'),
        );
        const revised = approval.find((item) => item.scriptId === script.id);
        expect(revised).toMatchObject({ version: script.version + 1, script: dialogue });
        script = { ...script, version: revised!.version };
        videoInput = { collaborationId, scriptVersion: script.version };
        expect((await page.request.post(submitVideo, { data: videoInput })).status()).toBe(403);
      }
      await expect(
        await request.post(approvalPath, {
          data: { decision: 'approve', version: script.version },
        }),
      ).toBeOK();
      await expect(generate).toBeEnabled({ timeout: 15000 });

      await generate.click();
      await expectStep(page, 'Reclama ta prinde viață');
      await expect(page.locator('svg[data-kind="VOICE"]')).toBeVisible({ timeout: 10000 });
      await expect(page.locator('svg[data-kind="IMAGE"]')).toBeVisible({ timeout: 10000 });
      const retry = page.getByRole('button', { name: /Încearcă din nou|Reîncearcă/ });
      await expect(retry).toBeVisible({ timeout: 12000 });
      await retry.click();
      await expect(page.locator('svg[data-kind="VIDEO"]')).toBeVisible({ timeout: 12000 });
      await page.reload();

      await expect(page.locator('svg[data-kind="FINALIZING"]')).toBeVisible({ timeout: 20000 });
      const downloadLink = page.getByRole('link', { name: /Descarcă/ });
      await expect(page.getByText(/trimis influencerului spre aprobare/)).toBeVisible({
        timeout: 20000,
      });
      await expect(downloadLink).toHaveCount(0);
      const reviews = await json<Array<{ id: string; campaign: string }>>(
        await request.get('/api/ai-studio/video-reviews'),
      );
      const review = reviews.find(
        (item) => item.campaign === (mobile ? campaignName : productName),
      );
      expect(review).toBeDefined();
      await expect(
        await request.post('/api/ai-studio/video-reviews/' + review!.id + '/approved', {
          data: {},
        }),
      ).toBeOK();
      await expect(downloadLink).toBeVisible({ timeout: 20000 });
      const video = page.locator('video[controls]').first();
      await expect(video).toBeVisible();
      await video.evaluate(async (element: HTMLVideoElement) => {
        element.muted = true;
        await element.play();
        element.pause();
      });
      const downloadEvent = page.waitForEvent('download');
      await downloadLink.click();
      expect((await downloadEvent).suggestedFilename()).toMatch(/\.mp4$/i);
      const videos = await json<Array<{ campaign: string; status: string }>>(
        await page.request.get('/api/ai-studio/videos'),
      );
      expect(
        videos.filter((job) => job.campaign.includes(mobile ? campaignName : productName)),
      ).toEqual([expect.objectContaining({ status: 'READY' })]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      ).toBe(true);
    });
  });
}
