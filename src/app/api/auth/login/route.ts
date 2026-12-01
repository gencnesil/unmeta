import { NextResponse } from 'next/server';
import {
  createSession,
  requestOrigin,
  sameOrigin,
  SESSION_COOKIE,
  SESSION_SECONDS,
  validCredentials,
} from '@/lib/auth';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  if (Number(request.headers.get('content-length')) > 4096)
    return new Response(null, { status: 413 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response(null, { status: 400 });
  }
  const username = form.get('username');
  const password = form.get('password');
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username.length > 128 ||
    password.length > 256
  )
    return new Response(null, { status: 400 });

  let valid: boolean;
  try {
    valid = validCredentials(username, password);
  } catch {
    return NextResponse.redirect(new URL('/login/?error=config', requestOrigin(request)), 303);
  }
  if (!valid)
    return NextResponse.redirect(new URL('/login/?error=invalid', requestOrigin(request)), 303);

  const response = NextResponse.redirect(new URL('/', requestOrigin(request)), 303);
  response.cookies.set(SESSION_COOKIE, createSession(), {
    httpOnly: true,
    secure: new URL(request.url).protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  });
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
