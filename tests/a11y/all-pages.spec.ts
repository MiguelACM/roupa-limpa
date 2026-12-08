import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Every built page, from the sitemap, plus the 404 page (SC-006). */
async function allPages(request: import('@playwright/test').APIRequestContext): Promise<string[]> {
  const xml = await (await request.get('sitemap.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return [...urls, `${urls[0]}404.html`];
}

async function axe(page: Page) {
  // @axe-core/playwright bundles its own Playwright types; the runtime object is the same.
  type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];
  const result = await new AxeBuilder({ page: page as unknown as AxePage })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
  );
}

test('no WCAG 2.1 AA violations on any page', async ({ page, request, baseURL }) => {
  test.setTimeout(120_000);
  const origin = new URL(baseURL!).origin;
  const problems: string[] = [];
  for (const path of await allPages(request)) {
    await page.goto(origin + path);
    for (const v of await axe(page)) problems.push(`${path} ${v}`);
  }
  expect(problems).toEqual([]);
});

test('the open mobile menu has no violations', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await page.goto('./');
  await page.getByRole('button', { name: 'Menu' }).click();
  expect(await axe(page)).toEqual([]);
});

/** Press Tab until the focused element matches, then Enter. Fails after `max` presses. */
async function tabTo(page: Page, name: RegExp, max = 60) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const text = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el ? (el.getAttribute('aria-label') ?? el.innerText ?? '').trim() : '';
    });
    if (name.test(text)) {
      await page.keyboard.press('Enter');
      return;
    }
  }
  throw new Error(`could not reach ${name} with the keyboard`);
}

test.describe('keyboard only (desktop)', () => {
  test.skip(({ isMobile }) => isMobile, 'keyboard runs on desktop');

  test('skip link moves focus to the content', async ({ page }) => {
    await page.goto('./');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Saltar para o conteúdo' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });

  test('find a fabric', async ({ page }) => {
    await page.goto('./');
    await tabTo(page, /^Tecidos$/);
    await page.waitForURL(/\/tecidos\/$/);
    await tabTo(page, /^Lã/);
    await expect(page.getByRole('heading', { level: 1, name: 'Lã' })).toBeVisible();
  });

  test('read an ingredient', async ({ page }) => {
    await page.goto('./');
    await tabTo(page, /^Ingredientes$/);
    await page.waitForURL(/\/ingredientes\/$/);
    await tabTo(page, /^Hipoclorito de sódio/);
    await expect(page.getByText('Nome INCI: Sodium Hypochlorite')).toBeVisible();
  });

  test('decode a symbol', async ({ page }) => {
    await page.goto('./');
    await tabTo(page, /^Símbolos$/);
    await page.waitForURL(/\/simbolos\/$/);
    await tabTo(page, /^Lavagem$/);
    await expect(page.locator('#simbolo-wash-30')).toBeInViewport();
  });
});
