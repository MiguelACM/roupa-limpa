import { expect, test } from '@playwright/test';

test('US4 — a guide states its goal, numbered steps and related fabrics (scenario 1)', async ({
  page,
}) => {
  await page.goto('guias/');
  await page.getByRole('link', { name: /Separar a roupa/ }).click();
  await expect(page.getByRole('heading', { name: 'Objetivo' })).toBeVisible();
  const steps = page.locator('ol.steps > li');
  await expect(steps).toHaveCount(2);
  await expect(steps.first()).toHaveText('Separar por cor');
  await expect(
    page.locator('section.related', { hasText: 'Tecidos' }).getByRole('link', { name: 'Lã' }),
  ).toBeVisible();
});
