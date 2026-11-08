import 'server-only';
import { hasDb, query } from './db';
import { DEFAULTS, DEFAULT_GALLERY, DEFAULT_IMAGES, EDITABLE_KEYS, type Content, type ImageKey, type Lang } from './content';
import { SECTION_IDS, type SectionId } from './content';
import type { GalleryImage, Material, Review, Slot } from './types';

function warn(where: string, e: unknown) {
  console.error(`[data] ${where} failed, using defaults:`, e instanceof Error ? e.message : e);
}

/** Design defaults with anything saved in the admin laid on top. */
export async function getContent(lang: Lang): Promise<Content> {
  const base: Record<string, unknown> = structuredClone(DEFAULTS[lang]);
  if (!hasDb()) return base as Content;
  try {
    const rows = await query<{ key: string; value: unknown }>('SELECT key, value FROM site_content WHERE lang = $1', [lang]);
    for (const r of rows) if (EDITABLE_KEYS.has(r.key) && r.value !== null) base[r.key] = r.value;
  } catch (e) { warn('getContent', e); }
  return base as Content;
}

export async function getImages(): Promise<Record<ImageKey, string>> {
  const out: Record<ImageKey, string> = { ...DEFAULT_IMAGES };
  if (!hasDb()) return out;
  try {
    const rows = await query<{ key: string; url: string }>('SELECT key, url FROM site_images');
    for (const r of rows) if (r.key in out && r.url) out[r.key as ImageKey] = r.url;
  } catch (e) { warn('getImages', e); }
  return out;
}

export async function getGallery(): Promise<GalleryImage[]> {
  const fallback = DEFAULT_GALLERY.map((g, i) => ({ id: -(i + 1), sort_order: i, ...g }));
  if (!hasDb()) return fallback;
  try {
    return await query<GalleryImage>('SELECT id, url, caption_ua, caption_en, sort_order FROM gallery_images ORDER BY sort_order, id');
  } catch (e) { warn('getGallery', e); return fallback; }
}

/** Only approved reviews for this language (or for both). Never any seed/fake ones. */
export async function getApprovedReviews(lang: Lang): Promise<Review[]> {
  if (!hasDb()) return [];
  try {
    return await query<Review>(
      `SELECT id, name, text, photo_url, image_url, rating, lang, approved, sort_order, created_at FROM reviews
       WHERE approved = true AND lang IN ($1, 'both') ORDER BY sort_order, created_at DESC`, [lang]);
  } catch (e) { warn('getApprovedReviews', e); return []; }
}

/** Future slots that can still be booked, soonest first. */
export async function getAvailableSlots(): Promise<Slot[]> {
  if (!hasDb()) return [];
  return query<Slot>(
    `SELECT id, starts_at, status FROM slots WHERE status = 'available' AND starts_at > now()
     ORDER BY starts_at LIMIT 200`);
}

/** Visible free materials for this language (or for both), in Viktoriia's order. */
export async function getMaterials(lang: Lang): Promise<Material[]> {
  if (!hasDb()) return [];
  try {
    return await query<Material>(
      `SELECT * FROM materials WHERE visible = true AND lang IN ($1, 'both') ORDER BY sort_order, id`, [lang]);
  } catch (e) { warn('getMaterials', e); return []; }
}

/** Sections switched off in the admin. */
export async function getHiddenSections(): Promise<Set<SectionId>> {
  if (!hasDb()) return new Set();
  try {
    const rows = await query<{ value: unknown }>(`SELECT value FROM site_settings WHERE key = 'hidden_sections'`);
    const v = rows[0]?.value;
    return new Set(Array.isArray(v) ? v.filter((x): x is SectionId => (SECTION_IDS as readonly string[]).includes(x)) : []);
  } catch (e) { warn('getHiddenSections', e); return new Set(); }
}
