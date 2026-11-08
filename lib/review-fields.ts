import 'server-only';
import { isAllowedImageUrl, text } from './admin-api';

/** Validates the review form. Returns SQL values in order: name, text, photo_url, lang, approved, sort_order. */
export function reviewFields(b: Record<string, unknown>) {
  const name = text(b.name, 120);
  const body = text(b.text, 3000);
  const photo = text(b.photo_url, 1000);
  const lang = b.lang === 'ua' || b.lang === 'en' ? b.lang : 'both';
  const order = Number.isInteger(Number(b.sort_order)) ? Number(b.sort_order) : 0;
  if (!name || !body) return { error: 'Name and text are required' } as const;
  if (photo && !isAllowedImageUrl(photo)) return { error: 'Bad photo URL' } as const;
  return { values: [name, body, photo || null, lang, b.approved === true, order] as const };
}
