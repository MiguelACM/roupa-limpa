import type { APIRoute } from 'astro';
import { htmlLang } from '../lib/i18n';
import { pagePairs } from '../lib/site';

/** sitemap.xml with both languages and hreflang pairs (contracts/urls.md, FR-028). */
export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const urls = pagePairs().flatMap((p) =>
    (['pt', 'en'] as const).map(
      (lang) => `  <url>
    <loc>${abs(p[lang])}</loc>
    <xhtml:link rel="alternate" hreflang="${htmlLang.pt}" href="${abs(p.pt)}"/>
    <xhtml:link rel="alternate" hreflang="${htmlLang.en}" href="${abs(p.en)}"/>
  </url>`,
    ),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
