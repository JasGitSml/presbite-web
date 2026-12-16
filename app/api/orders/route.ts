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
    if (!stall.isOpen) {
      return NextResponse.json({ error: 'This stall is currently closed.' }, { status: 409 });
    }

    const rawItems = body.items ?? [];
    if (rawItems.length === 0) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }
    if (rawItems.length > 50) {
      return NextResponse.json({ error: 'Your cart has too many distinct items.' }, { status: 400 });
    }

    const menuItems = new Map(stall.items.map((item) => [item.id, item]));
    const items: OrderItem[] = [];
    for (const [idx, item] of rawItems.entries()) {
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        return NextResponse.json({ error: 'Each item must have a valid quantity.' }, { status: 400 });
      }
      const menuItem = menuItems.get(item.menuItemId);
      if (!menuItem) {
        return NextResponse.json(
          { error: 'One or more items are no longer available. Refresh your cart and try again.' },
          { status: 409 }
        );
      }
      items.push({
        id: `oi-${Date.now()}-${idx}`,
        menuItemId: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: item.quantity,
        notes: typeof item.notes === 'string' ? item.notes.trim() : '',
      });
    }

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
