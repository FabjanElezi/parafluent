import { query } from '@/lib/db';
import { adminHandler, fail, idFrom, readJson } from '@/lib/admin-api';

type Ctx = { params: Promise<{ id: string }> };

/** Free the booking's time again if it's still in the future. */
async function releaseSlot(bookingId: number) {
  await query(
    `UPDATE slots s SET status = 'available' FROM bookings b
      WHERE b.id = $1 AND s.id = b.slot_id AND s.status = 'booked' AND s.starts_at > now()`, [bookingId]);
}

/** { status: 'new' | 'done' | 'cancelled' } */
export async function PATCH(req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const b = await readJson<{ status?: string }>(req);
    const status = b?.status;
    if (status !== 'new' && status !== 'done' && status !== 'cancelled') return fail('Bad status');
    const cur = await query<{ status: string; slot_id: number | null }>('SELECT status, slot_id FROM bookings WHERE id = $1', [id]);
    if (!cur[0]) return fail('Not found', 404);
    if (status === 'cancelled' && cur[0].status !== 'cancelled') await releaseSlot(id);
    if (status !== 'cancelled' && cur[0].status === 'cancelled' && cur[0].slot_id) {
      // un-cancelling: take the time back, but only if nobody else has it now
      const r = await query(`UPDATE slots SET status = 'booked' WHERE id = $1 AND status <> 'booked' RETURNING id`, [cur[0].slot_id]);
      if (r.length === 0) {
        const s = await query<{ status: string }>('SELECT status FROM slots WHERE id = $1', [cur[0].slot_id]);
        if (s[0]?.status === 'booked') return fail('slot_taken', 409);
      }
    }
    await query('UPDATE bookings SET status = $2 WHERE id = $1', [id, status]);
    return Response.json({ ok: true });
  });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  return adminHandler(async () => {
    const id = idFrom((await ctx.params).id);
    if (!id) return fail('Bad id');
    const cur = await query<{ status: string }>('SELECT status FROM bookings WHERE id = $1', [id]);
    if (cur[0] && cur[0].status !== 'cancelled') await releaseSlot(id);
    await query('DELETE FROM bookings WHERE id = $1', [id]);
    return Response.json({ ok: true });
  });
}
