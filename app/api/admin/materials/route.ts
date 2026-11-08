import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { materialFields } from '@/lib/material-fields';
import { refreshSite } from '@/lib/revalidate';
import type { Material } from '@/lib/types';

export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson(req);
    if (!b) return fail('Invalid request');
    const f = materialFields(b);
    if ('error' in f) return fail(f.error!);
    const rows = await query<Material>(
      `INSERT INTO materials (title_ua, title_en, description_ua, description_en, file_url, file_name, file_size, cover_url, lang, visible, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`, [...f.values]);
    refreshSite();
    return Response.json({ material: rows[0] });
  });
}
