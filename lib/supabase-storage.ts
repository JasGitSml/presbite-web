import { randomUUID } from 'node:crypto';

const MENU_IMAGE_BUCKET = 'menu-images';
const MENU_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
const MENU_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export class MenuImageStorageError extends Error {
  constructor(
    message: string,
    readonly statusCode: number = 500
  ) {
    super(message);
    this.name = 'MenuImageStorageError';
  }
}

interface StorageConfig {
  baseUrl: string;
  serviceRoleKey: string;
}

function getStorageConfig(): StorageConfig {
  const baseUrl = process.env.SUPABASE_URL?.trim().replace(/\/+$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!baseUrl || !serviceRoleKey) {
    throw new MenuImageStorageError(
      'Menu photo uploads need SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the server environment.',
      503
    );
  }
  if (serviceRoleKey.startsWith('sb_publishable_')) {
    throw new MenuImageStorageError(
      'SUPABASE_SERVICE_ROLE_KEY is set to a publishable key. Use a Supabase secret or legacy service_role key instead.',
      503
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(baseUrl);
  } catch {
    throw new MenuImageStorageError('SUPABASE_URL is not a valid URL.', 503);
  }
  if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost') {
    throw new MenuImageStorageError('SUPABASE_URL must use HTTPS.', 503);
  }

  return { baseUrl: parsedUrl.origin, serviceRoleKey };
}

function storageHeaders(config: StorageConfig): HeadersInit {
  return {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
  };
}

async function ensureMenuImageBucket(config: StorageConfig): Promise<void> {
  const bucketUrl = `${config.baseUrl}/storage/v1/bucket/${MENU_IMAGE_BUCKET}`;
  const headers = storageHeaders(config);
  const currentResponse = await fetch(bucketUrl, { headers, cache: 'no-store' });

  if (currentResponse.ok) {
    const bucket = (await currentResponse.json()) as { public?: boolean };
    await ensureBucketIsPublic(config, bucketUrl, bucket.public);
    return;
  }

  const missingBucketDetails =
    currentResponse.status === 400
      ? ((await currentResponse.clone().json().catch(() => null)) as
          | { statusCode?: string; code?: string }
          | null)
      : null;
  const bucketDoesNotExist =
    currentResponse.status === 404 ||
    missingBucketDetails?.statusCode === '404' ||
    missingBucketDetails?.code === 'NoSuchBucket';
  if (!bucketDoesNotExist) {
    throw new MenuImageStorageError(
      `Could not check the ${MENU_IMAGE_BUCKET} storage bucket (${currentResponse.status}).`,
      502
    );
  }

  const createResponse = await fetch(`${config.baseUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: MENU_IMAGE_BUCKET,
      name: MENU_IMAGE_BUCKET,
      public: true,
      file_size_limit: MENU_IMAGE_MAX_BYTES,
      allowed_mime_types: MENU_IMAGE_TYPES,
    }),
  });
  const createError = (await createResponse.clone().json().catch(() => null)) as
    | { statusCode?: string; code?: string }
    | null;
  const bucketAlreadyExists =
    createResponse.status === 409 ||
    createError?.statusCode === '409' ||
    createError?.code === 'BucketAlreadyExists';
  if (createResponse.ok) return;
  if (bucketAlreadyExists) {
    const existingResponse = await fetch(bucketUrl, { headers, cache: 'no-store' });
    if (!existingResponse.ok) {
      throw new MenuImageStorageError(
        `Could not verify the existing ${MENU_IMAGE_BUCKET} storage bucket (${existingResponse.status}).`,
        502
      );
    }
    const existingBucket = (await existingResponse.json()) as { public?: boolean };
    await ensureBucketIsPublic(config, bucketUrl, existingBucket.public);
    return;
  }
  if (createError?.statusCode === '403' || createError?.code === 'AccessDenied') {
    throw new MenuImageStorageError(
      'Supabase denied bucket creation. Use a secret or legacy service_role key for this project, not a publishable key.',
      503
    );
  }

  throw new MenuImageStorageError(
    `Could not create the ${MENU_IMAGE_BUCKET} storage bucket (${createResponse.status}).`,
    502
  );
}

async function ensureBucketIsPublic(
  config: StorageConfig,
  bucketUrl: string,
  isPublic: boolean | undefined
): Promise<void> {
  if (isPublic) return;

  const response = await fetch(bucketUrl, {
    method: 'PUT',
    headers: { ...storageHeaders(config), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      public: true,
      file_size_limit: MENU_IMAGE_MAX_BYTES,
      allowed_mime_types: MENU_IMAGE_TYPES,
    }),
  });
  if (!response.ok) {
    throw new MenuImageStorageError(
      `Could not configure the ${MENU_IMAGE_BUCKET} storage bucket (${response.status}).`,
      502
    );
  }
}

function identifyImage(bytes: Uint8Array): { contentType: string; extension: string } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: 'image/jpeg', extension: 'jpg' };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { contentType: 'image/png', extension: 'png' };
  }
  if (
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
    String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  ) {
    return { contentType: 'image/webp', extension: 'webp' };
  }
  return null;
}

export async function uploadMenuImage(stallId: string, file: File): Promise<string> {
  if (file.size < 1 || file.size > MENU_IMAGE_MAX_BYTES) {
    throw new MenuImageStorageError('Choose an image smaller than 4 MB.', 400);
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = identifyImage(bytes);
  if (!image) {
    throw new MenuImageStorageError('Upload a valid JPEG, PNG, or WebP image.', 400);
  }

  const config = getStorageConfig();
  await ensureMenuImageBucket(config);

  const objectPath = `${stallId}/${randomUUID()}.${image.extension}`;
  const encodedPath = objectPath.split('/').map(encodeURIComponent).join('/');
  const response = await fetch(
    `${config.baseUrl}/storage/v1/object/${MENU_IMAGE_BUCKET}/${encodedPath}`,
    {
      method: 'POST',
      headers: {
        ...storageHeaders(config),
        'Content-Type': image.contentType,
        'x-upsert': 'false',
      },
      body: bytes,
    }
  );
  if (!response.ok) {
    throw new MenuImageStorageError(`Supabase Storage upload failed (${response.status}).`, 502);
  }

  return `${config.baseUrl}/storage/v1/object/public/${MENU_IMAGE_BUCKET}/${encodedPath}`;
}

export async function deleteMenuImage(imageUrl: string): Promise<void> {
  const config = getStorageConfig();
  const url = new URL(imageUrl);
  const objectPrefix = `/storage/v1/object/public/${MENU_IMAGE_BUCKET}/`;
  if (url.origin !== config.baseUrl || !url.pathname.startsWith(objectPrefix)) {
    throw new MenuImageStorageError('The saved menu photo URL is not in the configured bucket.');
  }

  const objectPath = decodeURIComponent(url.pathname.slice(objectPrefix.length));
  const response = await fetch(`${config.baseUrl}/storage/v1/object/${MENU_IMAGE_BUCKET}`, {
    method: 'DELETE',
    headers: {
      ...storageHeaders(config),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefixes: [objectPath] }),
  });
  if (!response.ok) {
    throw new MenuImageStorageError(`Could not remove the previous menu photo (${response.status}).`, 502);
  }
}
