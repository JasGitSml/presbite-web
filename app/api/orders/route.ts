import { NextRequest, NextResponse } from 'next/server';
import { getCustomerSessionUserFromCookies } from '@/lib/auth-cookie';
import { createOrder, getStallById, getUserOrders } from '@/lib/db';
import { OrderItem, PaymentMethod } from '@/types';

export async function GET() {
  const user = await getCustomerSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const orders = await getUserOrders(user.id);
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  const user = await getCustomerSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      stallId?: string;
      paymentMethod?: PaymentMethod;
      simulateFailure?: boolean;
      items?: Array<{
        menuItemId: string;
        name: string;
        price: number;
        quantity: number;
        notes?: string;
      }>;
    };

    if (body.simulateFailure) {
      return NextResponse.json(
        { error: "Payment didn't go through. Please try again or switch payment method." },
        { status: 402 }
      );
    }

    const stall = body.stallId ? await getStallById(body.stallId) : null;
    if (!stall) {
      return NextResponse.json({ error: 'Stall not found.' }, { status: 404 });
    }

    const rawItems = body.items ?? [];
    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    const items: OrderItem[] = rawItems.map((item, idx) => ({
      id: `oi-${Date.now()}-${idx}`,
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: Math.max(1, item.quantity),
      notes: item.notes ?? '',
    }));

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const serviceFee = 0;
    const total = subtotal + serviceFee;

    const order = await createOrder({
      userId: user.id,
      stallId: stall.id,
      stallName: stall.name,
      pickupLocation: stall.location,
      paymentMethod: body.paymentMethod ?? 'QRIS',
      subtotal,
      serviceFee,
      total,
      items,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to place order.' }, { status: 400 });
  }
}
