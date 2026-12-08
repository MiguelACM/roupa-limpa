import type { Lang } from '../content/schemas/common';
import { en } from './en';
import { pt } from './pt';

export const strings = { pt, en };
export const t = (lang: Lang) => strings[lang];
/** Value for <html lang> (research R5). */
export const htmlLang = { pt: 'pt-PT', en: 'en-GB' } as const;
