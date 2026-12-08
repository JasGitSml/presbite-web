import { NextResponse } from 'next/server';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getLoyaltyState, getUserOrders } from '@/lib/db';

export async function GET() {
  const user = await getSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ user: null });
  }
  const [orders, loyalty] = await Promise.all([
    getUserOrders(user.id),
    getLoyaltyState(user.id),
  ]);
  return NextResponse.json({
    user,
    orders,
    loyalty,
  });
}
