import { createHash } from 'crypto';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { hasDb, query } from '@/lib/db';
import { isLang } from '@/lib/content';
import { escapeHtml, notifyTelegram } from '@/lib/telegram';
import { notifyEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const MAX_PER_DAY = 3;
const MIN_FILL_MS = 3000;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bad = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * A visitor sends a review. It is saved as NOT approved: it only appears on the site
 * after Viktoriia presses "Показати на сайті" in /admin → Відгуки.
 */
export async function POST(req: Request) {
  if (!hasDb()) return bad('Not available right now.', 503);
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return bad('Invalid request'); }

  // Honeypot + timing: pretend it worked so bots learn nothing
  const startedAt = typeof b.startedAt === 'number' ? b.startedAt : 0;
  if (str(b.website, 200) || !startedAt || Date.now() - startedAt < MIN_FILL_MS) return Response.json({ ok: true });

  const name = str(b.name, 80);
  const text = str(b.text, 2000);
  const lang = isLang(b.lang) ? b.lang : 'ua';
  if (!name) return bad('name');
  if (text.length < 3) return bad('text');
  if (b.consent !== true) return bad('consent');

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash = createHash('sha256').update(ip + (process.env.AUTH_SECRET ?? '')).digest('hex').slice(0, 32);
  const [{ n }] = await query<{ n: number }>(
    `SELECT count(*)::int AS n FROM reviews WHERE ip_hash = $1 AND created_at > now() - interval '1 day'`, [ipHash]);
  if (n >= MAX_PER_DAY) return bad('Too many reviews today.', 429);

  const [row] = await query<{ id: number }>(
    `INSERT INTO reviews (name, text, lang, approved, sort_order, source, ip_hash)
     VALUES ($1, $2, 'both', false, 0, 'site', $3) RETURNING id`, [name, text, ipHash]);

  after(async () => {
    const site = process.env.NEXT_PUBLIC_SITE_URL || '';
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1B2A3A">` +
      `<h2 style="color:#1F3A5F;margin:0 0 12px">Новий відгук на сайті</h2>` +
      `<p style="margin:0 0 6px"><b>${escapeHtml(name)}</b> (${lang === 'en' ? 'EN' : 'UA'}):</p>` +
      `<p style="margin:0 0 16px;white-space:pre-line;background:#F6F9FD;padding:12px 14px;border-radius:10px">${escapeHtml(text)}</p>` +
      `<p style="margin:0">Він ще <b>не</b> на сайті. ${site ? `<a href="${escapeHtml(site)}/admin/reviews" style="color:#2F5E9E">Відкрити «Відгуки» в адмін-панелі</a>` : ''} і натиснути «Показати на сайті», якщо все добре.</p></div>`;
    await Promise.all([
      notifyEmail({ subject: `Новий відгук від ${name} (чекає схвалення)`, html }),
      notifyTelegram(`📝 <b>Новий відгук</b> (#${row.id}, чекає схвалення)\n<b>${escapeHtml(name)}:</b> ${escapeHtml(text.slice(0, 600))}`),
    ]);
  });

  return Response.json({ ok: true });
}
