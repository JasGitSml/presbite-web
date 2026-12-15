import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser } from '@/lib/db';
import { SESSION_COOKIE_NAME } from '@/lib/auth-cookie';
import { classifyDatabaseError } from '@/lib/auth-error';

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = (await req.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  try {
    const email = body.email ?? '';
    const password = body.password ?? '';

    const result = await authenticateUser(email, password);
    if (!result) {
      return NextResponse.json(
        { error: 'Email or password is incorrect. Try again or reset your password.' },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ user: result.user });
    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    console.error('[auth/login] Login failed:', error);
    return NextResponse.json(
      { error: classifyDatabaseError(error, 'Unable to process login request.') },
      { status: 500 }
    );
  }
}
