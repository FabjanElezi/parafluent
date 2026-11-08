import { query } from '@/lib/db';
import { DEFAULT_IMAGES } from '@/lib/content';
import { adminHandler, deleteBlob, fail, isAllowedImageUrl, readJson } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';

/** Replace the avatar or hero photo: { key: 'avatar' | 'hero', url }. url = null restores the original. */
export async function PUT(req: Request) {
  return adminHandler(async () => {
    const body = await readJson<{ key?: string; url?: string | null }>(req);
    const key = body?.key;
    if (!key || !(key in DEFAULT_IMAGES)) return fail('Unknown image');
    const old = await query<{ url: string }>('SELECT url FROM site_images WHERE key = $1', [key]);
    if (body?.url === null) {
      await query('DELETE FROM site_images WHERE key = $1', [key]);
    } else {
      const url = String(body?.url ?? '');
      if (!isAllowedImageUrl(url)) return fail('Bad image URL');
      await query(
        `INSERT INTO site_images (key, url, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET url = EXCLUDED.url, updated_at = now()`, [key, url]);
    }
    if (old[0]?.url && old[0].url !== body?.url) await deleteBlob(old[0].url);
    refreshSite();
    return Response.json({ ok: true });
  });
}
