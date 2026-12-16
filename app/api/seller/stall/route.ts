import { NextRequest, NextResponse } from 'next/server';
import { getAssignedSellerSessionUserFromCookies } from '@/lib/auth-cookie';
import { updateSellerStallStatus } from '@/lib/db';

export async function PATCH(request: NextRequest) {
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  let body: { isOpen?: unknown };
  try {
    body = (await request.json()) as { isOpen?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
  if (typeof body.isOpen !== 'boolean') {
    return NextResponse.json({ error: 'A valid open status is required.' }, { status: 400 });
  }

  const updated = await updateSellerStallStatus(user.sellerStallId, body.isOpen);
  if (!updated) {
    return NextResponse.json({ error: 'Assigned stall not found.' }, { status: 404 });
  }
  return NextResponse.json({ isOpen: body.isOpen });
}
