import { expect, test } from '@playwright/test';
import { expectCitationsResolve, pathOf } from './helpers';

test.describe('US2 — understand an ingredient', () => {
  test('ingredient page shows name, INCI, what it does, good/bad, allergens (scenario 1)', async ({
    page,
  }) => {
    await page.goto('ingredientes/hipoclorito-de-sodio/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Hipoclorito de sódio' }),
    ).toBeVisible();
    await expect(page.getByText('Nome INCI: Sodium Hypochlorite')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Para que serve' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Mau para' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Alergias e irritação' })).toBeVisible();
    await expect(page.locator('.allergen').first()).toHaveText(/Irritante/);
  });

  test('EU-declared fragrance allergens are flagged (scenario 2)', async ({ page }) => {
    await page.goto('ingredientes/limoneno/');
    await expect(page.getByText(/Alergénio de fragrância/)).toBeVisible();
  });

  test('sensitive claims cite sources and show the medical disclaimer (scenario 3)', async ({
    page,
  }) => {
    await page.goto('ingredientes/hipoclorito-de-sodio/');
    await expectCitationsResolve(page);
    await expect(page.getByText(/não substitui aconselhamento médico/)).toBeVisible();
  });

  test('"products that contain it" leads to the product (scenario 4)', async ({ page }) => {
    await page.goto('ingredientes/hipoclorito-de-sodio/');
    await page
      .locator('section.related', { hasText: 'Produtos que o contêm' })
      .getByRole('link')
      .first()
      .click();
    expect(pathOf(page)).toBe('/produtos/lixivia/');
  });
});
