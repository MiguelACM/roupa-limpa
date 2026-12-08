import { expect, test } from '@playwright/test';
import { clickNav, expectCitationsResolve, pathOf } from './helpers';

test.describe('US1 — learn how to wash a fabric', () => {
  test('reach "Lã" from the home page in ≤ 3 selections and see how to wash it (SC-001)', async ({
    page,
  }) => {
    await page.goto('./');
    await clickNav(page, 'Tecidos'); // 1 (+ menu on mobile)
    await page.getByRole('link', { name: /^Lã/ }).click(); // 2
    expect(pathOf(page)).toBe('/tecidos/la/');
    await expect(page.getByRole('heading', { level: 1, name: 'Lã' })).toBeVisible();
    await expect(page.getByText('Máx. 30 °C')).toBeVisible();
    for (const h of ['Lavagem', 'Secagem', 'Engomar']) {
      await expect(page.getByRole('heading', { name: h })).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Cuidado' })).toBeVisible();
    await expectCitationsResolve(page);
  });

  test('a product to avoid links to its page (scenario 2)', async ({ page }) => {
    await page.goto('tecidos/la/');
    const box = page.locator('section.related', { hasText: 'Produtos a evitar' });
    await box.getByRole('link', { name: 'Lixívia' }).click();
    expect(pathOf(page)).toBe('/produtos/lixivia/');
    await expect(page.getByRole('heading', { name: 'Não misturar' })).toBeVisible();
  });

  test('shows when the page was last reviewed and its sources (scenario 3)', async ({ page }) => {
    await page.goto('tecidos/la/');
    await expect(page.getByText(/Última revisão: 1 de dezembro de 2026/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fontes' })).toBeVisible();
    await expect(page.locator('#fonte-1')).toContainText('Publisher');
  });
});
