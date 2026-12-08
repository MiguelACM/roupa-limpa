/** Helpers for scripts that inspect the built site (OUT_DIR or ./dist). */
import fs from 'node:fs';
import path from 'node:path';

export const outDir = path.resolve(process.env.OUT_DIR || 'dist');

export function htmlFiles(dir = outDir): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return htmlFiles(p);
    return d.name.endsWith('.html') ? [p] : [];
  });
}

export const rel = (file: string) => path.relative(outDir, file);

/** Values of an attribute on matching tags, e.g. attrs(html, 'a', 'href'). */
export function attrs(html: string, tag: string, attr: string): string[] {
  const out: string[] = [];
  const tagRe = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
  const attrRe = new RegExp(`\\s${attr}="([^"]*)"`, 'i');
  for (const m of html.matchAll(tagRe)) {
    const a = attrRe.exec(m[0]);
    if (a) out.push(a[1].replace(/&amp;/g, '&'));
  }
  return out;
}

export function ids(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}
