/**
 * npm run test:links — no broken internal links in the built site (SC-005).
 * Checks href/src on a, link, img and script tags, including #fragments. Respects BASE_PATH.
 */
import fs from 'node:fs';
import path from 'node:path';
import { attrs, htmlFiles, ids, outDir, rel } from './built-pages';

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const origin = process.env.SITE_URL
  ? new URL(process.env.SITE_URL).origin
  : 'http://localhost:4321';

const cache = new Map<string, string>();
const read = (file: string) => {
  if (!cache.has(file)) cache.set(file, fs.readFileSync(file, 'utf8'));
  return cache.get(file)!;
};

/** Site path ("/base/tecidos/la/") → built file, or undefined if missing. */
function fileFor(urlPath: string): string | undefined {
  if (!urlPath.startsWith(base)) return undefined;
  const p = decodeURIComponent(urlPath.slice(base.length));
  const candidates =
    p === '' || p.endsWith('/') ? [path.join(p, 'index.html')] : [p, `${p}/index.html`];
  return candidates
    .map((c) => path.join(outDir, c))
    .find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
}

const problems: string[] = [];
let checked = 0;
for (const file of htmlFiles()) {
  const html = read(file);
  const links = [
    ...attrs(html, 'a', 'href'),
    ...attrs(html, 'link', 'href'),
    ...attrs(html, 'img', 'src'),
    ...attrs(html, 'script', 'src'),
  ];
  for (const link of links) {
    let url: URL;
    try {
      url = new URL(link, `${origin}${base}${rel(file)}`);
    } catch {
      problems.push(`${rel(file)}: invalid URL ${link}`);
      continue;
    }
    if (url.origin !== origin) continue; // external
    checked++;
    const target = fileFor(url.pathname);
    if (!target) {
      problems.push(`${rel(file)}: broken link ${link}`);
      continue;
    }
    const frag = decodeURIComponent(url.hash.slice(1));
    if (frag && target.endsWith('.html') && !ids(read(target)).has(frag)) {
      problems.push(`${rel(file)}: missing anchor ${link}`);
    }
  }
}

if (problems.length) {
  problems.forEach((m) => console.error(`✖ ${m}`));
  console.error(`\n${problems.length} broken link(s)`);
  process.exit(1);
}
console.log(`✔ links: ${checked} internal links checked, none broken`);
