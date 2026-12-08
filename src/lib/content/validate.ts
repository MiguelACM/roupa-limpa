import { ID_PATTERN, LANGS, type Lang, type SensitiveClaim } from './schemas/common';
import { pageSensitive } from './schemas/page';
import {
  SECTION_NAMES,
  SECTIONS,
  citationsIn,
  type Content,
  type ContentError,
  type LangVersion,
  type SectionName,
} from './load';

interface Checkable {
  location: string;
  status: { pt: string; en: string };
  version: number;
  pt: LangVersion<Record<string, unknown>>;
  en: LangVersion<Record<string, unknown>>;
  sensitive: readonly string[];
}

function sensitiveItems(v: LangVersion<Record<string, unknown>>, field: string): SensitiveClaim[] {
  return (v.data[field] as SensitiveClaim[] | undefined) ?? [];
}

function sameList(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}

function checkItem(item: Checkable, sourceIds: Set<string>, errors: ContentError[]) {
  const bothApproved = item.status.pt === 'approved' && item.status.en === 'approved';

  for (const lang of LANGS) {
    const v = item[lang];
    const approved = item.status[lang] === 'approved';
    const loc = `${item.location}/${lang}.md`;
    for (const field of item.sensitive) {
      sensitiveItems(v, field).forEach((claim, i) => {
        if (approved && claim.sources.length === 0) {
          errors.push({ code: 'E-NO-SOURCE', location: loc, message: `${field}[${i}] has no source: "${claim.text}"` });
        }
        for (const id of claim.sources) {
          if (!sourceIds.has(id)) {
            errors.push({ code: 'E-UNKNOWN-SOURCE', location: loc, message: `${field}[${i}] cites unknown source "${id}"` });
          }
        }
      });
    }
    for (const id of citationsIn(v.body)) {
      if (!sourceIds.has(id)) {
        errors.push({ code: 'E-UNKNOWN-SOURCE', location: loc, message: `body cites unknown source "${id}"` });
      }
    }
  }

  if (!bothApproved) return;

  for (const field of item.sensitive) {
    const pt = sensitiveItems(item.pt, field);
    const en = sensitiveItems(item.en, field);
    if (pt.length !== en.length) {
      errors.push({
        code: 'E-LANG-MISMATCH',
        location: item.location,
        message: `${field}: PT has ${pt.length} item(s), EN has ${en.length}`,
      });
      continue;
    }
    pt.forEach((claim, i) => {
      if (!sameList(claim.sources, en[i].sources)) {
        errors.push({
          code: 'E-LANG-MISMATCH',
          location: item.location,
          message: `${field}[${i}]: PT sources [${claim.sources}] differ from EN sources [${en[i].sources}]`,
        });
      }
    });
  }
  const ptCited = [...new Set(citationsIn(item.pt.body))].sort();
  const enCited = [...new Set(citationsIn(item.en.body))].sort();
  if (!sameList(ptCited, enCited)) {
    errors.push({
      code: 'E-LANG-MISMATCH',
      location: item.location,
      message: `body citations differ: PT [${ptCited}] vs EN [${enCited}]`,
    });
  }

  if (item.en.data.translationOf !== item.version) {
    errors.push({
      code: 'E-OUT-OF-STEP',
      location: item.location,
      message: `en.md translationOf is ${item.en.data.translationOf ?? '(missing)'} but meta.yaml version is ${item.version}: update the English text`,
    });
  }
}

/** Validate loaded content against contracts/content-format.md. */
/** Slugs taken by fixed pages inside a section folder (contracts/urls.md). */
const RESERVED_SLUGS: Partial<Record<SectionName, Record<Lang, string>>> = {
  ingredients: { pt: 'alergenios', en: 'allergens' },
};

export function validate(content: Content): ContentError[] {
  const errors: ContentError[] = [];
  const sourceIds = new Set(content.sources.map((s) => s.id));
  const symbolIds = new Set(content.symbols.symbols.map((s) => s.id));

  const seenSources = new Set<string>();
  for (const s of content.sources) {
    if (seenSources.has(s.id)) errors.push({ code: 'E-SCHEMA', location: 'sources.yaml', message: `duplicate source id "${s.id}"` });
    seenSources.add(s.id);
  }
  const seenSymbols = new Set<string>();
  for (const s of content.symbols.symbols) {
    if (seenSymbols.has(s.id)) errors.push({ code: 'E-SCHEMA', location: 'symbols.yaml', message: `duplicate symbol id "${s.id}"` });
    seenSymbols.add(s.id);
  }

  const ids = {} as Record<SectionName, Set<string>>;
  for (const section of SECTION_NAMES) ids[section] = new Set(content.entries[section].map((e) => e.id));

  for (const section of SECTION_NAMES) {
    const def = SECTIONS[section];
    const slugsSeen = { pt: new Map<string, string>(), en: new Map<string, string>() };

    for (const entry of content.entries[section]) {
      const location = `${section}/${entry.id}`;

      if (!ID_PATTERN.test(entry.id)) {
        errors.push({ code: 'E-SLUG', location, message: `folder name "${entry.id}" is not a valid id` });
      }
      for (const lang of LANGS) {
        const slug = entry.meta.slug[lang];
        if (!ID_PATTERN.test(slug)) {
          errors.push({ code: 'E-SLUG', location, message: `slug.${lang} "${slug}" must be lowercase ASCII words joined by hyphens` });
        }
        if (RESERVED_SLUGS[section]?.[lang] === slug) {
          errors.push({ code: 'E-SLUG', location, message: `slug.${lang} "${slug}" is reserved for a site page` });
        }
        const other = slugsSeen[lang].get(slug);
        if (other) errors.push({ code: 'E-SLUG', location, message: `slug.${lang} "${slug}" is also used by ${section}/${other}` });
        slugsSeen[lang].set(slug, entry.id);
      }

      const meta = entry.meta as Record<string, unknown>;
      for (const [field, target] of Object.entries(def.relations as Record<string, SectionName>)) {
        for (const ref of meta[field] as string[]) {
          if (!ids[target].has(ref)) {
            errors.push({ code: 'E-UNKNOWN-REF', location: `${location}/meta.yaml`, message: `${field} refers to unknown ${target} "${ref}"` });
          }
        }
      }
      if (section === 'fabrics') {
        for (const ref of (meta.careSymbols as string[]) ?? []) {
          if (!symbolIds.has(ref)) {
            errors.push({ code: 'E-UNKNOWN-REF', location: `${location}/meta.yaml`, message: `careSymbols refers to unknown symbol "${ref}"` });
          }
        }
      }

      if (section === 'ingredients') {
        const m = entry.meta as { allergenLevel: string };
        for (const lang of LANGS) {
          const notes = sensitiveItems(entry[lang] as LangVersion<Record<string, unknown>>, 'allergenNotes');
          if (entry.meta.status[lang] === 'approved' && m.allergenLevel !== 'none-known' && notes.length === 0) {
            errors.push({ code: 'E-SCHEMA', location: `${location}/${lang}.md`, message: `allergenNotes is required when allergenLevel is "${m.allergenLevel}"` });
          }
        }
      }

      checkItem(
        {
          location,
          status: entry.meta.status,
          version: entry.meta.version,
          pt: entry.pt as LangVersion<Record<string, unknown>>,
          en: entry.en as LangVersion<Record<string, unknown>>,
          sensitive: def.sensitive,
        },
        sourceIds,
        errors,
      );
    }
  }

  for (const page of content.pages) {
    for (const ref of page.meta.related) {
      const [section, id] = ref.split('/') as [SectionName, string];
      if (!ids[section]?.has(id)) {
        errors.push({ code: 'E-UNKNOWN-REF', location: `pages/${page.id}/meta.yaml`, message: `related refers to unknown ${section} "${id}"` });
      }
    }
    checkItem(
      {
        location: `pages/${page.id}`,
        status: page.meta.status,
        version: page.meta.version,
        pt: page.pt as LangVersion<Record<string, unknown>>,
        en: page.en as LangVersion<Record<string, unknown>>,
        sensitive: pageSensitive,
      },
      sourceIds,
      errors,
    );
  }

  return errors;
}
