import { expect, type Page } from '@playwright/test';

/** Click a main-menu link, opening the mobile menu first if it is collapsed. */
export async function clickNav(page: Page, name: string): Promise<void> {
  const menu = page.getByRole('button', { name: /^Menu$/ });
  if (await menu.isVisible()) await menu.click();
  await page
    .getByRole('navigation', { name: /Principal|Main/ })
    .getByRole('link', { name, exact: true })
    .click();
}

/** Citations link to a numbered entry in the page's source list. */
export async function expectCitationsResolve(page: Page): Promise<void> {
  const cites = page.locator('sup.cite a');
  const n = await cites.count();
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) {
    const href = await cites.nth(i).getAttribute('href');
    await expect(page.locator(href!)).toHaveCount(1);
  }
}

/** Relative path (without the base path) of the current page. */
export function pathOf(page: Page): string {
  const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
  return '/' + new URL(page.url()).pathname.slice(base.length);
}
