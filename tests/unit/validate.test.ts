import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadContent } from '../../src/lib/content/load';
import { validate } from '../../src/lib/content/validate';
import { fixture, tempFixtureDir } from './helpers';

const codes = (errors: { code: string }[]) => errors.map((e) => e.code);

describe('validator', () => {
  it('accepts valid content', () => {
    expect(validate(fixture())).toEqual([]);
  });

  it('derives the entry source list from claims and citations (Common.sources)', () => {
    const fabric = fixture().entries.fabrics[0];
    expect(fabric.sources).toEqual(['src-b', 'src-a']);
  });

  it('E-SCHEMA: missing required field and missing language file', () => {
    const dir = tempFixtureDir();
    const file = path.join(dir, 'fabrics/la/pt.md');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^drying:.*\n/m, ''));
    fs.rmSync(path.join(dir, 'guides/separar-roupa/en.md'));
    const { errors } = loadContent(dir);
    expect(codes(errors)).toEqual(['E-SCHEMA', 'E-SCHEMA']);
    expect(
      errors.some((e) => e.location === 'fabrics/la/pt.md' && e.message.includes('drying')),
    ).toBe(true);
    expect(
      errors.some((e) => e.location === 'guides/separar-roupa' && e.message === 'missing en.md'),
    ).toBe(true);
  });

  it('E-SCHEMA: allergenNotes required for irritants once approved', () => {
    const c = fixture();
    c.entries.ingredients[0].pt.data.allergenNotes = [];
    expect(codes(validate(c))).toContain('E-SCHEMA');
  });

  it('E-NO-SOURCE: approved claim without sources', () => {
    const c = fixture();
    c.entries.products[0].pt.data.hazardousCombinations[0].sources = [];
    expect(codes(validate(c))).toContain('E-NO-SOURCE');
  });

  it('allows unsourced claims while the language is a draft', () => {
    const c = fixture();
    c.entries.products[0].meta.status.pt = 'draft';
    c.entries.products[0].pt.data.hazardousCombinations[0].sources = [];
    expect(validate(c)).toEqual([]);
  });

  it('E-UNKNOWN-SOURCE: claim and body citation', () => {
    const c = fixture();
    c.entries.ingredients[0].en.data.badFor[0].sources = ['nope'];
    c.entries.fabrics[0].pt.body = 'Texto [@missing-source].';
    const errs = validate(c).filter((e) => e.code === 'E-UNKNOWN-SOURCE');
    expect(errs).toHaveLength(2);
  });

  it('E-UNKNOWN-REF: relation and care symbol', () => {
    const c = fixture();
    c.entries.products[0].meta.fabricsSuitable = ['algodao'];
    c.entries.fabrics[0].meta.careSymbols = ['iron-3'];
    expect(codes(validate(c)).filter((x) => x === 'E-UNKNOWN-REF')).toHaveLength(2);
  });

  it('E-UNKNOWN-REF: page related entry', () => {
    const c = fixture();
    c.pages.find((p) => p.id === 'alergias')!.meta.related = ['ingredients/nope'];
    expect(codes(validate(c))).toEqual(['E-UNKNOWN-REF']);
  });

  it('E-SLUG: slug reserved for a site page', () => {
    const c = fixture();
    c.entries.ingredients[0].meta.slug.pt = 'alergenios';
    expect(codes(validate(c))).toEqual(['E-SLUG']);
  });

  it('E-LANG-MISMATCH: different item count, sources, and body citations', () => {
    const c = fixture();
    c.entries.ingredients[0].en.data.badFor = [];
    c.entries.ingredients[0].en.data.allergenNotes[0].sources = ['src-a'];
    c.entries.fabrics[0].en.body = 'Text.';
    expect(codes(validate(c)).filter((x) => x === 'E-LANG-MISMATCH')).toHaveLength(3);
  });

  it('E-OUT-OF-STEP: PT version bumped without updating EN', () => {
    const c = fixture();
    c.entries.guides[0].meta.version = 2;
    c.pages[0].meta.version = 2;
    expect(codes(validate(c)).filter((x) => x === 'E-OUT-OF-STEP')).toHaveLength(2);
  });

  it('E-SLUG: invalid and duplicate slugs', () => {
    const c = fixture();
    c.entries.fabrics[0].meta.slug.en = 'Wool';
    const copy = structuredClone(c.entries.products[0]);
    copy.id = 'outra';
    c.entries.products.push(copy);
    expect(codes(validate(c)).filter((x) => x === 'E-SLUG').length).toBeGreaterThanOrEqual(3);
  });
});
