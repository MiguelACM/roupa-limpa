import { z } from 'zod';
import { dateSchema, idSchema, statusSchema } from './common';

const perLang = z.object({ pt: z.string().min(1), en: z.string().min(1) });

/** data-model.md CareSymbol */
export const careSymbolSchema = z.object({
  id: idSchema,
  category: z.enum(['washing', 'bleaching', 'drying', 'ironing', 'professional']),
  image: z.string().optional(),
  description: perLang,
  meaning: perLang,
});
export type CareSymbol = z.infer<typeof careSymbolSchema>;

/** symbols.yaml: file-level guide status and lastReviewed (data-model.md CareSymbol). */
export const symbolsFileSchema = z.object({
  status: z.object({ pt: statusSchema, en: statusSchema }),
  lastReviewed: dateSchema,
  symbols: z.array(careSymbolSchema).default([]),
});
export type SymbolsFile = z.infer<typeof symbolsFileSchema>;
