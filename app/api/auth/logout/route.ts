import { NextResponse } from 'next/server';
import { deleteSession } from '@/lib/db';
import { getSessionTokenFromCookies, SESSION_COOKIE_NAME } from '@/lib/auth-cookie';

export async function POST() {
  const token = await getSessionTokenFromCookies();
  if (token) {
    await deleteSession(token);
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE_NAME);
  return res;
}
