import { z } from 'zod';
import { langCommon, metaCommon, sensitiveList } from './common';

/** data-model.md Fabric (language-neutral) */
export const fabricMeta = metaCommon.extend({
  washTemperatureMaxC: z.union([z.literal(20), z.literal(30), z.literal(40), z.literal(60), z.literal(90)]),
  careSymbols: z.array(z.string()).default([]),
});

/** data-model.md Fabric (per language) */
export const fabricLang = langCommon.extend({
  characteristics: z.string().min(1),
  washing: z.string().min(1),
  drying: z.string().min(1),
  ironing: z.string().min(1),
  tips: z.array(z.string()).default([]),
  damageNotes: sensitiveList,
});

export const fabricSensitive = ['damageNotes'] as const;
