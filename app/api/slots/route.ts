import { getAvailableSlots } from '@/lib/data';

export const dynamic = 'force-dynamic';

/** Public: the free future slots, so a slot booked by someone else disappears. */
export async function GET() {
  try {
    const slots = await getAvailableSlots();
    return Response.json(
      { slots: slots.map((s) => ({ id: s.id, starts_at: new Date(s.starts_at).toISOString() })) },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('[slots]', e instanceof Error ? e.message : e);
    return Response.json({ slots: [], error: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
