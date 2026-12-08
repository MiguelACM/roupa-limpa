import { z } from 'zod';
import { langCommon, metaCommon, sensitiveList } from './common';

/** data-model.md ProductType (language-neutral) */
export const productMeta = metaCommon.extend({
  ingredients: z.array(z.string()).default([]),
  fabricsSuitable: z.array(z.string()).default([]),
  fabricsUnsuitable: z.array(z.string()).default([]),
  alternatives: z.array(z.string()).default([]),
});

/** data-model.md ProductType (per language) */
export const productLang = langCommon.extend({
  purpose: z.string().min(1),
  howToUse: z.array(z.string()).default([]),
  warnings: sensitiveList,
  hazardousCombinations: sensitiveList,
  allergyNotes: sensitiveList,
});

export const productSensitive = ['warnings', 'hazardousCombinations', 'allergyNotes'] as const;
