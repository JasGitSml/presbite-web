import { NextRequest, NextResponse } from 'next/server';
import { getCustomerSessionUserFromCookies } from '@/lib/auth-cookie';
import { updateUserPreferences } from '@/lib/db';
import { PaymentMethod } from '@/types';

export async function PATCH(req: NextRequest) {
  const user = await getCustomerSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<{
      defaultPayment: PaymentMethod;
      notificationsEnabled: boolean;
      favorites: string[];
      fullName: string;
    }>;

    const updated = await updateUserPreferences(user.id, body);
    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }
    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json({ error: 'Unable to update preferences.' }, { status: 400 });
  }
}
