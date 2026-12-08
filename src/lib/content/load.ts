import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { parse as parseYaml } from 'yaml';
import type { z } from 'zod';
import { LANGS, type Lang, type SensitiveClaim } from './schemas/common';
import { sourcesFileSchema, type Source } from './schemas/source';
import { symbolsFileSchema, type SymbolsFile } from './schemas/symbol';
import { ingredientLang, ingredientMeta, ingredientSensitive } from './schemas/ingredient';
import { productLang, productMeta, productSensitive } from './schemas/product';
import { fabricLang, fabricMeta, fabricSensitive } from './schemas/fabric';
import { guideLang, guideMeta, guideSensitive } from './schemas/guide';
import { pageLang, pageMeta, pageSensitive } from './schemas/page';

/** Section definitions: schema pair, sensitive fields, relation fields (field → target section). */
export const SECTIONS = {
  guides: {
    meta: guideMeta,
    lang: guideLang,
    sensitive: guideSensitive,
    relations: { fabrics: 'fabrics', productTypes: 'products' },
  },
  fabrics: {
    meta: fabricMeta,
    lang: fabricLang,
    sensitive: fabricSensitive,
    relations: {},
  },
  products: {
    meta: productMeta,
    lang: productLang,
    sensitive: productSensitive,
    relations: {
      ingredients: 'ingredients',
      fabricsSuitable: 'fabrics',
      fabricsUnsuitable: 'fabrics',
      alternatives: 'products',
    },
  },
  ingredients: {
    meta: ingredientMeta,
    lang: ingredientLang,
    sensitive: ingredientSensitive,
    relations: { fabricsDamaged: 'fabrics' },
  },
} as const;

export type SectionName = keyof typeof SECTIONS;
export const SECTION_NAMES = Object.keys(SECTIONS) as SectionName[];

type MetaOf<S extends SectionName> = z.infer<(typeof SECTIONS)[S]['meta']>;
type LangOf<S extends SectionName> = z.infer<(typeof SECTIONS)[S]['lang']>;

export interface LangVersion<L> {
  data: L;
  body: string;
}

export interface Entry<S extends SectionName = SectionName> {
  section: S;
  id: string;
  meta: MetaOf<S>;
  pt: LangVersion<LangOf<S>>;
  en: LangVersion<LangOf<S>>;
  /** Derived: union of all source ids cited (data-model.md Common.sources), in first-cited order. */
  sources: string[];
}

export interface Page {
  id: string;
  meta: z.infer<typeof pageMeta>;
  pt: LangVersion<z.infer<typeof pageLang>>;
  en: LangVersion<z.infer<typeof pageLang>>;
  sources: string[];
}

export interface ContentError {
  code:
    | 'E-SCHEMA'
    | 'E-NO-SOURCE'
    | 'E-UNKNOWN-SOURCE'
    | 'E-UNKNOWN-REF'
    | 'E-LANG-MISMATCH'
    | 'E-OUT-OF-STEP'
    | 'E-SLUG';
  location: string;
  message: string;
}

export interface Content {
  dir: string;
  sources: Source[];
  symbols: SymbolsFile;
  entries: { [S in SectionName]: Entry<S>[] };
  pages: Page[];
}

export const CITATION_RE = /\[@([a-z0-9]+(?:-[a-z0-9]+)*)\]/g;

/** Source ids cited in a Markdown body via [@id] markers, in order of appearance. */
export function citationsIn(body: string): string[] {
  return [...body.matchAll(CITATION_RE)].map((m) => m[1]);
}

/** Default content folder: CONTENT_DIR env var, else site/content. */
export function defaultContentDir(): string {
  if (process.env.CONTENT_DIR) return path.resolve(process.env.CONTENT_DIR);
  return path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../content');
}

function readYaml(file: string): unknown {
  return parseYaml(fs.readFileSync(file, 'utf8'));
}

function issuesToErrors(
  location: string,
  result: { success: false; error: z.ZodError },
  errors: ContentError[],
) {
  for (const issue of result.error.issues) {
    errors.push({
      code: 'E-SCHEMA',
      location,
      message: `${issue.path.join('.') || '(root)'}: ${issue.message}`,
    });
  }
}

/** Ordered union of source ids from sensitive lists and body citations, both languages. */
export function collectSources(
  langs: Record<Lang, LangVersion<Record<string, unknown>>>,
  sensitive: readonly string[],
): string[] {
  const seen: string[] = [];
  const add = (id: string) => {
    if (!seen.includes(id)) seen.push(id);
  };
  for (const lang of LANGS) {
    const v = langs[lang];
    for (const field of sensitive) {
      for (const item of (v.data[field] as SensitiveClaim[] | undefined) ?? []) item.sources.forEach(add);
    }
    citationsIn(v.body).forEach(add);
  }
  return seen;
}

function loadFolder<M extends z.ZodType, L extends z.ZodType>(
  folder: string,
  location: string,
  metaSchema: M,
  langSchema: L,
  errors: ContentError[],
): { meta: z.infer<M>; pt: LangVersion<z.infer<L>>; en: LangVersion<z.infer<L>> } | null {
  let ok = true;
  const metaFile = path.join(folder, 'meta.yaml');
  let meta: z.infer<M> | undefined;
  if (!fs.existsSync(metaFile)) {
    errors.push({ code: 'E-SCHEMA', location, message: 'missing meta.yaml' });
    ok = false;
  } else {
    const r = metaSchema.safeParse(readYaml(metaFile));
    if (r.success) meta = r.data;
    else {
      issuesToErrors(`${location}/meta.yaml`, r, errors);
      ok = false;
    }
  }
  const langs: Partial<Record<Lang, LangVersion<z.infer<L>>>> = {};
  for (const lang of LANGS) {
    const file = path.join(folder, `${lang}.md`);
    if (!fs.existsSync(file)) {
      errors.push({ code: 'E-SCHEMA', location, message: `missing ${lang}.md` });
      ok = false;
      continue;
    }
    const parsed = matter(fs.readFileSync(file, 'utf8'));
    const r = langSchema.safeParse(parsed.data);
    if (r.success) langs[lang] = { data: r.data, body: parsed.content.trim() };
    else {
      issuesToErrors(`${location}/${lang}.md`, r, errors);
      ok = false;
    }
  }
  if (!ok || !meta || !langs.pt || !langs.en) return null;
  return { meta, pt: langs.pt, en: langs.en };
}

function subfolders(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

/** Load all content. Schema problems are returned as E-SCHEMA errors, never thrown. */
export function loadContent(dir: string = defaultContentDir()): { content: Content; errors: ContentError[] } {
  const errors: ContentError[] = [];

  let sources: Source[] = [];
  const sourcesFile = path.join(dir, 'sources.yaml');
  if (fs.existsSync(sourcesFile)) {
    const r = sourcesFileSchema.safeParse(readYaml(sourcesFile) ?? []);
    if (r.success) sources = r.data;
    else issuesToErrors('sources.yaml', r, errors);
  }

  let symbols: SymbolsFile = { status: { pt: 'draft', en: 'draft' }, lastReviewed: '1970-01-01', symbols: [] };
  const symbolsFile = path.join(dir, 'symbols.yaml');
  if (fs.existsSync(symbolsFile)) {
    const r = symbolsFileSchema.safeParse(readYaml(symbolsFile));
    if (r.success) symbols = r.data;
    else issuesToErrors('symbols.yaml', r, errors);
  }

  const entries = {} as Content['entries'];
  for (const section of SECTION_NAMES) {
    const def = SECTIONS[section];
    const list: Entry[] = [];
    for (const id of subfolders(path.join(dir, section))) {
      const location = `${section}/${id}`;
      const loaded = loadFolder(path.join(dir, section, id), location, def.meta, def.lang, errors);
      if (!loaded) continue;
      list.push({
        section,
        id,
        ...loaded,
        sources: collectSources(loaded, def.sensitive),
      } as Entry);
    }
    (entries as Record<SectionName, Entry[]>)[section] = list;
  }

  const pages: Page[] = [];
  for (const id of subfolders(path.join(dir, 'pages'))) {
    const location = `pages/${id}`;
    const loaded = loadFolder(path.join(dir, 'pages', id), location, pageMeta, pageLang, errors);
    if (!loaded) continue;
    pages.push({ id, ...loaded, sources: collectSources(loaded, pageSensitive) });
  }

  return { content: { dir, sources, symbols, entries, pages }, errors };
}
