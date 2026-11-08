import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';

// Resolved lazily so a missing secret fails at login time (clear error) rather
// than falling back to a guessable default that would let anyone forge a session.
function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) {
    throw new Error('AUTH_SECRET is not set (or is shorter than 16 characters); admin login is disabled.');
  }
  return s;
}

export const SESSION_DAYS = 14;

export function createToken(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + SESSION_DAYS * 86_400_000 })).toString('base64url');
  const sig = createHmac('sha256', secret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): string | null {
  const dot = token.lastIndexOf('.');
  if (dot === -1) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  let expected: string;
  try { expected = createHmac('sha256', secret()).update(payload).digest('base64url'); }
  catch { return null; }
  try {
    const a = Buffer.from(sig, 'base64url');
    const b = Buffer.from(expected, 'base64url');
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch { return null; }
  try {
    const { email, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (typeof exp !== 'number' || exp < Date.now()) return null;
    return typeof email === 'string' ? email : null;
  } catch { return null; }
}

// Constant-time string comparison so response timing doesn't leak how much of a guess matched.
export function safeEqual(a: string, b: string): boolean {
  const ha = createHmac('sha256', 'cmp').update(a).digest();
  const hb = createHmac('sha256', 'cmp').update(b).digest();
  return timingSafeEqual(ha, hb) && a.length === b.length;
}
