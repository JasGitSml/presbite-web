import { NextRequest, NextResponse } from 'next/server';
import { getAssignedSellerSessionUserFromCookies } from '@/lib/auth-cookie';
import { updateSellerOrderStatus } from '@/lib/db';
import { OrderStatus } from '@/types';

const SELLER_ORDER_STATUSES: OrderStatus[] = ['Ready', 'Completed'];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  let body: { status?: unknown };
  try {
    body = (await request.json()) as { status?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  if (
    typeof body.status !== 'string' ||
    !SELLER_ORDER_STATUSES.includes(body.status as OrderStatus)
  ) {
    return NextResponse.json({ error: 'Invalid order status.' }, { status: 400 });
  }

  const { id } = await context.params;
  const result = await updateSellerOrderStatus(user.sellerStallId, id, body.status as OrderStatus);
  if (!result.success && result.reason === 'not-found') {
    return NextResponse.json({ error: 'Order not found for this stall.' }, { status: 404 });
  }
  if (!result.success) {
    return NextResponse.json({ error: 'Order status can no longer be advanced.' }, { status: 409 });
  }
  return NextResponse.json({
    status: result.status,
    unlockedVoucher: result.unlockedVoucher,
  });
}
