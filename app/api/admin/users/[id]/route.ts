import { NextRequest, NextResponse } from 'next/server';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { updateAccountRole } from '@/lib/db';
import { UserRole } from '@/types';

const ROLES: UserRole[] = ['user', 'seller', 'admin'];
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const actor = await getSessionUserFromCookies();
  if (!actor || actor.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await context.params;
  const body = await request.json() as { role?: UserRole; sellerStallId?: string | null };
  if (!body.role || !ROLES.includes(body.role)) return NextResponse.json({ error: 'Invalid role.' }, { status: 400 });
  if (id === actor.id && body.role !== 'admin') return NextResponse.json({ error: 'You cannot remove your own administrator access.' }, { status: 400 });
  const updated = await updateAccountRole(id, body.role, body.sellerStallId ?? null);
  if (!updated) return NextResponse.json({ error: 'Account or assigned stall not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
