import { expect, test } from '@playwright/test';
import { pathOf } from './helpers';

test.describe('US5 — decode a care-label symbol', () => {
  test('symbols are grouped by category (scenario 1)', async ({ page }) => {
    await page.goto('simbolos/');
    const washing = page.locator('#categoria-washing');
    await expect(washing.getByRole('heading', { name: 'Lavagem' })).toBeVisible();
    await expect(washing.locator('#simbolo-wash-30')).toBeVisible();
  });

  test('each symbol is described and explained in text, with no images in v1 (scenario 2)', async ({
    page,
  }) => {
    await page.goto('simbolos/');
    const card = page.locator('#simbolo-wash-30');
    await expect(card).toContainText('Lavar até 30 °C');
    await expect(card).toContainText('Aspeto: Balde com 30');
    await expect(card.locator('img')).toHaveCount(0);
  });

  test('a symbol on a fabric page links to its explanation (scenario 3)', async ({ page }) => {
    await page.goto('tecidos/la/');
    await page.getByRole('link', { name: 'Ver no guia de símbolos' }).click();
    expect(pathOf(page)).toBe('/simbolos/');
    expect(new URL(page.url()).hash).toBe('#simbolo-wash-30');
    await expect(page.locator('#simbolo-wash-30')).toBeInViewport();
  });
});
