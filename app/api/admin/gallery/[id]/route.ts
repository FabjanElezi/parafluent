import { query } from '@/lib/db';
import { adminHandler, deleteBlob, fail, idFrom, isAllowedImageUrl, readJson, text } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';

type Ctx = { params: Promise<{ id: string }> };

/** Edit captions or swap the picture: { caption_ua?, caption_en?, url? } */
export async function PATCH(req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const b = await readJson(req);
    if (!b) return fail('Invalid request');
    const cur = await query<{ url: string; caption_ua: string; caption_en: string }>('SELECT url, caption_ua, caption_en FROM gallery_images WHERE id = $1', [id]);
    if (!cur[0]) return fail('Not found', 404);
    const url = b.url === undefined ? cur[0].url : text(b.url, 1000);
    if (!isAllowedImageUrl(url)) return fail('Bad image URL');
    await query('UPDATE gallery_images SET url = $2, caption_ua = $3, caption_en = $4 WHERE id = $1', [
      id, url,
      b.caption_ua === undefined ? cur[0].caption_ua : text(b.caption_ua, 300),
      b.caption_en === undefined ? cur[0].caption_en : text(b.caption_en, 300),
    ]);
    if (url !== cur[0].url) await deleteBlob(cur[0].url);
    refreshSite();
    return Response.json({ ok: true });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const rows = await query<{ url: string }>('DELETE FROM gallery_images WHERE id = $1 RETURNING url', [id]);
    await deleteBlob(rows[0]?.url);
    refreshSite();
    return Response.json({ ok: true });
  });
}
