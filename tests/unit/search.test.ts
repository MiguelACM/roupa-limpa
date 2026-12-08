import { describe, expect, it } from 'vitest';
import { normalise, rank, type SearchItem } from '../../src/lib/search/search';

const item = (title: string, extra: Partial<SearchItem> = {}): SearchItem => ({
  title,
  altNames: [],
  summary: '',
  section: 'fabrics',
  url: `/${title}/`,
  ...extra,
});

describe('normalise', () => {
  it('removes accents and case', () => {
    expect(normalise('Lã')).toBe('la');
    expect(normalise('  HIPOCLORITO de Sódio ')).toBe('hipoclorito de sodio');
    expect(normalise('Branqueador à base de oxigénio')).toBe('branqueador a base de oxigenio');
  });
});

describe('rank', () => {
  const items = [
    item('Lã'),
    item('Lavar à mão', { section: 'guides' }),
    item('Lixívia', { section: 'products', altNames: ['cloro'] }),
    item('Hipoclorito de sódio', {
      section: 'ingredients',
      inci: 'Sodium Hypochlorite',
      summary: 'Presente na lixívia.',
    }),
    item('Poliéster', { summary: 'Fibra sintética que seca depressa.' }),
  ];
  const titles = (q: string) => rank(items, q).map((i) => i.title);

  it('matches without accents or case (SC-004)', () => {
    expect(titles('la')[0]).toBe('Lã');
    expect(titles('LIXIVIA')[0]).toBe('Lixívia');
    expect(titles('poliester')).toEqual(['Poliéster']);
  });

  it('ranks exact > prefix > alternative/INCI > summary', () => {
    expect(titles('la')).toEqual(['Lã', 'Lavar à mão']);
    expect(titles('lixivia')).toEqual(['Lixívia', 'Hipoclorito de sódio']);
    expect(titles('cloro')).toEqual(['Lixívia']);
  });

  it('finds ingredients by INCI name (FR-032)', () => {
    expect(titles('sodium hypochlorite')).toEqual(['Hipoclorito de sódio']);
  });

  it('matches word starts inside titles', () => {
    expect(titles('mao')).toEqual(['Lavar à mão']);
  });

  it('returns nothing for empty or unknown queries', () => {
    expect(titles('   ')).toEqual([]);
    expect(titles('xyz')).toEqual([]);
  });
});
