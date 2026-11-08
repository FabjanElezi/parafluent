export type GalleryImage = { id: number; url: string; caption_ua: string; caption_en: string; sort_order: number };
export type Review = { id: number; name: string; text: string; photo_url: string | null; lang: 'ua' | 'en' | 'both'; approved: boolean; sort_order: number; created_at: string; source?: string; image_url?: string | null; rating?: number | null };
export type Material = {
  id: number; title_ua: string; title_en: string; description_ua: string; description_en: string;
  file_url: string; file_name: string; file_size: number; cover_url: string | null;
  lang: 'ua' | 'en' | 'both'; visible: boolean; sort_order: number; downloads: number; created_at: string;
};
export type Slot = { id: number; starts_at: string; status: 'available' | 'blocked' | 'booked' };
export type Booking = {
  id: number; name: string; email: string; contact: string; lang: string;
  answers: Record<string, { index: number; label: string } | undefined>;
  test_level: string | null; test_score: number | null; test_skipped: boolean;
  slot_id: number | null; slot_starts_at: string | null;
  status: 'new' | 'done' | 'cancelled'; created_at: string;
};
