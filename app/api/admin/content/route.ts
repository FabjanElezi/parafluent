import { query } from '@/lib/db';
import { DEFAULTS, EDITABLE_KEYS, FIXED_LENGTH, isLang, type ContentKey } from '@/lib/content';
import { adminHandler, fail, readJson } from '@/lib/admin-api';
import { refreshSite } from '@/lib/revalidate';

const MAX_STRING = 5000;

/** The new value must have the same shape as the design default (strings stay strings, lists stay lists). */
function sameShape(def: unknown, val: unknown, fixedLength: boolean): boolean {
  if (typeof def === 'string') return typeof val === 'string' && val.length <= MAX_STRING;
  if (Array.isArray(def)) {
    if (!Array.isArray(val) || val.length > 50) return false;
    if (fixedLength && val.length !== def.length) return false;
    const sample = def[0];
    return val.every((item) => sameShape(sample, item, false));
  }
  if (def && typeof def === 'object') {
    if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
    const keys = Object.keys(def);
    const vk = Object.keys(val);
    if (vk.length !== keys.length || !vk.every((k) => keys.includes(k))) return false;
    return keys.every((k) => sameShape((def as Record<string, unknown>)[k], (val as Record<string, unknown>)[k], false));
  }
  return false;
}

type Item = { key: string; lang: string; value: unknown };

/** Save one or more texts: { items: [{ key, lang, value }] }. A value of null restores the design text. */
export async function PUT(req: Request) {
  return adminHandler(async () => {
    const body = await readJson<{ items?: Item[] }>(req);
    const items = Array.isArray(body?.items) ? body.items : null;
    if (!items || items.length === 0 || items.length > 200) return fail('No items');
    for (const it of items) {
      if (!isLang(it.lang) || !EDITABLE_KEYS.has(it.key)) return fail(`Unknown text: ${it.key}`);
      if (it.value === null) continue;
      const def = DEFAULTS[it.lang][it.key as ContentKey];
      if (!sameShape(def, it.value, FIXED_LENGTH.includes(it.key as ContentKey))) return fail(`Wrong format for: ${it.key}`);
    }
    for (const it of items) {
      if (it.value === null) {
        await query('DELETE FROM site_content WHERE key = $1 AND lang = $2', [it.key, it.lang]);
      } else {
        await query(
          `INSERT INTO site_content (key, lang, value, updated_at) VALUES ($1, $2, $3::jsonb, now())
           ON CONFLICT (key, lang) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
          [it.key, it.lang, JSON.stringify(it.value)]);
      }
    }
    refreshSite();
    return Response.json({ ok: true, saved: items.length });
  });
}
