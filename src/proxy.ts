import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { SESSION_COOKIE, validSession } from '@/lib/auth';

export function proxy(request: NextRequest) {
  const nonce = randomBytes(16).toString('base64');
  const development = process.env.NODE_ENV === 'development';
  const policy = `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'${development ? ' ws: wss:' : ''}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', policy);
  const pathname = request.nextUrl.pathname;
  const loginPage = pathname === '/login/';
  const authEndpoint = pathname === '/api/auth/login/' || pathname === '/api/auth/logout/';
  const authenticated = validSession(request.cookies.get(SESSION_COOKIE)?.value);
  let response: NextResponse;

  if (!authenticated && !loginPage && !authEndpoint) {
    response = pathname.startsWith('/api/')
      ? NextResponse.json({ error: 'Giriş yapmanız gerekiyor.' }, { status: 401 })
      : NextResponse.redirect(new URL('/login/', request.url));
  } else if (authenticated && loginPage) {
    response = NextResponse.redirect(new URL('/', request.url));
  } else {
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  response.headers.set('Cache-Control', 'private, no-store, max-age=0');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive, nosnippet, noimageindex');
  response.headers.set('Content-Security-Policy', policy);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|robots.txt|sw.js|icon.svg|icons/|licenses/).*)'],
};
