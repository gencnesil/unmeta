import { NextResponse } from 'next/server';
import { requestOrigin, sameOrigin, SESSION_COOKIE } from '@/lib/auth';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  const response = NextResponse.redirect(new URL('/login/', requestOrigin(request)), 303);
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: new URL(request.url).protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
