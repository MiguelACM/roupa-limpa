// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages without a custom domain serves the site under /<repo>/ (research R8).
// SITE_URL: absolute origin, e.g. https://miguelacm.github.io
// BASE_PATH: path prefix, e.g. /roupa-limpa/ (default "/")
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';
// OUT_DIR lets tests build fixture content into a separate folder.
const outDir = process.env.OUT_DIR || './dist';

export default defineConfig({
  site,
  base,
  output: 'static',
  outDir,
  trailingSlash: 'always',
  i18n: {
    locales: ['pt', 'en'],
    defaultLocale: 'pt',
    routing: { prefixDefaultLocale: false },
  },
});
