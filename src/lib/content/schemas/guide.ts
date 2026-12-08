import { z } from 'zod';
import { langCommon, metaCommon, sensitiveList } from './common';

/** data-model.md Guide (language-neutral) */
export const guideMeta = metaCommon.extend({
  fabrics: z.array(z.string()).default([]),
  productTypes: z.array(z.string()).default([]),
  order: z.number().int(),
});

/** data-model.md Guide (per language) */
export const guideLang = langCommon.extend({
  goal: z.string().min(1),
  steps: z.array(z.string().min(1)).min(1),
  warnings: sensitiveList,
});

export const guideSensitive = ['warnings'] as const;
