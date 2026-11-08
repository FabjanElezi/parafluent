import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { reviewFields } from '@/lib/review-fields';
import { refreshSite } from '@/lib/revalidate';
import type { Review } from '@/lib/types';

export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson(req);
    if (!b) return fail('Invalid request');
    const f = reviewFields(b);
    if ('error' in f) return fail(f.error!);
    const rows = await query<Review>(
      `INSERT INTO reviews (name, text, photo_url, lang, approved, sort_order, image_url, rating) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, text, photo_url, image_url, rating, lang, approved, sort_order, created_at, source`, [...f.values]);
    refreshSite();
    return Response.json({ review: rows[0] });
  });
}
