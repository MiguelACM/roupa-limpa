import { expect, test } from '@playwright/test';
import { clickNav, expectCitationsResolve, pathOf } from './helpers';

test.describe('US6 — allergies and sensitive skin', () => {
  test('the allergy page gives sourced advice and links to entries (scenario 1)', async ({
    page,
  }) => {
    await page.goto('./');
    await clickNav(page, 'Alergias');
    expect(pathOf(page)).toBe('/alergias/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alergias e pele sensível');
    await expectCitationsResolve(page);
    await expect(page.getByRole('link', { name: 'Limoneno' })).toBeVisible();
  });

  test('health content shows the medical disclaimer (scenario 2)', async ({ page }) => {
    for (const path of ['alergias/', 'ingredientes/limoneno/']) {
      await page.goto(path);
      await expect(page.getByText(/não substitui aconselhamento médico/)).toBeVisible();
    }
  });

  test('the allergen filter lists only allergens and irritants (scenario 3)', async ({ page }) => {
    await page.goto('alergias/');
    await page.getByRole('link', { name: 'Ver alergénios e irritantes' }).click();
    expect(pathOf(page)).toBe('/ingredientes/alergenios/');
    const items = page.locator('ul.list > li h2');
    await expect(items).toHaveText(['Hipoclorito de sódio', 'Limoneno']);
  });
});
