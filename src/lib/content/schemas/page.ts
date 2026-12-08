import { z } from 'zod';
import { langCommon, sensitiveList, statusSchema, dateSchema } from './common';

/** data-model.md "Standalone pages" (home, alergias, sobre, 404) */
export const pageMeta = z.object({
  status: z.object({ pt: statusSchema, en: statusSchema }),
  version: z.number().int().min(1),
  lastReviewed: dateSchema,
  /** Entries this page links to, as "<section>/<id>" (e.g. "ingredients/limonene"). */
  related: z.array(z.string().regex(/^(guides|fabrics|products|ingredients)\/[a-z0-9-]+$/)).default([]),
});

export const pageLang = langCommon.extend({
  claims: sensitiveList,
});

export const pageSensitive = ['claims'] as const;
