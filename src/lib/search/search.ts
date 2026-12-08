/**
 * Site search (research R6): accent- and case-insensitive matching over a small
 * per-language index. No dependencies; runs in the browser and in unit tests.
 */

export interface SearchItem {
  title: string;
  altNames: string[];
  /** INCI name (ingredients only), searchable in both languages (FR-032). */
  inci?: string;
  summary: string;
  section: 'guides' | 'fabrics' | 'products' | 'ingredients';
  url: string;
}

/** Lower case, accents removed: "Lã" → "la", "ÁGUA" → "agua" (FR-018). */
export function normalise(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

const SCORE = { exact: 100, prefix: 80, word: 60, contains: 50, alt: 40, summary: 10 } as const;

function scoreItem(item: SearchItem, q: string): number {
  const title = normalise(item.title);
  if (title === q) return SCORE.exact;
  if (title.startsWith(q)) return SCORE.prefix;
  if (title.split(/[\s-]+/).some((w) => w.startsWith(q))) return SCORE.word;
  if (title.includes(q)) return SCORE.contains;
  const alts = [...item.altNames, ...(item.inci ? [item.inci] : [])].map(normalise);
  if (alts.some((a) => a === q || a.startsWith(q) || a.includes(q))) return SCORE.alt;
  if (normalise(item.summary).includes(q)) return SCORE.summary;
  return 0;
}

/** Matching items, best first: exact name > name prefix > alternative/INCI names > summary. */
export function rank(items: SearchItem[], query: string): SearchItem[] {
  const q = normalise(query);
  if (!q) return [];
  return items
    .map((item) => ({ item, score: scoreItem(item, q) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .map((r) => r.item);
}
