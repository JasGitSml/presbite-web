import { NextRequest, NextResponse } from 'next/server';
import { getAssignedSellerSessionUserFromCookies } from '@/lib/auth-cookie';
import { deleteSellerMenuItem, getSellerMenuItem, updateSellerMenuItem } from '@/lib/db';
import { deleteMenuImage, MenuImageStorageError, uploadMenuImage } from '@/lib/supabase-storage';
import { parseSellerMenuItemRequest } from '@/lib/seller-validation';
import type { SellerMenuItem } from '@/types';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const existingItem = await getSellerMenuItem(user.sellerStallId, id);
  if (!existingItem) {
    return NextResponse.json({ error: 'Menu item not found for this stall.' }, { status: 404 });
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

  if (requestData.isMultipart && !requestData.image && !existingItem.imageUrl) {
    return NextResponse.json({ error: 'Please upload a photo for this menu item.' }, { status: 400 });
  }

  let imageUrl: string | undefined;
  if (requestData.image) {
    try {
      imageUrl = await uploadMenuImage(user.sellerStallId, requestData.image);
    } catch (error) {
      if (error instanceof MenuImageStorageError) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode });
      }
      console.error('Seller menu photo upload failed:', error);
      return NextResponse.json({ error: 'Could not upload the menu photo.' }, { status: 500 });
    }
  }

  let item: SellerMenuItem | null;
  try {
    item = await updateSellerMenuItem(user.sellerStallId, id, {
      ...requestData.input,
      ...(imageUrl ? { imageUrl } : {}),
    });
  } catch (error) {
    if (imageUrl) {
      try {
        await deleteMenuImage(imageUrl);
      } catch (cleanupError) {
        console.error('Could not remove an unclaimed replacement photo:', cleanupError);
      }
    }
    console.error('Seller menu item update failed:', error);
    return NextResponse.json({ error: 'Could not update this menu item.' }, { status: 500 });
  }
  if (!item) {
    if (imageUrl) {
      try {
        await deleteMenuImage(imageUrl);
      } catch (cleanupError) {
        console.error('Could not remove an unclaimed replacement photo:', cleanupError);
      }
    }
    return NextResponse.json({ error: 'Menu item not found for this stall.' }, { status: 404 });
  }

  let warning: string | undefined;
  if (imageUrl && existingItem.imageUrl) {
    try {
      await deleteMenuImage(existingItem.imageUrl);
    } catch (error) {
      console.error('Could not remove the previous menu photo:', error);
      warning = 'The new photo was saved, but the previous photo could not be removed from storage.';
    }
  }
  return NextResponse.json({ item, warning });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAssignedSellerSessionUserFromCookies();
  if (!user?.sellerStallId) {
    return NextResponse.json({ error: 'Seller access is required.' }, { status: 401 });
  }

  const { id } = await context.params;
  const existingItem = await getSellerMenuItem(user.sellerStallId, id);
  const deleted = await deleteSellerMenuItem(user.sellerStallId, id);
  if (!deleted) {
    return NextResponse.json({ error: 'Menu item not found for this stall.' }, { status: 404 });
  }

  let warning: string | undefined;
  if (existingItem?.imageUrl) {
    try {
      await deleteMenuImage(existingItem.imageUrl);
    } catch (error) {
      console.error('Could not remove the deleted menu item photo:', error);
      warning = 'The item was deleted, but its photo could not be removed from storage.';
    }
  }
  return NextResponse.json({ deleted: true, warning });
}
