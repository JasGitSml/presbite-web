import { SellerMenuItemInput } from '@/types';

const MENU_CATEGORIES = ['Rice', 'Noodles', 'Snacks', 'Drinks'] as const;

export function parseSellerMenuItemInput(value: unknown): SellerMenuItemInput | null {
  if (!value || typeof value !== 'object') return null;

  const item = value as Record<string, unknown>;
  const name = typeof item.name === 'string' ? item.name.trim() : '';
  const category = item.category;
  const price = item.price;
  const description = typeof item.description === 'string' ? item.description.trim() : '';
  const prepMinutes = item.prepMinutes;
  const emoji = typeof item.emoji === 'string' ? item.emoji.trim() : '';

  if (
    !name ||
    name.length > 80 ||
    typeof category !== 'string' ||
    !MENU_CATEGORIES.includes(category as (typeof MENU_CATEGORIES)[number]) ||
    typeof price !== 'number' ||
    !Number.isInteger(price) ||
    price < 1 ||
    price > 2_000_000 ||
    description.length > 300 ||
    typeof prepMinutes !== 'number' ||
    !Number.isInteger(prepMinutes) ||
    prepMinutes < 1 ||
    prepMinutes > 240 ||
    emoji.length > 12
  ) {
    return null;
  }

  return {
    name,
    category: category as SellerMenuItemInput['category'],
    price,
    description,
    prepMinutes,
    emoji: emoji || '🍽️',
    isAvailable: typeof item.isAvailable === 'boolean' ? item.isAvailable : true,
  };
}

export function parseSellerMenuItemFormData(formData: FormData): SellerMenuItemInput | null {
  return parseSellerMenuItemInput({
    name: formData.get('name'),
    category: formData.get('category'),
    price: Number(formData.get('price')),
    description: formData.get('description'),
    prepMinutes: Number(formData.get('prepMinutes')),
    emoji: '🍽️',
    isAvailable: formData.get('isAvailable') === 'true',
  });
}

export async function parseSellerMenuItemRequest(
  request: Request
): Promise<{ input: SellerMenuItemInput | null; image: File | null; isMultipart: boolean }> {
  if (request.headers.get('content-type')?.includes('multipart/form-data')) {
    const formData = await request.formData();
    const image = formData.get('image');
    if (image !== null && typeof image === 'string') {
      throw new TypeError('Menu photo must be uploaded as a file.');
    }
    return {
      input: parseSellerMenuItemFormData(formData),
      image,
      isMultipart: true,
    };
  }
  return {
    input: parseSellerMenuItemInput(await request.json()),
    image: null,
    isMultipart: false,
  };
}
