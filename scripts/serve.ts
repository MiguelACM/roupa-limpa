/**
 * Minimal static server that behaves like GitHub Pages (research R8): serves OUT_DIR under
 * BASE_PATH, "dir/" → dir/index.html, unknown paths → 404.html with status 404.
 * Used by the Playwright tests: PORT (default 4321).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { outDir } from './built-pages';

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const port = Number(process.env.PORT || 4321);
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

function resolve(urlPath: string): string | undefined {
  if (!urlPath.startsWith(base)) return undefined;
  const p = path.normalize(decodeURIComponent(urlPath.slice(base.length)));
  if (p.startsWith('..')) return undefined;
  const file = path.join(outDir, p);
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return file;
  const index = path.join(file, 'index.html');
  if (fs.existsSync(index)) return index;
  return undefined;
}

http
  .createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    if (url.pathname === base.slice(0, -1)) {
      res.writeHead(301, { Location: base }).end();
      return;
    }
    const file = resolve(url.pathname);
    if (file && !url.pathname.endsWith('/') && file.endsWith('index.html')) {
      res.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    const target = file ?? path.join(outDir, '404.html');
    res.writeHead(file ? 200 : 404, {
      'Content-Type': types[path.extname(target)] ?? 'application/octet-stream',
    });
    fs.createReadStream(target).pipe(res);
  })
  .listen(port, () => console.log(`Serving ${outDir} at http://localhost:${port}${base}`));
