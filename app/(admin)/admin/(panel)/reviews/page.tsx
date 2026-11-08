import { hasDb, query } from '@/lib/db';
import type { Review } from '@/lib/types';
import ReviewsEditor from '@/components/admin/ReviewsEditor';

export default async function ReviewsPage() {
  const rows = hasDb()
    ? await query<Review>('SELECT id, name, text, photo_url, image_url, rating, lang, approved, sort_order, created_at, source FROM reviews ORDER BY (source = \'site\' AND NOT approved) DESC, sort_order, created_at DESC')
    : [];
  return <ReviewsEditor initial={rows.map((r) => ({ ...r, created_at: new Date(r.created_at).toISOString() }))} />;
}
