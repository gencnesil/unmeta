import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  createSession,
  sameOrigin,
  SESSION_COOKIE,
  SESSION_SECONDS,
  validCredentials,
  validSession,
} from '@/lib/auth';
import { POST as login } from '@/app/api/auth/login/route';
import { POST as logout } from '@/app/api/auth/logout/route';
import { proxy } from '@/proxy';

beforeEach(() => {
  vi.stubEnv('AUTH_USERNAME', 'login');
  vi.stubEnv('AUTH_PASSWORD', 'unit-test-password');
  vi.stubEnv('AUTH_SECRET', 'unit-tests-only-not-a-production-session-secret');
});
afterEach(() => vi.unstubAllEnvs());

describe('server-side company access', () => {
  it('rejects incorrect credentials and fails closed without server secrets', () => {
    expect(validCredentials('login', 'unit-test-password')).toBe(true);
    expect(validCredentials('Login', 'unit-test-password')).toBe(false);
    expect(validCredentials('login', 'wrong')).toBe(false);
    vi.stubEnv('AUTH_SECRET', '');
    expect(() => validCredentials('login', 'unit-test-password')).toThrow();
    expect(validSession('forged')).toBe(false);
  });

  it('rejects tampered, expired and malformed session cookies', () => {
    const now = 1_800_000_000_000;
    const session = createSession(now);
    expect(validSession(session, now)).toBe(true);
    expect(validSession(session, now + SESSION_SECONDS * 1000)).toBe(false);
    expect(validSession(session, now - 1000)).toBe(false);
    expect(validSession(session + 'x', now)).toBe(false);
    expect(validSession(session + '.extra', now)).toBe(false);
    expect(validSession(undefined, now)).toBe(false);
    vi.stubEnv('AUTH_PASSWORD', 'changed');
    expect(validSession(session, now)).toBe(false);
  });

  it('checks authentication before serving protected pages and API routes', () => {
    const protectedPage = proxy(new NextRequest('https://remove.example/'));
    expect(protectedPage.status).toBe(307);
    expect(protectedPage.headers.get('location')).toBe('https://remove.example/login/');
    expect(protectedPage.headers.get('cache-control')).toContain('no-store');
    expect(proxy(new NextRequest('https://remove.example/api/private/')).status).toBe(401);
    expect(proxy(new NextRequest('https://remove.example/login/')).status).toBe(200);
    const authenticated = new NextRequest('https://remove.example/', {
      headers: { cookie: `${SESSION_COOKIE}=${createSession()}` },
    });
    expect(proxy(authenticated).status).toBe(200);
  });

  it('blocks cross-origin credential and logout requests', async () => {
    const request = new Request('https://remove.example/api/auth/login/', {
      method: 'POST',
      headers: { Origin: 'https://other.example' },
    });
    expect(sameOrigin(request)).toBe(false);
    expect((await login(request)).status).toBe(403);
    expect((await logout(request)).status).toBe(403);
  });

  it('compares the browser origin with Host when Next.js normalizes loopback addresses', async () => {
    const request = new Request('http://localhost:3100/api/auth/login/', {
      method: 'POST',
      headers: { Origin: 'http://127.0.0.1:3100', Host: '127.0.0.1:3100' },
      body: new URLSearchParams({ username: 'login', password: 'unit-test-password' }),
    });
    expect(sameOrigin(request)).toBe(true);
    const response = await login(request);
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('http://127.0.0.1:3100/');
  });

  it('issues an HttpOnly secure cookie only for valid credentials', async () => {
    const request = (password: string) =>
      new Request('https://remove.example/api/auth/login/', {
        method: 'POST',
        headers: { Origin: 'https://remove.example' },
        body: new URLSearchParams({ username: 'login', password }),
      });
    const invalid = await login(request('wrong'));
    expect(invalid.headers.get('set-cookie')).toBeNull();
    expect(invalid.headers.get('location')).toContain('error=invalid');
    const response = await login(request('unit-test-password'));
    expect(response.status).toBe(303);
    const cookie = response.headers.get('set-cookie')!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=lax');
    expect(cookie).not.toContain('unit-test-password');
    const token = cookie.split(';')[0].slice(`${SESSION_COOKIE}=`.length);
    expect(validSession(token)).toBe(true);
    const signedOut = await logout(
      new Request('https://remove.example/api/auth/logout/', {
        method: 'POST',
        headers: { Origin: 'https://remove.example' },
      }),
    );
    expect(signedOut.headers.get('set-cookie')).toContain('Max-Age=0');
  });
});
