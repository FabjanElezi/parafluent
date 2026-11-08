import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from './token';

export const COOKIE_NAME = 'pf_admin';

export async function getAuthEmail(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** For admin pages: bounce to the login page when not signed in. */
export async function requireAdminPage(): Promise<string> {
  const email = await getAuthEmail();
  if (!email) redirect('/admin/login');
  return email;
}

/** For write APIs: returns a 401 Response when not signed in, otherwise null. */
export async function denyUnlessAdmin(): Promise<Response | null> {
  const email = await getAuthEmail();
  if (!email) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}
