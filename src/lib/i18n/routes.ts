import type { Lang } from '../content/schemas/common';
import type { SectionName } from '../content/load';

/** URL segment of each section per language (contracts/urls.md). */
export const SECTION_PATHS: Record<SectionName, Record<Lang, string>> = {
  guides: { pt: 'guias', en: 'guides' },
  fabrics: { pt: 'tecidos', en: 'fabrics' },
  products: { pt: 'produtos', en: 'products' },
  ingredients: { pt: 'ingredientes', en: 'ingredients' },
};

/** Standalone pages (contracts/urls.md). Empty string = home. */
export const PAGE_PATHS = {
  home: { pt: '', en: '' },
  symbols: { pt: 'simbolos', en: 'symbols' },
  allergies: { pt: 'alergias', en: 'allergies' },
  allergens: { pt: 'ingredientes/alergenios', en: 'ingredients/allergens' },
  search: { pt: 'pesquisa', en: 'search' },
  about: { pt: 'sobre', en: 'about' },
} as const satisfies Record<string, Record<Lang, string>>;
export type PageKey = keyof typeof PAGE_PATHS;

/** Configured base path (BASE_PATH, research R8), always with a trailing slash. */
export function basePath(): string {
  const raw = (import.meta.env?.BASE_URL as string | undefined) ?? process.env.BASE_PATH ?? '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

/** Prefix a site-relative path ("tecidos/la/") with the base path. */
export function withBase(path: string): string {
  return basePath() + path.replace(/^\/+/, '');
}

function join(lang: Lang, ...parts: string[]): string {
  const segments = [lang === 'en' ? 'en' : '', ...parts].filter(Boolean);
  return withBase(segments.length ? `${segments.join('/')}/` : '');
}

export function pageUrl(page: PageKey, lang: Lang): string {
  return join(lang, PAGE_PATHS[page][lang]);
}

export function sectionUrl(section: SectionName, lang: Lang): string {
  return join(lang, SECTION_PATHS[section][lang]);
}

export function entryUrl(
  section: SectionName,
  slug: { pt: string; en: string },
  lang: Lang,
): string {
  return join(lang, SECTION_PATHS[section][lang], slug[lang]);
}

export const otherLang = (lang: Lang): Lang => (lang === 'pt' ? 'en' : 'pt');
