import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/lib/db';
import { SESSION_COOKIE_NAME } from '@/lib/auth-cookie';
import { classifyDatabaseError } from '@/lib/auth-error';
import { validateEmail } from '@/lib/format';

export async function POST(req: NextRequest) {
  let body: {
    fullName?: string;
    email?: string;
    password?: string;
  };
  try {
    body = (await req.json()) as {
      fullName?: string;
      email?: string;
      password?: string;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  try {
    const fullName = body.fullName?.trim() ?? '';
    const email = body.email?.trim() ?? '';
    const password = body.password ?? '';

    if (!fullName) {
      return NextResponse.json({ error: 'Enter your full name.' }, { status: 400 });
    }
    if (!validateEmail(email)) {
      return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: 'Use at least 8 characters.' }, { status: 400 });
    }

    const result = await registerUser(fullName, email, password);
    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const res = NextResponse.json({ user: result.user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, result.token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  } catch (error) {
    const pgCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (pgCode === '23505') {
      return NextResponse.json(
        { error: 'An account with this email already exists. Try logging in instead.' },
        { status: 409 }
      );
    }
    console.error('[auth/signup] Registration failed:', error);
    return NextResponse.json(
      { error: classifyDatabaseError(error, 'Unable to create account.') },
      { status: 500 }
    );
  }
}
