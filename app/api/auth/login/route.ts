import { cookies, headers } from 'next/headers';
import { createToken, safeEqual, SESSION_DAYS } from '@/lib/token';
import { COOKIE_NAME } from '@/lib/auth-server';

// Small brake on password guessing (per server instance).
const attempts = new Map<string, { n: number; until: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRIES = 8;

export async function POST(req: Request) {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.until > now && a.n >= MAX_TRIES) {
    return Response.json({ error: 'Too many attempts. Try again in 15 minutes.' }, { status: 429 });
  }

  let body: { email?: unknown; password?: unknown };
  try { body = await req.json(); }
  catch { return Response.json({ error: 'Invalid request' }, { status: 400 }); }

  const { email, password } = body;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || !process.env.AUTH_SECRET) {
    return Response.json({ error: 'Admin login is not configured on the server.' }, { status: 500 });
  }
  const ok =
    typeof email === 'string' && typeof password === 'string' &&
    safeEqual(email.trim().toLowerCase(), adminEmail.trim().toLowerCase()) &&
    safeEqual(password, adminPassword);

  if (!ok) {
    const cur = a && a.until > now ? a : { n: 0, until: now + WINDOW_MS };
    attempts.set(ip, { n: cur.n + 1, until: cur.until });
    return Response.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  attempts.delete(ip);

  const jar = await cookies();
  jar.set(COOKIE_NAME, createToken(adminEmail), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DAYS * 24 * 60 * 60,
    path: '/',
  });
  return Response.json({ ok: true });
}
