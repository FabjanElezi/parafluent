import { hasDb, query } from '@/lib/db';
import { getContent } from '@/lib/data';
import type { Booking } from '@/lib/types';
import BookingsList from '@/components/admin/BookingsList';

export default async function BookingsPage() {
  const [ua, en] = await Promise.all([getContent('ua'), getContent('en')]);
  const bookings = hasDb()
    ? await query<Booking>(
        `SELECT id, name, email, contact, lang, answers, test_level, test_score, test_skipped, slot_id,
                slot_starts_at, status, created_at FROM bookings ORDER BY created_at DESC LIMIT 500`)
    : [];
  const labels = {
    questions: { who: [ua.qWho, en.qWho], goal: [ua.qGoal, en.qGoal], level: [ua.qLevel, en.qLevel], hard: [ua.qHard, en.qHard], fmt: [ua.qFmt, en.qFmt] } as Record<string, [string, string]>,
    options: { who: [ua.oWho, en.oWho], goal: [ua.oGoal, en.oGoal], level: [ua.oLevel, en.oLevel], hard: [ua.oHard, en.oHard], fmt: [ua.oFmt, en.oFmt] } as Record<string, [string[], string[]]>,
  };
  const plain = bookings.map((b) => ({
    ...b,
    created_at: new Date(b.created_at).toISOString(),
    slot_starts_at: b.slot_starts_at ? new Date(b.slot_starts_at).toISOString() : null,
  }));
  return <BookingsList initial={plain} labels={labels} />;
}
