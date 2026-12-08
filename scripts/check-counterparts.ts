/**
 * Every PT page has an EN counterpart and vice versa (SC-010, FR-028): each built page's
 * hreflang alternate must be another built page whose alternate points back.
 * The bilingual 404 page is excluded (FR-021).
 */
import fs from 'node:fs';
import { htmlFiles, rel } from './built-pages';

interface PageInfo {
  file: string;
  lang: string;
  canonical: string;
  alternate?: string;
}

const pages: PageInfo[] = [];
for (const file of htmlFiles()) {
  if (rel(file) === '404.html') continue;
  const html = fs.readFileSync(file, 'utf8');
  const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1] ?? '';
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1] ?? '';
  const other = lang === 'pt-PT' ? 'en-GB' : 'pt-PT';
  const alternate = new RegExp(`<link rel="alternate" hreflang="${other}" href="([^"]+)"`).exec(
    html,
  )?.[1];
  pages.push({ file: rel(file), lang, canonical, alternate });
}

const byUrl = new Map(pages.map((p) => [p.canonical, p]));
const problems: string[] = [];
for (const p of pages) {
  if (!p.alternate) {
    problems.push(`${p.file}: no hreflang counterpart link`);
    continue;
  }
  const c = byUrl.get(p.alternate);
  if (!c) problems.push(`${p.file}: counterpart ${p.alternate} was not built`);
  else if (c.lang === p.lang)
    problems.push(`${p.file}: counterpart ${c.file} has the same language`);
  else if (c.alternate !== p.canonical) problems.push(`${p.file}: ${c.file} does not link back`);
}

const pt = pages.filter((p) => p.lang === 'pt-PT').length;
const en = pages.filter((p) => p.lang === 'en-GB').length;
if (problems.length) {
  problems.forEach((m) => console.error(`✖ ${m}`));
  process.exit(1);
}
console.log(`✔ counterparts: ${pt} PT-PT and ${en} English pages, all paired`);
