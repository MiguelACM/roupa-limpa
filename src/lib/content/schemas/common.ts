import { z } from 'zod';

/** Lowercase ASCII words joined by hyphens (data-model.md Common.id, Common.slug). */
export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const idSchema = z.string().regex(ID_PATTERN, 'must be lowercase ASCII words joined by hyphens');

export const LANGS = ['pt', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export const statusSchema = z.enum(['draft', 'approved']);
export type Status = z.infer<typeof statusSchema>;

/** YYYY-MM-DD, accepted as a string or as a YAML date. */
export const dateSchema = z.union([
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'must be a date YYYY-MM-DD'),
  z.date().transform((d) => d.toISOString().slice(0, 10)),
]);

const perLang = <T extends z.ZodType>(schema: T) => z.object({ pt: schema, en: schema });

/** Language-neutral fields in every entry's meta.yaml (data-model.md Common). */
export const metaCommon = z.object({
  slug: perLang(z.string()),
  status: perLang(statusSchema),
  version: z.number().int().min(1),
  lastReviewed: dateSchema,
});

/** data-model.md SensitiveClaim: sources may be empty on drafts; the validator enforces ≥1 when approved. */
export const sensitiveClaim = z.object({
  text: z.string().min(1),
  sources: z.array(z.string()).default([]),
});
export type SensitiveClaim = z.infer<typeof sensitiveClaim>;
export const sensitiveList = z.array(sensitiveClaim).default([]);

/** Per-language front matter fields in every pt.md / en.md (data-model.md Common). */
export const langCommon = z.object({
  title: z.string().min(1),
  altNames: z.array(z.string()).default([]),
  summary: z.string().min(1).max(200),
  translationOf: z.number().int().min(1).optional(),
});
