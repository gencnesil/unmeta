import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'unmeta_session';
export const SESSION_SECONDS = 8 * 60 * 60;

function configuration() {
  const username = process.env.AUTH_USERNAME || 'login';
  const password = process.env.AUTH_PASSWORD;
  const secret = process.env.AUTH_SECRET;
  if (!password || !secret || secret.length < 32) {
    throw new Error('AUTH_PASSWORD and AUTH_SECRET (at least 32 characters) must be configured.');
  }
  return { username, password, secret };
}

function equal(left: string, right: string) {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

export function validCredentials(username: string, password: string) {
  const configured = configuration();
  const usernameMatches = equal(username, configured.username);
  const passwordMatches = equal(password, configured.password);
  return usernameMatches && passwordMatches;
}

function signature(payload: string) {
  const configured = configuration();
  // Changing either credential also invalidates previously issued sessions.
  return createHmac('sha256', configured.secret)
    .update(JSON.stringify([configured.username, configured.password, payload]))
    .digest('base64url');
}

export function createSession(now = Date.now()) {
  const payload = `${Math.floor(now / 1000) + SESSION_SECONDS}.${randomBytes(24).toString('base64url')}`;
  return `${payload}.${signature(payload)}`;
}

export function validSession(token: string | undefined, now = Date.now()) {
  if (!token || token.length > 256) return false;
  const [expires, nonce, signed, ...extra] = token.split('.');
  if (extra.length || !/^\d+$/.test(expires) || !/^[A-Za-z0-9_-]{32}$/.test(nonce ?? '') || !signed)
    return false;
  const expiresAt = Number(expires);
  const seconds = Math.floor(now / 1000);
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= seconds ||
    expiresAt > seconds + SESSION_SECONDS
  )
    return false;
  try {
    return equal(signed, signature(`${expires}.${nonce}`));
  } catch {
    return false;
  }
}

export function requestOrigin(request: Request) {
  const url = new URL(request.url);
  // Next.js normalizes loopback URLs to localhost; Host retains the browser's origin.
  const host = request.headers.get('host');
  if (host) url.host = host;
  return url.origin;
}

export function sameOrigin(request: Request) {
  return request.headers.get('origin') === requestOrigin(request);
}
