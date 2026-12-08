import { rank, type SearchItem } from '../lib/search/search';

/** Client-side search page: reads ?q=, loads the language's index, renders ranked results. */
export async function initSearch(root: HTMLElement): Promise<void> {
  const input = root.querySelector<HTMLInputElement>('input[name="q"]')!;
  const form = root.querySelector<HTMLFormElement>('form')!;
  const list = root.querySelector<HTMLOListElement>('.results')!;
  const status = root.querySelector<HTMLElement>('.status')!;
  const { index, noResults, results, sections } = root.dataset;
  const sectionNames = JSON.parse(sections ?? '{}') as Record<string, string>;
  let items: SearchItem[] = [];
  try {
    items = (await (await fetch(index!)).json()) as SearchItem[];
  } catch {
    items = [];
  }

  const render = (q: string) => {
    list.replaceChildren();
    if (!q.trim()) {
      status.textContent = '';
      return;
    }
    const found = rank(items, q);
    status.textContent = found.length ? results!.replace('{n}', String(found.length)) : noResults!;
    for (const item of found) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = item.url;
      a.textContent = item.title;
      const tag = document.createElement('span');
      tag.className = `tag section-${item.section}`;
      tag.textContent = sectionNames[item.section] ?? item.section;
      const p = document.createElement('p');
      p.textContent = item.summary;
      li.append(tag, a, p);
      list.append(li);
    }
  };

  const q = new URLSearchParams(location.search).get('q') ?? '';
  input.value = q;
  render(q);
  input.addEventListener('input', () => render(input.value));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set('q', input.value);
    history.replaceState(null, '', url);
    render(input.value);
  });
}
