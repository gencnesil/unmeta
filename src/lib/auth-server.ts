import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { SESSION_COOKIE, validSession } from '@/lib/auth';

export async function requireSession() {
  if (!validSession((await cookies()).get(SESSION_COOKIE)?.value)) redirect('/login/');
}
