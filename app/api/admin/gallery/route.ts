import { query } from '@/lib/db';
import { adminHandler, fail, isAllowedImageUrl, readJson, text } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';
import type { GalleryImage } from '@/lib/types';

/** Add a gallery image at the end: { url, caption_ua, caption_en } */
export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson(req);
    const url = text(b?.url, 1000);
    if (!isAllowedImageUrl(url)) return fail('Bad image URL');
    const rows = await query<GalleryImage>(
      `INSERT INTO gallery_images (url, caption_ua, caption_en, sort_order)
       VALUES ($1, $2, $3, COALESCE((SELECT max(sort_order) + 1 FROM gallery_images), 0))
       RETURNING id, url, caption_ua, caption_en, sort_order`,
      [url, text(b?.caption_ua, 300), text(b?.caption_en, 300)]);
    refreshSite();
    return Response.json({ image: rows[0] });
  });
}
