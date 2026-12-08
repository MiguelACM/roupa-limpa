import { z } from 'zod';
import { langCommon, metaCommon, sensitiveList } from './common';

/** data-model.md Ingredient (language-neutral) */
export const ingredientMeta = metaCommon.extend({
  inci: z.string().min(1),
  euFragranceAllergen: z.boolean(),
  allergenLevel: z.enum(['none-known', 'irritant', 'allergen', 'allergen-and-irritant']),
  fabricsDamaged: z.array(z.string()).default([]),
});

/** data-model.md Ingredient (per language) */
export const ingredientLang = langCommon.extend({
  function: z.string().min(1),
  goodFor: z.array(z.string()).default([]),
  badFor: sensitiveList,
  allergenNotes: sensitiveList,
  hazardousCombinations: sensitiveList,
});

export const ingredientSensitive = ['badFor', 'allergenNotes', 'hazardousCombinations'] as const;
