import 'server-only';
import { isAllowedFileUrl, text } from './admin-api';

/** Validates the material form. SQL order: title_ua, title_en, description_ua, description_en, file_url, file_name, file_size, cover_url, lang, visible, sort_order */
export function materialFields(b: Record<string, unknown>) {
  const titleUa = text(b.title_ua, 200);
  const titleEn = text(b.title_en, 200);
  const fileUrl = text(b.file_url, 1000);
  const cover = text(b.cover_url, 1000);
  if (!titleUa && !titleEn) return { error: 'Title is required' } as const;
  if (!fileUrl || !isAllowedFileUrl(fileUrl)) return { error: 'PDF file is required' } as const;
  if (cover && !isAllowedFileUrl(cover)) return { error: 'Bad cover URL' } as const;
  const size = Number(b.file_size);
  const order = Number(b.sort_order);
  return {
    values: [
      titleUa, titleEn, text(b.description_ua, 1500), text(b.description_en, 1500),
      fileUrl, text(b.file_name, 200), Number.isInteger(size) && size >= 0 ? size : 0, cover || null,
      b.lang === 'ua' || b.lang === 'en' ? b.lang : 'both', b.visible !== false, Number.isInteger(order) ? order : 0,
    ] as const,
  };
}
