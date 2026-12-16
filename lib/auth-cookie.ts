import { cookies } from 'next/headers';
import { getUserBySessionToken } from '@/lib/db';
import { UserProfile } from '@/types';

export const SESSION_COOKIE_NAME = 'presbite_session';

export async function getSessionUserFromCookies(): Promise<UserProfile | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return await getUserBySessionToken(token);
}

export async function getSessionTokenFromCookies(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function getCustomerSessionUserFromCookies(): Promise<UserProfile | null> {
  const user = await getSessionUserFromCookies();
  return user?.role === 'user' ? user : null;
}

export async function getAssignedSellerSessionUserFromCookies(): Promise<UserProfile | null> {
  const user = await getSessionUserFromCookies();
  return user?.role === 'seller' && user.sellerStallId ? user : null;
}
