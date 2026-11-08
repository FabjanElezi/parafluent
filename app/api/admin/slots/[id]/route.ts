import { query } from '@/lib/db';
import { adminHandler, fail, idFrom, readJson } from '@/lib/admin-api';

type Ctx = { params: Promise<{ id: string }> };

/** { status: 'available' | 'blocked' } */
export async function PATCH(req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const b = await readJson<{ status?: string }>(req);
    if (b?.status !== 'available' && b?.status !== 'blocked') return fail('Bad status');
    const rows = await query('UPDATE slots SET status = $2 WHERE id = $1 RETURNING id', [id, b.status]);
    if (rows.length === 0) return fail('Not found', 404);
    return Response.json({ ok: true });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    await query('DELETE FROM slots WHERE id = $1', [id]); // bookings keep their saved time (slot_starts_at)
    return Response.json({ ok: true });
  });
}
