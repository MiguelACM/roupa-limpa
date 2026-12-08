import { expect, test } from '@playwright/test';
import { pathOf } from './helpers';

test.describe('US3 — use a product type safely', () => {
  test('hazardous combination warning is visible without scrolling (scenario 1)', async ({
    page,
  }) => {
    await page.goto('produtos/lixivia/');
    const warning = page.getByRole('note', { name: 'Não misturar' });
    await expect(warning).toBeVisible();
    await expect(warning).toContainText('amoníaco');
    const box = await warning.boundingBox();
    const viewport = page.viewportSize()!;
    expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
  });

  test('a key ingredient links to its page (scenario 2)', async ({ page }) => {
    await page.goto('produtos/lixivia/');
    await page
      .locator('section.related', { hasText: 'Ingredientes principais' })
      .getByRole('link')
      .first()
      .click();
    expect(pathOf(page)).toBe('/ingredientes/hipoclorito-de-sodio/');
  });
});
