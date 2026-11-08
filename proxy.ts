import { NextResponse, type NextRequest } from 'next/server';

const LANG_COOKIE = 'pf_lang';
const ADMIN_COOKIE = 'pf_admin';
const YEAR = 60 * 60 * 24 * 365;

export function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // Admin: quick check that a session cookie exists. The real signature check
  // happens on the server in every admin page and every write API.
  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!req.cookies.get(ADMIN_COOKIE)) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    return NextResponse.next();
  }

  // Language: "/?lang=ua" is what the UA button links to. Remember it, then clean the URL.
  if (pathname === '/' && searchParams.get('lang') === 'ua') {
    const res = NextResponse.redirect(new URL('/', req.url));
    res.cookies.set(LANG_COOKIE, 'ua', { path: '/', maxAge: YEAR, sameSite: 'lax' });
    return res;
  }
  // Someone who picked English earlier and opens "/" goes to "/en".
  if (pathname === '/' && req.cookies.get(LANG_COOKIE)?.value === 'en') {
    return NextResponse.redirect(new URL('/en', req.url));
  }
  // Opening "/en" means English is the choice from now on.
  if (pathname === '/en' && req.cookies.get(LANG_COOKIE)?.value !== 'en') {
    const res = NextResponse.next();
    res.cookies.set(LANG_COOKIE, 'en', { path: '/', maxAge: YEAR, sameSite: 'lax' });
    return res;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/en', '/admin/:path*'],
};
