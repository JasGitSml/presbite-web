import { connection, NextResponse } from 'next/server';
import { getStallsWithReviews } from '@/lib/db';

export async function GET() {
  await connection();
  const stalls = await getStallsWithReviews();
  return NextResponse.json({ stalls });
}
