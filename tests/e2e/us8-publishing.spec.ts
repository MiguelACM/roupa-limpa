import { expect, test } from '@playwright/test';

// Fixture: fabrics/seda is approved in PT-PT only (a draft), and products/lixivia lists it.
test.describe('US8 — drafts are never published', () => {
  test('a draft entry has no page (scenario 1)', async ({ page }) => {
    const res = await page.goto('tecidos/seda/');
    expect(res?.status()).toBe(404);
  });

  test('a draft is absent from indexes, related links and search (scenarios 1–2)', async ({
    page,
    request,
  }) => {
    await page.goto('tecidos/');
    await expect(page.getByRole('link', { name: /Seda/ })).toHaveCount(0);
    await page.goto('produtos/lixivia/');
    await expect(page.getByRole('link', { name: 'Seda' })).toHaveCount(0);
    await expect(
      page.locator('section.related', { hasText: 'Não usar em' }).getByRole('link'),
    ).toHaveText(['Lã']);
    const index = await (await request.get('search-index.pt.json')).json();
    expect(index.map((i: { title: string }) => i.title)).not.toContain('Seda');
    await page.goto('simbolos/');
    await expect(page.locator('#simbolo-wash-30').getByRole('link')).toHaveText(['Lã']);
  });
});
