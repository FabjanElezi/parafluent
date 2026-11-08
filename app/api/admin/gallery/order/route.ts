import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';

/** Save a new order: { ids: [3, 1, 2] } */
export async function PUT(req: Request) {
  return adminHandler(async () => {
    const b = await readJson<{ ids?: unknown }>(req);
    const ids = Array.isArray(b?.ids) ? b.ids.map(Number).filter((n) => Number.isInteger(n) && n > 0) : [];
    if (ids.length === 0 || ids.length > 100) return fail('No ids');
    await query(
      `UPDATE gallery_images g SET sort_order = o.ord - 1
         FROM unnest($1::int[]) WITH ORDINALITY AS o(id, ord) WHERE g.id = o.id`, [ids]);
    refreshSite();
    return Response.json({ ok: true });
  });
}
