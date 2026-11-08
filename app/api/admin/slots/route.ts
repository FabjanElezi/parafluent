import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { TIMEZONE } from '@/lib/site';
import type { Slot } from '@/lib/types';

/**
 * Add free times: { date: 'YYYY-MM-DD', times: ['10:00', '16:30'], weeks: 1..8 }.
 * Date and times are Kyiv time; Postgres converts them to real timestamps (handles summer time).
 */
export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson<{ date?: string; times?: string[]; weeks?: number }>(req);
    const date = String(b?.date ?? '');
    const times = Array.isArray(b?.times) ? b.times.map(String) : [];
    const weeks = Math.min(Math.max(Number(b?.weeks) || 1, 1), 8);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Bad date');
    if (times.length === 0 || times.length > 24 || !times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) return fail('Bad time');

    const locals: string[] = [];
    for (let w = 0; w < weeks; w++) {
      const d = new Date(date + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + 7 * w);
      const day = d.toISOString().slice(0, 10);
      for (const t of times) locals.push(`${day} ${t}:00`);
    }
    const rows = await query<Slot>(
      `INSERT INTO slots (starts_at)
         SELECT (l::timestamp AT TIME ZONE $2) FROM unnest($1::text[]) AS l
         WHERE (l::timestamp AT TIME ZONE $2) > now()
       ON CONFLICT (starts_at) DO NOTHING
       RETURNING id, starts_at, status`, [locals, TIMEZONE]);
    return Response.json({ added: rows.length, slots: rows });
  });
}
