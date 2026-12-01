import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { LockKeyhole } from 'lucide-react';
import { SESSION_COOKIE, validSession } from '@/lib/auth';

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (validSession((await cookies()).get(SESSION_COOKIE)?.value)) redirect('/');
  const { error } = await searchParams;
  const message =
    error === 'invalid'
      ? 'Kullanıcı adı veya şifre hatalı.'
      : error === 'config'
        ? 'Giriş ayarları tamamlanmamış.'
        : undefined;

  return (
    <main className="login-page">
      <form className="login-card" action="/api/auth/login/" method="post">
        <div className="login-icon">
          <LockKeyhole size={26} aria-hidden="true" />
        </div>
        <h1>Giriş yap</h1>
        <div className="login-field">
          <label htmlFor="username">Kullanıcı adı</label>
          <input id="username" name="username" autoComplete="username" required maxLength={128} />
        </div>
        <div className="login-field">
          <label htmlFor="password">Şifre</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={256}
          />
        </div>
        {message && (
          <p className="login-error" role="alert">
            {message}
          </p>
        )}
        <button className="button button-primary" type="submit">
          Giriş yap
        </button>
      </form>
    </main>
  );
}
