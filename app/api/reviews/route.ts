import { createHash } from 'crypto';
import { headers } from 'next/headers';
import { put } from '@vercel/blob';
import { after } from 'next/server';
import { hasDb, query } from '@/lib/db';
import { isLang } from '@/lib/content';
import { escapeHtml, notifyTelegram } from '@/lib/telegram';
import { notifyEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const MAX_PER_DAY = 3;
const MIN_FILL_MS = 3000;
const MAX_PHOTO_BYTES = 3 * 1024 * 1024; // the browser shrinks photos to ~800px first, so this is plenty

/** Real image check by the first bytes (not just the file name / type the browser claims). */
function imageKind(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bad = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * A visitor sends a review. It is saved as NOT approved: it only appears on the site
 * after Viktoriia presses "Показати на сайті" in /admin → Відгуки.
 */
export async function POST(req: Request) {
  if (!hasDb()) return bad('Not available right now.', 503);
  // JSON (no photo) or multipart form (with an optional photo)
  let b: Record<string, unknown>;
  let photo: File | null = null;
  try {
    if ((req.headers.get('content-type') || '').includes('multipart/form-data')) {
      const f = await req.formData();
      b = {
        name: f.get('name'), text: f.get('text'), website: f.get('website'), lang: f.get('lang'),
        consent: f.get('consent') === 'true', startedAt: Number(f.get('startedAt')), rating: Number(f.get('rating')),
      };
      const p = f.get('photo');
      photo = p instanceof File && p.size > 0 ? p : null;
    } else {
      b = await req.json();
    }
  } catch { return bad('Invalid request'); }

  // Honeypot + timing: pretend it worked so bots learn nothing
  const startedAt = typeof b.startedAt === 'number' ? b.startedAt : 0;
  if (str(b.website, 200) || !startedAt || Date.now() - startedAt < MIN_FILL_MS) return Response.json({ ok: true });

  const name = str(b.name, 80);
  const text = str(b.text, 2000);
  const lang = isLang(b.lang) ? b.lang : 'ua';
  if (!name) return bad('name');
  if (text.length < 3) return bad('text');
  if (b.consent !== true) return bad('consent');
  const rating = Number(b.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return bad('rating');

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash = createHash('sha256').update(ip + (process.env.AUTH_SECRET ?? '')).digest('hex').slice(0, 32);
  const [{ n }] = await query<{ n: number }>(
    `SELECT count(*)::int AS n FROM reviews WHERE ip_hash = $1 AND created_at > now() - interval '1 day'`, [ipHash]);
  if (n >= MAX_PER_DAY) return bad('Too many reviews today.', 429);

  // Optional photo: checked, then stored in Blob (only now, after all spam checks passed)
  let photoUrl: string | null = null;
  if (photo) {
    if (photo.size > MAX_PHOTO_BYTES) return bad('photo_too_big');
    const buf = Buffer.from(await photo.arrayBuffer());
    const kind = imageKind(buf);
    if (!kind) return bad('photo_type');
    if (!process.env.BLOB_READ_WRITE_TOKEN) return bad('photo_unavailable', 503);
    const blob = await put(`reviews/visitor.${kind}`, buf, {
      access: 'public', addRandomSuffix: true, contentType: kind === 'jpg' ? 'image/jpeg' : `image/${kind}`,
    });
    photoUrl = blob.url;
  }

  const [row] = await query<{ id: number }>(
    `INSERT INTO reviews (name, text, lang, approved, sort_order, source, ip_hash, photo_url, rating)
     VALUES ($1, $2, 'both', false, 0, 'site', $3, $4, $5) RETURNING id`, [name, text, ipHash, photoUrl, rating]);

  after(async () => {
    const site = process.env.NEXT_PUBLIC_SITE_URL || '';
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1B2A3A">` +
      `<h2 style="color:#1F3A5F;margin:0 0 12px">Новий відгук на сайті</h2>` +
      `<p style="margin:0 0 6px"><b>${escapeHtml(name)}</b> (${lang === 'en' ? 'EN' : 'UA'})${photoUrl ? ' · з фото' : ''} · <span style="color:#E0A21B">${'★'.repeat(rating)}</span><span style="color:#C9D6E6">${'★'.repeat(5 - rating)}</span>:</p>` +
      (photoUrl ? `<p style="margin:0 0 10px"><img src="${escapeHtml(photoUrl)}" alt="" width="96" height="96" style="border-radius:50%;object-fit:cover"></p>` : '') +
      `<p style="margin:0 0 16px;white-space:pre-line;background:#F6F9FD;padding:12px 14px;border-radius:10px">${escapeHtml(text)}</p>` +
      `<p style="margin:0">Він ще <b>не</b> на сайті. ${site ? `<a href="${escapeHtml(site)}/admin/reviews" style="color:#2F5E9E">Відкрити «Відгуки» в адмін-панелі</a>` : ''} і натиснути «Показати на сайті», якщо все добре.</p></div>`;
    await Promise.all([
      notifyEmail({ subject: `Новий відгук ${'★'.repeat(rating)} від ${name} (чекає схвалення)`, html }),
      notifyTelegram(`📝 <b>Новий відгук</b> ${'⭐'.repeat(rating)} (#${row.id}, чекає схвалення)\n<b>${escapeHtml(name)}:</b> ${escapeHtml(text.slice(0, 600))}`),
    ]);
  });

  return Response.json({ ok: true });
}
