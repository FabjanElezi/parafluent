import { query } from '@/lib/db';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { TIMEZONE } from '@/lib/site';
import type { Slot } from '@/lib/types';

/**
 * Add free times: { date: 'YYYY-MM-DD', times: ['10:00', '10:30'], weeks: 1..12 }.
 * Date and times are Kyiv time; Postgres turns them into real timestamps (handles summer time).
 * Returns how many were added, how many already existed and how many were in the past.
 */
export async function POST(req: Request) {
  return adminHandler(async () => {
    const b = await readJson<{ date?: string; times?: string[]; weeks?: number }>(req);
    const date = String(b?.date ?? '');
    const times = [...new Set((Array.isArray(b?.times) ? b.times : []).map(String))];
    const weeks = Math.min(Math.max(Number(b?.weeks) || 1, 1), 12);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail('Bad date');
    if (times.length === 0 || times.length > 60 || !times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) return fail('Bad time');

    const locals: string[] = [];
    for (let w = 0; w < weeks; w++) {
      const d = new Date(date + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + 7 * w);
      const day = d.toISOString().slice(0, 10);
      for (const t of times) locals.push(`${day} ${t}:00`);
    }
    const [{ past }] = await query<{ past: number }>(
      `SELECT count(*)::int AS past FROM unnest($1::text[]) AS l WHERE (l::timestamp AT TIME ZONE $2) <= now()`, [locals, TIMEZONE]);
    const rows = await query<Slot>(
      `INSERT INTO slots (starts_at)
         SELECT (l::timestamp AT TIME ZONE $2) FROM unnest($1::text[]) AS l
         WHERE (l::timestamp AT TIME ZONE $2) > now()
       ON CONFLICT (starts_at) DO NOTHING
       RETURNING id, starts_at, status`, [locals, TIMEZONE]);
    return Response.json({ added: rows.length, existing: locals.length - past - rows.length, past, slots: rows });
  });
}
