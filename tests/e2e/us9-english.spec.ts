import { expect, test } from '@playwright/test';
import { clickNav, pathOf } from './helpers';

const pairs = [
  ['/', '/en/'],
  ['/tecidos/', '/en/fabrics/'],
  ['/tecidos/la/', '/en/fabrics/wool/'],
  ['/ingredientes/hipoclorito-de-sodio/', '/en/ingredients/sodium-hypochlorite/'],
  ['/ingredientes/alergenios/', '/en/ingredients/allergens/'],
  ['/produtos/lixivia/', '/en/products/chlorine-bleach/'],
  ['/guias/separar-roupa/', '/en/guides/sorting-laundry/'],
  ['/simbolos/', '/en/symbols/'],
  ['/alergias/', '/en/allergies/'],
  ['/sobre/', '/en/about/'],
  ['/pesquisa/', '/en/search/'],
];

async function switchLanguage(page: import('@playwright/test').Page, label: string) {
  const menu = page.getByRole('button', { name: /^Menu$/ });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('link', { name: label }).click();
}

test.describe('US9 — read the site in English', () => {
  test('the switch lands on the counterpart, both ways, on every page type (scenario 1)', async ({
    page,
  }) => {
    for (const [pt, en] of pairs) {
      await page.goto('.' + pt);
      await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
      await switchLanguage(page, 'English');
      expect(pathOf(page)).toBe(en);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
      await switchLanguage(page, 'Português');
      expect(pathOf(page)).toBe(pt);
    }
  });

  test('the main address is always PT-PT (scenario 2)', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-GB' });
    const page = await context.newPage();
    await page.goto('./');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
    await context.close();
  });

  test('English entries carry the same sources (scenario 3)', async ({ page }) => {
    await page.goto('tecidos/la/');
    const pt = await page.locator('section.sources li, .sources li').count();
    await page.goto('en/fabrics/wool/');
    const en = await page.locator('section.sources li, .sources li').count();
    expect(en).toBe(pt);
    expect(en).toBeGreaterThan(0);
  });

  test('navigation stays in English (scenario 5)', async ({ page }) => {
    await page.goto('en/');
    await clickNav(page, 'Fabrics');
    expect(pathOf(page)).toBe('/en/fabrics/');
    await page.getByRole('link', { name: /^Wool/ }).click();
    expect(pathOf(page)).toBe('/en/fabrics/wool/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
  });
});
