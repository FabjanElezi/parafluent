import { hasDb, query } from '@/lib/db';
import { TIMEZONE } from '@/lib/site';
import type { Slot } from '@/lib/types';
import SlotsEditor from '@/components/admin/SlotsEditor';

export default async function SlotsPage() {
  const slots = hasDb()
    ? await query<Slot>(`SELECT id, starts_at, status FROM slots WHERE starts_at > now() - interval '2 hours' ORDER BY starts_at LIMIT 500`)
    : [];
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date());
  return <SlotsEditor initial={slots.map((x) => ({ ...x, starts_at: new Date(x.starts_at).toISOString() }))} today={today} />;
}
