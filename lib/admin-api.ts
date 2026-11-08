import 'server-only';
import { del } from '@vercel/blob';
import { denyUnlessAdmin } from './auth-server';
import { hasDb } from './db';

export const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Runs a write API only for a signed-in admin, with a DB, and turns crashes into a JSON 500. */
export async function adminHandler(fn: () => Promise<Response>): Promise<Response> {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;
  if (!hasDb()) return fail('DATABASE_URL is not set', 503);
  try { return await fn(); }
  catch (e) {
    console.error('[admin]', e instanceof Error ? e.message : e);
    return fail('Server error', 500);
  }
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try { return (await req.json()) as T; } catch { return null; }
}

export const text = (v: unknown, max = 5000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function idFrom(raw: string): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Only our own Blob uploads (or the bundled /public files) are accepted as file URLs. */
export function isAllowedFileUrl(url: string): boolean {
  if (/^\/[\w\-./]+\.(jpe?g|png|webp|gif|pdf)$/i.test(url)) return true;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && u.hostname.endsWith('.public.blob.vercel-storage.com');
  } catch { return false; }
}

/** Best-effort removal of an old Blob file; never throws. */
export async function deleteBlob(url: string | null | undefined) {
  if (!url || !process.env.BLOB_READ_WRITE_TOKEN) return;
  try { if (new URL(url).hostname.endsWith('.public.blob.vercel-storage.com')) await del(url); }
  catch (e) { console.error('[blob] delete failed', e instanceof Error ? e.message : e); }
}

/** @deprecated name kept for older imports */
export const isAllowedImageUrl = isAllowedFileUrl;
