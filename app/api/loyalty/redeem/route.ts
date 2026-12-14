import { NextRequest, NextResponse } from 'next/server';
import { getCustomerSessionUserFromCookies } from '@/lib/auth-cookie';
import { redeemVoucherAtStall } from '@/lib/db';

export async function POST(req: NextRequest) {
  const user = await getCustomerSessionUserFromCookies();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      stallId?: string;
      referenceCode?: string;
    };

    if (!body.stallId) {
      return NextResponse.json({ error: 'Select a participating stall.' }, { status: 400 });
    }

    const result = await redeemVoucherAtStall({
      userId: user.id,
      stallId: body.stallId,
      referenceCode: body.referenceCode,
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Unable to redeem voucher.' }, { status: 400 });
  }
}
