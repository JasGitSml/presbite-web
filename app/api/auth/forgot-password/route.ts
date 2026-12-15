import { NextRequest, NextResponse } from 'next/server';
import { validateEmail } from '@/lib/format';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = body.email?.trim() ?? '';
    if (!validateEmail(email)) {
      return NextResponse.json(
        { error: 'Enter a valid email, e.g. name@campus.edu.' },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      email,
      message: "If an account exists for this email, we'll send a reset link.",
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
