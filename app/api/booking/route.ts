import { createHash } from 'crypto';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { hasDb, query } from '@/lib/db';
import { getContent } from '@/lib/data';
import { isLang, type Lang } from '@/lib/content';
import { TEST, levelFor, scoreTest } from '@/lib/level-test';
import { escapeHtml, notifyTelegram } from '@/lib/telegram';
import { notifyEmail, ownerEmails, sendEmail, textToEmailHtml } from '@/lib/email';
import { lessonIcs } from '@/lib/ics';
import { slotLabel } from '@/lib/format';

export const dynamic = 'force-dynamic';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const Q_KEYS = ['who', 'goal', 'level', 'hard', 'fmt'] as const;
const OPTION_KEY = { who: 'oWho', goal: 'oGoal', level: 'oLevel', hard: 'oHard', fmt: 'oFmt' } as const;
const QUESTION_KEY = { who: 'qWho', goal: 'qGoal', level: 'qLevel', hard: 'qHard', fmt: 'qFmt' } as const;

// Spam guard limits (per visitor IP, stored hashed)
const MAX_PER_HOUR = 3;
const MAX_PER_DAY = 6;
const MIN_FILL_MS = 2500; // a human can't fill the form faster than this

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const bad = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!hasDb()) return bad('Booking is not available right now.', 503);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return bad('Invalid request'); }

  // 1. Honeypot + timing: pretend it worked so bots don't learn anything.
  const startedAt = typeof body.startedAt === 'number' ? body.startedAt : 0;
  if (str(body.website, 200) || !startedAt || Date.now() - startedAt < MIN_FILL_MS) {
    return Response.json({ ok: true });
  }

  // 2. Validate everything on the server
  const lang: Lang = isLang(body.lang) ? body.lang : 'ua';
  const name = str(body.name, 100);
  const email = str(body.email, 200).toLowerCase();
  const contact = str(body.contact, 100);
  const slotId = Number(body.slotId);
  if (!name) return bad('name');
  if (!EMAIL_RE.test(email)) return bad('email');
  if (!Number.isInteger(slotId) || slotId <= 0) return bad('slot');

  const [ua, en] = await Promise.all([getContent('ua'), getContent('en')]);
  const rawAnswers = (body.answers && typeof body.answers === 'object' ? body.answers : {}) as Record<string, unknown>;
  const answers: Record<string, { index: number; ua: string; en: string } | null> = {};
  for (const k of Q_KEYS) {
    const i = Number(rawAnswers[k]);
    const opts = ua[OPTION_KEY[k]];
    answers[k] = Number.isInteger(i) && i >= 0 && i < opts.length ? { index: i, ua: opts[i], en: en[OPTION_KEY[k]][i] ?? '' } : null;
  }

  const testSkipped = body.testSkipped === true;
  const rawTest = Array.isArray(body.testAnswers) ? body.testAnswers.slice(0, TEST.length).map(Number) : [];
  const testDone = !testSkipped && rawTest.length === TEST.length && rawTest.every((n) => Number.isInteger(n) && n >= 0 && n <= 2);
  const testScore = testDone ? scoreTest(rawTest) : null;
  const testLevel = testScore !== null ? levelFor(testScore) : null;

  // 3. Rate limit by hashed IP (works across serverless instances because it uses the DB)
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const ipHash = createHash('sha256').update(ip + (process.env.AUTH_SECRET ?? '')).digest('hex').slice(0, 32);
  const [{ hour, day }] = await query<{ hour: number; day: number }>(
    `SELECT count(*) FILTER (WHERE created_at > now() - interval '1 hour')::int AS hour,
            count(*)::int AS day
       FROM bookings WHERE ip_hash = $1 AND created_at > now() - interval '1 day'`, [ipHash]);
  if (hour >= MAX_PER_HOUR || day >= MAX_PER_DAY) return bad('Too many bookings. Please message on Telegram.', 429);

  // 4. Take the slot atomically: only one person can win it
  const taken = await query<{ starts_at: string }>(
    `UPDATE slots SET status = 'booked' WHERE id = $1 AND status = 'available' AND starts_at > now() RETURNING starts_at`, [slotId]);
  if (taken.length === 0) return bad('slot_taken', 409);
  const startsAt = new Date(taken[0].starts_at).toISOString();

  let bookingId: number;
  try {
    const rows = await query<{ id: number }>(
      `INSERT INTO bookings (name, email, contact, lang, answers, test_level, test_score, test_skipped, slot_id, slot_starts_at, ip_hash)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11) RETURNING id`,
      [name, email, contact, lang, JSON.stringify({ ...answers, testAnswers: testDone ? rawTest : [] }), testLevel, testScore, testSkipped, slotId, startsAt, ipHash]);
    bookingId = rows[0].id;
  } catch (e) {
    // give the slot back if saving failed
    await query(`UPDATE slots SET status = 'available' WHERE id = $1 AND status = 'booked'`, [slotId]).catch(() => {});
    console.error('[booking] insert failed', e instanceof Error ? e.message : e);
    return bad('Could not save the booking', 500);
  }

  // 5. Tell Viktoriia (Telegram and/or email), after the response is sent.
  //    Both are optional and can never break the booking.
  after(async () => {
    const rows: [string, string][] = [
      ['Час', slotLabel(startsAt, 'ua') + ' (Київ)'],
      ['Ім’я', name],
      ['Email', email],
      ['Telegram / телефон', contact],
      ...Q_KEYS.map((k): [string, string] => [ua[QUESTION_KEY[k]], answers[k]?.ua ?? '']),
      ['Тест', testSkipped ? 'пропущено' : testLevel ? `${testLevel} (${testScore}/${TEST.length})` : 'не пройдено'],
      ['Мова сайту', lang === 'en' ? 'EN' : 'UA'],
    ];
    const tg = [`🆕 <b>Новий запис на пробний урок</b> (#${bookingId})`, ...rows.map(([l, v]) => `<b>${escapeHtml(l)}:</b> ${escapeHtml(v || '—')}`)].join('\n');
    const site = process.env.NEXT_PUBLIC_SITE_URL || '';
    const html =
      `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1B2A3A">` +
      `<h2 style="color:#1F3A5F;margin:0 0 12px">Новий запис на пробний урок</h2>` +
      `<table cellpadding="6" style="border-collapse:collapse">` +
      rows.map(([l, v]) => `<tr><td style="color:#55667C;vertical-align:top"><b>${escapeHtml(l)}</b></td><td>${escapeHtml(v || '—')}</td></tr>`).join('') +
      `</table>` +
      (site ? `<p style="margin-top:16px"><a href="${escapeHtml(site)}/admin/bookings" style="color:#2F5E9E">Відкрити всі записи в адмін-панелі</a></p>` : '') +
      `<p style="color:#55667C;font-size:13px">Можна просто відповісти на цей лист: відповідь піде учню (${escapeHtml(email)}).</p></div>`;
    // Confirmation to the student, in the language they booked in. Replies go to Viktoriia.
    const t = lang === 'en' ? en : ua;
    const meetLink = (ua.meetLink || en.meetLink || '').trim();
    const when = slotLabel(startsAt, lang);
    const fill = (s: string) => s.replace(/\{name\}/g, name).replace(/\{time\}/g, when)
      .replace(/\{meet\}/g, meetLink ? t.confirmMeet.replace(/\{link\}/g, meetLink) : t.confirmNoMeet);
    const body = fill(t.confirmBody);
    const subject = fill(t.confirmSubject);
    const ics = lessonIcs({
      id: bookingId, start: startsAt, minutes: 20,
      title: lang === 'en' ? 'ParaFluent: free trial lesson' : 'ParaFluent: пробний урок',
      description: body, location: meetLink || 'Google Meet', organizerEmail: ownerEmails()[0],
    });

    await Promise.all([
      notifyTelegram(tg),
      notifyEmail({ subject: `Новий запис: ${name}, ${slotLabel(startsAt, 'ua')}`, html, replyTo: email }),
      sendEmail({
        to: [email], subject, text: body, html: textToEmailHtml(body, subject), replyTo: ownerEmails()[0],
        attachments: [{ filename: 'parafluent-lesson.ics', content: Buffer.from(ics).toString('base64'), contentType: 'text/calendar' }],
      }),
    ]);
  });

  return Response.json({ ok: true, id: bookingId, slotStartsAt: startsAt });
}
