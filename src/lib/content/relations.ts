import type { Content, Entry } from './load';

export interface Derived {
  /** ingredient id → product type ids containing it */
  ingredientProducts: Record<string, string[]>;
  /** fabric id → product type ids listing it as suitable */
  fabricProductsToUse: Record<string, string[]>;
  /** fabric id → product type ids listing it as unsuitable */
  fabricProductsToAvoid: Record<string, string[]>;
  /** fabric id → ingredient ids that damage it */
  fabricIngredientsToAvoid: Record<string, string[]>;
  /** fabric id → guide ids listing it */
  fabricGuides: Record<string, string[]>;
  /** care symbol id → fabric ids listing it (data-model.md CareSymbol derived `fabrics`) */
  symbolFabrics: Record<string, string[]>;
}

function invert<T extends Entry>(
  entries: T[],
  field: (e: T) => string[],
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const e of entries) {
    for (const target of field(e)) (out[target] ??= []).push(e.id);
  }
  return out;
}

/** Inverse links, so every stored relation is shown on both sides (FR-007). */
export function deriveRelations(content: Content): Derived {
  const { products, ingredients, guides, fabrics } = content.entries;
  return {
    ingredientProducts: invert(products, (p) => p.meta.ingredients),
    fabricProductsToUse: invert(products, (p) => p.meta.fabricsSuitable),
    fabricProductsToAvoid: invert(products, (p) => p.meta.fabricsUnsuitable),
    fabricIngredientsToAvoid: invert(ingredients, (i) => i.meta.fabricsDamaged),
    fabricGuides: invert(guides, (g) => g.meta.fabrics),
    symbolFabrics: invert(fabrics, (f) => f.meta.careSymbols),
  };
}
