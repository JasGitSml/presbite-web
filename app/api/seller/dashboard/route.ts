import { connection, NextResponse } from 'next/server';
import { getAssignedSellerSessionUserFromCookies } from '@/lib/auth-cookie';
import { getSellerOverview } from '@/lib/db';

export async function GET() {
  await connection();
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  const dashboard = await getSellerOverview(user.sellerStallId);
  if (!dashboard.stall) {
    return NextResponse.json({ error: 'Assigned stall not found.' }, { status: 404 });
  }
  return NextResponse.json({ dashboard });
}
