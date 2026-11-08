import { hasDb, query } from '@/lib/db';
import type { Review } from '@/lib/types';
import ReviewsEditor from '@/components/admin/ReviewsEditor';

export default async function ReviewsPage() {
  const rows = hasDb()
    ? await query<Review>('SELECT id, name, text, photo_url, lang, approved, sort_order, created_at FROM reviews ORDER BY sort_order, created_at DESC')
    : [];
  return <ReviewsEditor initial={rows.map((r) => ({ ...r, created_at: new Date(r.created_at).toISOString() }))} />;
}
