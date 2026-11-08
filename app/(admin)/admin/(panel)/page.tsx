import { hasDb, query } from '@/lib/db';
import Home from '@/components/admin/Home';

export default async function AdminHome() {
  let newBookings = 0, freeSlots = 0, newReviews = 0, dbOk = hasDb();
  if (dbOk) {
    try {
      const [r] = await query<{ b: number; s: number; rv: number }>(
        `SELECT (SELECT count(*) FROM bookings WHERE status = 'new')::int AS b,
                (SELECT count(*) FROM slots WHERE status = 'available' AND starts_at > now())::int AS s,
                (SELECT count(*) FROM reviews WHERE source = 'site' AND approved = false)::int AS rv`);
      newBookings = r.b; freeSlots = r.s; newReviews = r.rv;
    } catch { dbOk = false; }
  }
  return <Home newBookings={newBookings} freeSlots={freeSlots} newReviews={newReviews} dbOk={dbOk} />;
}
