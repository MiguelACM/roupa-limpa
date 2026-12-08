import { z } from 'zod';
import { dateSchema, idSchema } from './common';

/** data-model.md Source */
export const sourceSchema = z
  .object({
    id: idSchema,
    title: z.string().min(1),
    publisher: z.string().min(1),
    date: z.union([dateSchema, z.number().int(), z.string().regex(/^\d{4}(-\d{2})?$/)]),
    url: z.url().optional(),
    accessed: dateSchema.optional(),
    language: z.string().min(2).optional(),
  })
  .refine((s) => !s.url || s.accessed, { message: 'accessed is required when url is set', path: ['accessed'] });
export type Source = z.infer<typeof sourceSchema>;

export const sourcesFileSchema = z.array(sourceSchema).default([]);
