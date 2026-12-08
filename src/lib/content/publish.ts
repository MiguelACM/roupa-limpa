import { SECTION_NAMES, SECTIONS, type Content, type Entry, type SectionName } from './load';
import { deriveRelations, type Derived } from './relations';

interface HasStatus {
  status: { pt: string; en: string };
}

/** Published only when approved in both languages (FR-015, FR-030). */
export function isPublished(item: HasStatus | { meta: HasStatus }): boolean {
  const s = 'meta' in item ? item.meta.status : item.status;
  return s.pt === 'approved' && s.en === 'approved';
}

export interface PublishedContent extends Content {
  derived: Derived;
  symbolsPublished: boolean;
}

/**
 * Keep only published entries and pages, and drop relations that point to unpublished
 * entries (FR-008). Derived (inverse) relations are computed on the published set only.
 */
export function publish(content: Content): PublishedContent {
  const publishedIds = {} as Record<SectionName, Set<string>>;
  for (const section of SECTION_NAMES) {
    publishedIds[section] = new Set(content.entries[section].filter(isPublished).map((e) => e.id));
  }

  const entries = {} as Content['entries'];
  for (const section of SECTION_NAMES) {
    const relations = SECTIONS[section].relations as Record<string, SectionName>;
    (entries as Record<SectionName, Entry[]>)[section] = content.entries[section]
      .filter((e) => publishedIds[section].has(e.id))
      .map((e) => {
        const meta = { ...e.meta } as Record<string, unknown>;
        for (const [field, target] of Object.entries(relations)) {
          meta[field] = (meta[field] as string[]).filter((id) => publishedIds[target].has(id));
        }
        return { ...e, meta } as Entry;
      });
  }

  const filtered: Content = {
    ...content,
    entries,
    pages: content.pages.filter(isPublished),
  };
  return {
    ...filtered,
    derived: deriveRelations(filtered),
    symbolsPublished: isPublished(content.symbols),
  };
}
