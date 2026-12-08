import { describe, expect, it } from 'vitest';
import { deriveRelations } from '../../src/lib/content/relations';
import { isPublished, publish } from '../../src/lib/content/publish';
import { fixture } from './helpers';

describe('relations', () => {
  it('derives inverse links in both directions', () => {
    const d = deriveRelations(fixture());
    expect(d.ingredientProducts['hipoclorito-sodio']).toEqual(['lixivia']);
    expect(d.fabricProductsToAvoid['la']).toEqual(['lixivia']);
    expect(d.fabricIngredientsToAvoid['la']).toEqual(['hipoclorito-sodio']);
    expect(d.fabricGuides['la']).toEqual(['separar-roupa']);
    expect(d.symbolFabrics['wash-30']).toEqual(['la', 'seda']);
  });
});

describe('publish filter', () => {
  it('publishes only entries approved in both languages', () => {
    const c = fixture();
    expect(isPublished(c.entries.fabrics[0])).toBe(true);
    c.entries.fabrics[0].meta.status.en = 'draft';
    expect(isPublished(c.entries.fabrics[0])).toBe(false);
  });

  it('removes drafts and every link pointing to them (FR-008)', () => {
    const c = fixture();
    c.entries.fabrics[0].meta.status.en = 'draft';
    const p = publish(c);
    expect(p.entries.fabrics).toHaveLength(0);
    expect(p.entries.products[0].meta.fabricsUnsuitable).toEqual([]);
    expect(p.entries.guides[0].meta.fabrics).toEqual([]);
    expect(p.entries.ingredients[0].meta.fabricsDamaged).toEqual([]);
    expect(p.derived.symbolFabrics['wash-30']).toBeUndefined();
  });

  it('hides the symbols guide until approved in both languages', () => {
    const c = fixture();
    expect(publish(c).symbolsPublished).toBe(true);
    c.symbols.status.pt = 'draft';
    expect(publish(c).symbolsPublished).toBe(false);
  });

  it('hides draft pages', () => {
    const c = fixture();
    c.pages.find((p) => p.id === 'sobre')!.meta.status.pt = 'draft';
    expect(publish(c).pages.map((p) => p.id)).toEqual(['alergias']);
  });

  it('drops relations to draft entries and never derives from them', () => {
    const p = publish(fixture());
    expect(p.entries.fabrics.map((e) => e.id)).toEqual(['la']);
    expect(p.entries.products[0].meta.fabricsUnsuitable).toEqual(['la']);
    expect(p.derived.symbolFabrics['wash-30']).toEqual(['la']);
  });
});
