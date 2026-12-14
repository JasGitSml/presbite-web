import { NextResponse } from 'next/server';
import { getCustomerSessionUserFromCookies } from '@/lib/auth-cookie';
import { getLoyaltyState } from '@/lib/db';

export async function GET() {
  const user = await getCustomerSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const loyalty = await getLoyaltyState(user.id);
  return NextResponse.json(loyalty);
}
