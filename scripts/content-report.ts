/**
 * npm run content:report — editorial status, does not fail (FR-016, contracts/content-format.md).
 * Lists drafts per language, out-of-step translations, unsourced sensitive items on drafts,
 * entries not reviewed for 24 months, and relations hidden because they point to drafts.
 */
import { loadContent, SECTION_NAMES, SECTIONS, type SectionName } from '../src/lib/content/load';
import { isPublished } from '../src/lib/content/publish';
import type { SensitiveClaim } from '../src/lib/content/schemas/common';
import { pageSensitive } from '../src/lib/content/schemas/page';

const { content, errors } = loadContent();
const now = new Date();
const cutoff = new Date(Date.UTC(now.getUTCFullYear() - 2, now.getUTCMonth(), now.getUTCDate()))
  .toISOString()
  .slice(0, 10);

interface Item {
  name: string;
  status: { pt: string; en: string };
  version: number;
  lastReviewed: string;
  pt: { data: Record<string, unknown> };
  en: { data: Record<string, unknown> };
  sensitive: readonly string[];
}

const items: Item[] = [
  ...SECTION_NAMES.flatMap((section) =>
    content.entries[section].map((e) => ({
      name: `${section}/${e.id}`,
      status: e.meta.status,
      version: e.meta.version,
      lastReviewed: e.meta.lastReviewed,
      pt: e.pt as Item['pt'],
      en: e.en as Item['en'],
      sensitive: SECTIONS[section].sensitive,
    })),
  ),
  ...content.pages.map((p) => ({
    name: `pages/${p.id}`,
    status: p.meta.status,
    version: p.meta.version,
    lastReviewed: p.meta.lastReviewed,
    pt: p.pt as Item['pt'],
    en: p.en as Item['en'],
    sensitive: pageSensitive,
  })),
];

const section = (title: string, lines: string[]) => {
  console.log(`\n## ${title} (${lines.length})`);
  console.log(lines.length ? lines.map((l) => `- ${l}`).join('\n') : '- none');
};

console.log(`# Content report — ${now.toISOString().slice(0, 10)}`);
console.log(`Content folder: ${content.dir}`);
if (errors.length)
  console.log(`\n⚠ ${errors.length} file(s) could not be read; run npm run content:check.`);

const published = items.filter((i) => isPublished(i));
console.log(`\nPublished: ${published.length} of ${items.length} entries and pages.`);
for (const s of SECTION_NAMES) {
  const list = content.entries[s];
  console.log(`- ${s}: ${list.filter((e) => isPublished(e)).length} of ${list.length} published`);
}
console.log(
  `- symbols guide: ${isPublished(content.symbols) ? 'published' : 'draft'} (${content.symbols.symbols.length} symbols; PT ${content.symbols.status.pt}, EN ${content.symbols.status.en})`,
);

section(
  'Draft in PT-PT',
  items.filter((i) => i.status.pt === 'draft').map((i) => i.name),
);
section(
  'Draft in English',
  items.filter((i) => i.status.en === 'draft').map((i) => i.name),
);
section(
  'English out of step with PT-PT (en.translationOf ≠ version)',
  items
    .filter((i) => i.en.data.translationOf !== i.version)
    .map(
      (i) =>
        `${i.name}: version ${i.version}, English translationOf ${String(i.en.data.translationOf ?? '—')}`,
    ),
);
section(
  'Sensitive items without sources (drafts)',
  items.flatMap((i) =>
    (['pt', 'en'] as const).flatMap((lang) =>
      i.sensitive.flatMap((field) =>
        ((i[lang].data[field] as SensitiveClaim[] | undefined) ?? [])
          .map((c, n) => ({ c, n }))
          .filter(({ c }) => c.sources.length === 0)
          .map(({ n }) => `${i.name} ${lang}.${field}[${n + 1}]`),
      ),
    ),
  ),
);
section(
  `Not reviewed since ${cutoff} (over 24 months)`,
  items.filter((i) => i.lastReviewed < cutoff).map((i) => `${i.name}: ${i.lastReviewed}`),
);

const pubIds = Object.fromEntries(
  SECTION_NAMES.map((s) => [
    s,
    new Set(content.entries[s].filter((e) => isPublished(e)).map((e) => e.id)),
  ]),
) as Record<SectionName, Set<string>>;
const hidden: string[] = [];
for (const s of SECTION_NAMES) {
  for (const e of content.entries[s].filter((x) => isPublished(x))) {
    for (const [field, target] of Object.entries(
      SECTIONS[s].relations as Record<string, SectionName>,
    )) {
      for (const ref of (e.meta as unknown as Record<string, string[]>)[field]) {
        if (!pubIds[target].has(ref))
          hidden.push(`${s}/${e.id} ${field} → ${target}/${ref} (draft)`);
      }
    }
  }
}
section('Links hidden because the target is a draft', hidden);
