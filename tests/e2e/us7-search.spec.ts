import { expect, test } from '@playwright/test';
import { pathOf } from './helpers';

const results = (page: import('@playwright/test').Page) => page.locator('ol.results > li > a');

test.describe('US7 — search', () => {
  test('searching from the home page finds an entry by name (scenario 1)', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('searchbox').fill('Lixívia');
    await page.getByRole('button', { name: 'Procurar' }).click();
    expect(pathOf(page)).toBe('/pesquisa/');
    await expect(results(page).first()).toHaveText('Lixívia');
  });

  test('accents and case do not matter (scenario 2)', async ({ page }) => {
    await page.goto('pesquisa/?q=la');
    await expect(results(page).first()).toHaveText('Lã');
    await page.getByRole('searchbox').fill('LIXIVIA');
    await expect(results(page).first()).toHaveText('Lixívia');
  });

  test('INCI names are found (scenario 3)', async ({ page }) => {
    await page.goto('pesquisa/?q=sodium%20hypochlorite');
    await expect(results(page).first()).toHaveText('Hipoclorito de sódio');
  });

  test('no matches shows a message (scenario 4)', async ({ page }) => {
    await page.goto('pesquisa/?q=xyzzy');
    await expect(page.getByRole('status')).toHaveText(/Não encontrámos nada/);
    await expect(results(page)).toHaveCount(0);
  });

  test('English search finds English names (US9 scenario 4)', async ({ page }) => {
    await page.goto('en/search/?q=wool');
    await expect(results(page).first()).toHaveText('Wool');
  });
});
