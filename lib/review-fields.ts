import 'server-only';
import { isAllowedImageUrl, text } from './admin-api';

/** Validates the review form. SQL values in order: name, text, photo_url, lang, approved, sort_order, image_url, rating. */
export function reviewFields(b: Record<string, unknown>) {
  const name = text(b.name, 120);
  const body = text(b.text, 3000);
  const photo = text(b.photo_url, 1000);
  const shot = text(b.image_url, 1000);
  const r = Number(b.rating);
  const rating = Number.isInteger(r) && r >= 1 && r <= 5 ? r : null;
  const lang = b.lang === 'ua' || b.lang === 'en' ? b.lang : 'both';
  const order = Number.isInteger(Number(b.sort_order)) ? Number(b.sort_order) : 0;
  if (!shot && (!name || !body)) return { error: 'Name and text (or a screenshot) are required' } as const;
  if (photo && !isAllowedImageUrl(photo)) return { error: 'Bad photo URL' } as const;
  if (shot && !isAllowedImageUrl(shot)) return { error: 'Bad screenshot URL' } as const;
  return { values: [name, body, photo || null, lang, b.approved === true, order, shot || null, rating] as const };
}
