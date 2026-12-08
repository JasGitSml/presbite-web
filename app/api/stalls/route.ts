import { NextResponse } from 'next/server';
import { getStallsWithReviews } from '@/lib/db';

export async function GET() {
  const stalls = await getStallsWithReviews();
  return NextResponse.json({ stalls });
}
