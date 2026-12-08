import { marked } from 'marked';
import { CITATION_RE } from './load';

/** Number of a source within an entry's ordered source list (1-based), or 0 if absent. */
export function sourceNumber(sources: string[], id: string): number {
  return sources.indexOf(id) + 1;
}

/** HTML for citation markers, e.g. [1][3], linking to the page's source list. */
export function citationHtml(sources: string[], ids: string[], anchorPrefix = 'fonte'): string {
  return ids
    .map((id) => sourceNumber(sources, id))
    .filter((n) => n > 0)
    .sort((a, b) => a - b)
    .map((n) => `<sup class="cite"><a href="#${anchorPrefix}-${n}">[${n}]</a></sup>`)
    .join('');
}

/** Render Markdown, turning [@id] markers into numbered citation links. */
export function renderMarkdown(body: string, sources: string[], anchorPrefix = 'fonte'): string {
  const withCitations = body.replace(new RegExp(`\\s*${CITATION_RE.source}`, 'g'), (_, id: string) => citationHtml(sources, [id], anchorPrefix));
  return marked.parse(withCitations, { async: false });
}
