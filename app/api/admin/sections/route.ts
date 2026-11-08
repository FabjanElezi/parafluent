import { query } from '@/lib/db';
import { SECTION_IDS } from '@/lib/content';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';

/** Save which page sections are switched off: { hidden: ['translation', ...] } */
export async function PUT(req: Request) {
  return adminHandler(async () => {
    const b = await readJson<{ hidden?: unknown }>(req);
    if (!Array.isArray(b?.hidden)) return fail('Invalid request');
    const hidden = b.hidden.filter((x): x is string => typeof x === 'string' && (SECTION_IDS as readonly string[]).includes(x));
    await query(
      `INSERT INTO site_settings (key, value, updated_at) VALUES ('hidden_sections', $1::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [JSON.stringify(hidden)]);
    refreshSite();
    return Response.json({ ok: true, hidden });
  });
}
