import { query } from '@/lib/db';
import { adminHandler, deleteBlob, fail, idFrom, readJson } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';
import type { Review } from '@/lib/types';
import { reviewFields } from '@/lib/review-fields';

type Ctx = { params: Promise<{ id: string }> };

/** Full update of a review (the admin form always sends every field). */
export async function PATCH(req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const b = await readJson(req);
    if (!b) return fail('Invalid request');
    const f = reviewFields(b);
    if ('error' in f) return fail(f.error!);
    const old = await query<{ photo_url: string | null; image_url: string | null }>('SELECT photo_url, image_url FROM reviews WHERE id = $1', [id]);
    if (!old[0]) return fail('Not found', 404);
    const rows = await query<Review>(
      `UPDATE reviews SET name = $2, text = $3, photo_url = $4, lang = $5, approved = $6, sort_order = $7, image_url = $8, rating = $9 WHERE id = $1
       RETURNING id, name, text, photo_url, image_url, rating, lang, approved, sort_order, created_at, source`, [id, ...f.values]);
    if (old[0].photo_url && old[0].photo_url !== f.values[2]) await deleteBlob(old[0].photo_url);
    if (old[0].image_url && old[0].image_url !== f.values[6]) await deleteBlob(old[0].image_url);
    refreshSite();
    return Response.json({ review: rows[0] });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const rows = await query<{ photo_url: string | null; image_url: string | null }>('DELETE FROM reviews WHERE id = $1 RETURNING photo_url, image_url', [id]);
    await deleteBlob(rows[0]?.photo_url);
    await deleteBlob(rows[0]?.image_url);
    refreshSite();
    return Response.json({ ok: true });
  });
}
