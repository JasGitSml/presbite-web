import { NextRequest, NextResponse } from 'next/server';
import { getAssignedSellerSessionUserFromCookies } from '@/lib/auth-cookie';
import { createSellerMenuItem } from '@/lib/db';
import { deleteMenuImage, MenuImageStorageError, uploadMenuImage } from '@/lib/supabase-storage';
import { parseSellerMenuItemRequest } from '@/lib/seller-validation';

export async function POST(request: NextRequest) {
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  let requestData: Awaited<ReturnType<typeof parseSellerMenuItemRequest>>;
  try {
    requestData = await parseSellerMenuItemRequest(request);
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  if (!requestData.input) {
    return NextResponse.json({ error: 'Check the menu item fields and try again.' }, { status: 400 });
  }
  if (!requestData.image) {
    return NextResponse.json({ error: 'Please upload a photo for this menu item.' }, { status: 400 });
  }

  let imageUrl: string;
  try {
    imageUrl = await uploadMenuImage(user.sellerStallId, requestData.image);
  } catch (error) {
    if (error instanceof MenuImageStorageError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    console.error('Seller menu photo upload failed:', error);
    return NextResponse.json({ error: 'Could not upload the menu photo.' }, { status: 500 });
  }

  try {
    const item = await createSellerMenuItem(user.sellerStallId, {
      ...requestData.input,
      imageUrl,
    });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    try {
      await deleteMenuImage(imageUrl);
    } catch (cleanupError) {
      console.error('Could not remove an unclaimed menu photo:', cleanupError);
    }
    console.error('Seller menu item creation failed:', error);
    return NextResponse.json({ error: 'Could not create this menu item.' }, { status: 500 });
  }
}
