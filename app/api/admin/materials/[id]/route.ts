import { query } from '@/lib/db';
import { adminHandler, deleteBlob, fail, idFrom, readJson } from '@/lib/admin-api';
import { materialFields } from '@/lib/material-fields';
import { refreshSite } from '@/lib/revalidate';
import type { Material } from '@/lib/types';

type Ctx = { params: Promise<{ id: string }> };

/** Full update (the admin form always sends every field). */
export async function PATCH(req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const b = await readJson(req);
    if (!b) return fail('Invalid request');
    const f = materialFields(b);
    if ('error' in f) return fail(f.error!);
    const old = await query<{ file_url: string; cover_url: string | null }>('SELECT file_url, cover_url FROM materials WHERE id = $1', [id]);
    if (!old[0]) return fail('Not found', 404);
    const rows = await query<Material>(
      `UPDATE materials SET title_ua = $2, title_en = $3, description_ua = $4, description_en = $5, file_url = $6, file_name = $7,
         file_size = $8, cover_url = $9, lang = $10, visible = $11, sort_order = $12 WHERE id = $1 RETURNING *`, [id, ...f.values]);
    if (old[0].file_url !== f.values[4]) await deleteBlob(old[0].file_url);
    if (old[0].cover_url && old[0].cover_url !== f.values[7]) await deleteBlob(old[0].cover_url);
    refreshSite();
    return Response.json({ material: rows[0] });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const rows = await query<{ file_url: string; cover_url: string | null }>('DELETE FROM materials WHERE id = $1 RETURNING file_url, cover_url', [id]);
    await deleteBlob(rows[0]?.file_url);
    await deleteBlob(rows[0]?.cover_url);
    refreshSite();
    return Response.json({ ok: true });
  });
}
