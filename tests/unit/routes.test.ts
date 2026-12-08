import { afterEach, describe, expect, it, vi } from 'vitest';
import { entryUrl, pageUrl, sectionUrl } from '../../src/lib/i18n/routes';

describe('routes', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('builds PT at the root and EN under /en/ with translated segments', () => {
    expect(pageUrl('home', 'pt')).toBe('/');
    expect(pageUrl('home', 'en')).toBe('/en/');
    expect(sectionUrl('fabrics', 'pt')).toBe('/tecidos/');
    expect(entryUrl('fabrics', { pt: 'la', en: 'wool' }, 'en')).toBe('/en/fabrics/wool/');
    expect(pageUrl('allergens', 'pt')).toBe('/ingredientes/alergenios/');
  });

  it('prefixes the GitHub Pages base path', () => {
    vi.stubEnv('BASE_URL', '/roupa-limpa/');
    expect(entryUrl('fabrics', { pt: 'la', en: 'wool' }, 'pt')).toBe('/roupa-limpa/tecidos/la/');
    expect(pageUrl('home', 'en')).toBe('/roupa-limpa/en/');
  });
});
