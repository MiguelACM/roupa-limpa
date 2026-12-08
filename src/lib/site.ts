import { loadContent, SECTION_NAMES, type Entry, type SectionName } from './content/load';
import type { SearchItem } from './search/search';
import { publish, type PublishedContent } from './content/publish';
import { validate } from './content/validate';
import type { Source } from './content/schemas/source';
import type { Lang } from './content/schemas/common';
import { entryUrl, pageUrl, sectionUrl } from './i18n/routes';

let cached: PublishedContent | undefined;

/** Published content for page generation. Fails the build on any content error. */
export function getSite(): PublishedContent {
  if (cached) return cached;
  const { content, errors } = loadContent();
  const all = [...errors, ...validate(content)];
  if (all.length) {
    throw new Error(
      `Content errors:\n${all.map((e) => `${e.code} ${e.location} ${e.message}`).join('\n')}`,
    );
  }
  cached = publish(content);
  return cached;
}

export function entriesOf<S extends SectionName>(section: S): Entry<S>[] {
  return getSite().entries[section] as Entry<S>[];
}

export function findEntry<S extends SectionName>(section: S, id: string): Entry<S> | undefined {
  return entriesOf(section).find((e) => e.id === id);
}

/** Source records for an entry's ordered source ids. */
export function sourcesFor(ids: string[]): Source[] {
  const all = getSite().sources;
  return ids.map((id) => all.find((s) => s.id === id)).filter((s): s is Source => Boolean(s));
}

const locale = { pt: 'pt-PT', en: 'en-GB' } as const;

/** "10 de dezembro de 2026" / "10 December 2026" */
export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locale[lang], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

/** Sort entries by title in the given language, using the language's collation. */
export function byTitle<
  E extends { pt: { data: { title: string } }; en: { data: { title: string } } },
>(lang: Lang) {
  return (a: E, b: E) => a[lang].data.title.localeCompare(b[lang].data.title, locale[lang]);
}

/** Links to the published entries with the given ids (unpublished ids are skipped, FR-008). */
export function entryLinks(section: SectionName, ids: string[] = [], lang: Lang) {
  return ids
    .map((id) => findEntry(section, id))
    .filter((e): e is Entry => e !== undefined)
    .map((e) => ({ label: e[lang].data.title, href: entryUrl(section, e.meta.slug, lang) }));
}

/** A published standalone page (content/pages/<id>), if any. */
export function findPage(id: string) {
  return getSite().pages.find((p) => p.id === id);
}

/** Standalone pages that exist only once published (header, footer and home hide their links otherwise). */
export function isPageAvailable(key: 'symbols' | 'allergies' | 'about'): boolean {
  if (key === 'symbols') return getSite().symbolsPublished;
  return findPage(key === 'allergies' ? 'alergias' : 'sobre') !== undefined;
}

/** Search index for one language: published entries only (R6, FR-032). */
export function searchIndex(lang: Lang): SearchItem[] {
  const site = getSite();
  return SECTION_NAMES.flatMap((section) =>
    site.entries[section].map((e) => ({
      title: e[lang].data.title,
      altNames: e[lang].data.altNames,
      ...(section === 'ingredients' ? { inci: (e.meta as { inci: string }).inci } : {}),
      summary: e[lang].data.summary,
      section,
      url: entryUrl(section, e.meta.slug, lang),
    })),
  );
}

/** Every generated page as a PT/EN URL pair (contracts/urls.md), for the sitemap. */
export function pagePairs(): { pt: string; en: string }[] {
  const pair = (f: (l: Lang) => string) => ({ pt: f('pt'), en: f('en') });
  const pairs = [pair((l) => pageUrl('home', l)), pair((l) => pageUrl('search', l))];
  pairs.push(pair((l) => pageUrl('allergens', l)));
  for (const key of ['symbols', 'allergies', 'about'] as const) {
    if (isPageAvailable(key)) pairs.push(pair((l) => pageUrl(key, l)));
  }
  for (const section of SECTION_NAMES) {
    pairs.push(pair((l) => sectionUrl(section, l)));
    for (const e of getSite().entries[section]) {
      pairs.push(pair((l) => entryUrl(section, e.meta.slug, l)));
    }
  }
  return pairs;
}
