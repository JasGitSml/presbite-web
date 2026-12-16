import crypto from 'node:crypto';
import { Pool, PoolClient } from 'pg';
import { hashPassword, verifyPassword } from '@/lib/password';
import {
  FoodCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  RedemptionRecord,
  SellerDashboardData,
  SellerMenuItem,
  SellerMenuItemInput,
  SellerOrderUpdateResult,
  Stall,
  StallReview,
  UserProfile,
  Voucher,
  UserRole,
} from '@/types';

declare global {
  var __presbitePgPool: Pool | undefined;
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

async function getSqliteDb() {
  if (process.env.VERCEL) {
    throw new Error('DATABASE_URL environment variable is not set on Vercel.');
  }
  return await import('@/lib/sqlite-db');
}

function normalizePgConnectionString(raw: string): {
  connectionString: string;
  requiresSsl: boolean;
} {
  const requiresSsl =
    raw.includes('supabase.co') ||
    raw.includes('supabase.com') ||
    raw.includes('sslmode=require') ||
    raw.includes('sslmode=verify-ca') ||
    raw.includes('sslmode=verify-full');

  if (!requiresSsl) {
    return { connectionString: raw, requiresSsl: false };
  }

  try {
    const parsed = new URL(raw);
    // pg-connection-string overwrites explicit `ssl` options when sslmode is in the URL.
    parsed.searchParams.delete('sslmode');
    parsed.searchParams.delete('uselibpqcompat');
    return { connectionString: parsed.toString(), requiresSsl: true };
  } catch {
    return { connectionString: raw, requiresSsl: true };
  }
}

function getPool(): Pool {
  if (!globalThis.__presbitePgPool) {
    const rawConnectionString = process.env.DATABASE_URL?.trim();
    if (!rawConnectionString) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }

    const { connectionString, requiresSsl } = normalizePgConnectionString(rawConnectionString);

    globalThis.__presbitePgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: requiresSsl ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalThis.__presbitePgPool;
}

async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

function toIso(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : String(value);
}

interface RawProfileRow {
  id: string;
  role: UserRole;
  seller_stall_id: string | null;
  full_name: string;
  email: string;
  password_hash: string | null;
  completed_orders: number;
  available_vouchers: number;
  default_payment: string;
  order_updates_enabled: boolean;
  favorites: string[] | null;
  created_at: Date | string;
}

function mapProfileRow(row: RawProfileRow): UserProfile {
  return {
    id: row.id,
    role: row.role ?? 'user',
    sellerStallId: row.seller_stall_id ?? null,
    fullName: row.full_name,
    email: row.email,
    completedOrders: row.completed_orders,
    availableVouchers: row.available_vouchers,
    defaultPayment: (row.default_payment || 'QRIS') as PaymentMethod,
    notificationsEnabled: Boolean(row.order_updates_enabled),
    favorites: Array.isArray(row.favorites) ? row.favorites : [],
    createdAt: toIso(row.created_at),
  };
}

export async function createSession(userId: string): Promise<string> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).createSession(userId);
  const token = crypto.randomBytes(24).toString('hex');
  await getPool().query(
    'INSERT INTO public.sessions (token, profile_id, created_at) VALUES ($1, $2, now())',
    [token, userId]
  );
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).deleteSession(token);
  await getPool().query('DELETE FROM public.sessions WHERE token = $1', [token]);
}

export async function getUserBySessionToken(
  token?: string | null
): Promise<UserProfile | null> {
  if (!token) return null;
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getUserBySessionToken(token);
  const res = await getPool().query<RawProfileRow>(
    `SELECT p.*
     FROM public.sessions s
     JOIN public.profiles p ON p.id = s.profile_id
     WHERE s.token = $1
     LIMIT 1`,
    [token]
  );
  return res.rows[0] ? mapProfileRow(res.rows[0]) : null;
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<{ user: UserProfile; token: string } | null> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).authenticateUser(email, password);
  const normalized = email.trim().toLowerCase();
  const res = await getPool().query<RawProfileRow>(
    'SELECT * FROM public.profiles WHERE lower(email) = $1 LIMIT 1',
    [normalized]
  );
  const row = res.rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    return null;
  }

  const token = await createSession(row.id);
  return { user: mapProfileRow(row), token };
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<{ user: UserProfile; token: string } | { error: string }> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).registerUser(fullName, email, password);
  const pool = getPool();
  const normalized = email.trim().toLowerCase();
  const existing = await pool.query<{ id: string }>(
    'SELECT id FROM public.profiles WHERE lower(email) = $1 LIMIT 1',
    [normalized]
  );

  if (existing.rows.length > 0) {
    return { error: 'An account with this email already exists. Try logging in instead.' };
  }

  const id = crypto.randomUUID();
  const inserted = await pool.query<RawProfileRow>(
    `INSERT INTO public.profiles (
      id, full_name, email, password_hash, completed_orders, available_vouchers,
      default_payment, order_updates_enabled, favorites, role, created_at
    ) VALUES ($1, $2, $3, $4, 0, 0, 'QRIS', true, '{}', 'user', now())
    RETURNING *`,
    [id, fullName.trim(), normalized, hashPassword(password)]
  );

  const row = inserted.rows[0];
  const token = await createSession(row.id);
  return { user: mapProfileRow(row), token };
}

export async function updateUserPreferences(
  userId: string,
  patch: Partial<{
    defaultPayment: PaymentMethod;
    notificationsEnabled: boolean;
    favorites: string[];
    fullName: string;
  }>
): Promise<UserProfile | null> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).updateUserPreferences(userId, patch);
  const pool = getPool();
  const currentRes = await pool.query<RawProfileRow>(
    'SELECT * FROM public.profiles WHERE id = $1 LIMIT 1',
    [userId]
  );
  const current = currentRes.rows[0];
  if (!current) return null;

  const nextName = patch.fullName?.trim() || current.full_name;
  const nextPayment = patch.defaultPayment || current.default_payment;
  const nextNotif =
    typeof patch.notificationsEnabled === 'boolean'
      ? patch.notificationsEnabled
      : current.order_updates_enabled;
  const nextFavorites =
    patch.favorites !== undefined ? patch.favorites : (current.favorites ?? []);

  const updated = await pool.query<RawProfileRow>(
    `UPDATE public.profiles
     SET full_name = $1,
         default_payment = $2,
         order_updates_enabled = $3,
         favorites = $4
     WHERE id = $5
     RETURNING *`,
    [nextName, nextPayment, nextNotif, nextFavorites, userId]
  );

  return updated.rows[0] ? mapProfileRow(updated.rows[0]) : null;
}

interface RawStallRow {
  id: string;
  slug: string | null;
  name: string;
  code: string;
  starting_price: number;
  is_open: boolean;
  pickup_mode: string;
  description: string | null;
  hours: string | null;
  location: string | null;
  prep_time: string | null;
  accent_bg: string | null;
}

interface RawMenuItemRow {
  id: string;
  slug: string | null;
  stall_id: string;
  name: string;
  category: string;
  price: number;
  description: string | null;
  is_available: boolean;
  short_tag: string | null;
  popular: boolean;
  prep_minutes: number;
  accent_color: string | null;
  emoji: string | null;
  image_url: string | null;
}

interface RawReviewRow {
  id: string;
  stall_id: string;
  author_name: string;
  rating: number;
  comment: string;
  created_at: Date | string;
}

function mapStallRows(
  stallRows: RawStallRow[],
  itemRows: RawMenuItemRow[],
  reviewRows: RawReviewRow[]
): Stall[] {
  const stallSlugByUuid = new Map<string, string>();
  for (const s of stallRows) {
    stallSlugByUuid.set(s.id, s.slug ?? s.id);
  }

  const itemsByStall = new Map<string, MenuItem[]>();
  for (const item of itemRows) {
    const publicStallId = stallSlugByUuid.get(item.stall_id) ?? item.stall_id;
    const list = itemsByStall.get(item.stall_id) ?? [];
    list.push({
      id: item.slug ?? item.id,
      stallId: publicStallId,
      name: item.name,
      price: item.price,
      category: item.category as Exclude<FoodCategory, 'All'>,
      description: item.description ?? '',
      shortTag: item.short_tag ?? undefined,
      popular: Boolean(item.popular),
      prepMinutes: item.prep_minutes ?? 8,
      accentColor: item.accent_color ?? '#F59E0B',
      emoji: item.emoji ?? '🍽️',
      imageUrl: item.image_url ?? null,
    });
    itemsByStall.set(item.stall_id, list);
  }

  const reviewsByStall = new Map<string, StallReview[]>();
  for (const r of reviewRows) {
    const publicStallId = stallSlugByUuid.get(r.stall_id) ?? r.stall_id;
    const list = reviewsByStall.get(r.stall_id) ?? [];
    list.push({
      id: r.id,
      stallId: publicStallId,
      authorName: r.author_name,
      rating: r.rating,
      comment: r.comment,
      createdAt: toIso(r.created_at),
    });
    reviewsByStall.set(r.stall_id, list);
  }

  return stallRows.map((s) => ({
    id: s.slug ?? s.id,
    name: s.name,
    codePrefix: s.code,
    isOpen: Boolean(s.is_open),
    pickupLabel: s.pickup_mode,
    startingFrom: s.starting_price,
    tagline: s.description ?? '',
    hours: s.hours ?? 'Mon – Sat · 08:00 – 17:00 WIB',
    location: s.location ?? 'Campus Canteen',
    prepTime: s.prep_time ?? '8–12 mins',
    accentBg: s.accent_bg ?? 'from-amber-100 to-orange-50',
    items: itemsByStall.get(s.id) ?? [],
    reviews: reviewsByStall.get(s.id) ?? [],
  }));
}

export async function getStallsWithReviews(): Promise<Stall[]> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getStallsWithReviews();
  const pool = getPool();
  const [stallsRes, itemsRes, reviewsRes] = await Promise.all([
    pool.query<RawStallRow>('SELECT * FROM public.stalls ORDER BY name ASC'),
    pool.query<RawMenuItemRow>(
      'SELECT * FROM public.menu_items WHERE is_available = true ORDER BY popular DESC, name ASC'
    ),
    pool.query<RawReviewRow>('SELECT * FROM public.reviews ORDER BY created_at DESC'),
  ]);

  return mapStallRows(stallsRes.rows, itemsRes.rows, reviewsRes.rows);
}

export async function getStallById(stallIdOrSlug: string): Promise<Stall | null> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getStallById(stallIdOrSlug);
  const pool = getPool();
  const stallRes = await pool.query<RawStallRow>(
    'SELECT * FROM public.stalls WHERE slug = $1 OR id::text = $1 LIMIT 1',
    [stallIdOrSlug]
  );
  const stallRow = stallRes.rows[0];
  if (!stallRow) return null;

  const [itemsRes, reviewsRes] = await Promise.all([
    pool.query<RawMenuItemRow>(
      'SELECT * FROM public.menu_items WHERE stall_id = $1 AND is_available = true ORDER BY popular DESC, name ASC',
      [stallRow.id]
    ),
    pool.query<RawReviewRow>(
      'SELECT * FROM public.reviews WHERE stall_id = $1 ORDER BY created_at DESC',
      [stallRow.id]
    ),
  ]);

  return mapStallRows([stallRow], itemsRes.rows, reviewsRes.rows)[0] ?? null;
}

interface RawOrderRow {
  id: string;
  order_code: string | null;
  profile_id: string | null;
  stall_id: string;
  stall_slug: string | null;
  stall_name: string;
  pickup_location: string;
  status: string;
  payment_method: string;
  subtotal: number;
  service_fee: number;
  total_amount: number;
  created_at: Date | string;
  updated_at: Date | string;
}

interface RawOrderItemRow {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_slug: string | null;
  item_name: string;
  unit_price: number;
  quantity: number;
  notes: string | null;
}

function mapOrderRow(row: RawOrderRow, items: RawOrderItemRow[]): Order {
  return {
    id: row.order_code ?? row.id,
    userId: row.profile_id ?? '',
    stallId: row.stall_slug ?? row.stall_id,
    stallName: row.stall_name,
    pickupLocation: row.pickup_location,
    status: row.status as OrderStatus,
    paymentMethod: row.payment_method as PaymentMethod,
    subtotal: row.subtotal,
    serviceFee: row.service_fee,
    total: row.total_amount,
    items: items.map((item) => ({
      id: item.id,
      menuItemId: item.item_slug ?? item.menu_item_id ?? '',
      name: item.item_name,
      price: item.unit_price,
      quantity: item.quantity,
      notes: item.notes ?? '',
    })),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getUserOrders(userId);
  const pool = getPool();
  const ordersRes = await pool.query<RawOrderRow>(
    'SELECT * FROM public.orders WHERE profile_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  if (ordersRes.rows.length === 0) return [];

  const orderIds = ordersRes.rows.map((o) => o.id);
  const itemsRes = await pool.query<RawOrderItemRow>(
    'SELECT * FROM public.order_items WHERE order_id = ANY($1::uuid[])',
    [orderIds]
  );

  const itemsByOrder = new Map<string, RawOrderItemRow[]>();
  for (const item of itemsRes.rows) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(item);
    itemsByOrder.set(item.order_id, list);
  }

  return ordersRes.rows.map((row) => mapOrderRow(row, itemsByOrder.get(row.id) ?? []));
}

export async function getOrderById(userId: string, orderId: string): Promise<Order | null> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getOrderById(userId, orderId);
  const pool = getPool();
  const orderRes = await pool.query<RawOrderRow>(
    `SELECT * FROM public.orders
     WHERE profile_id = $1 AND (order_code = $2 OR id::text = $2)
     LIMIT 1`,
    [userId, orderId]
  );
  const row = orderRes.rows[0];
  if (!row) return null;

  const itemsRes = await pool.query<RawOrderItemRow>(
    'SELECT * FROM public.order_items WHERE order_id = $1',
    [row.id]
  );
  return mapOrderRow(row, itemsRes.rows);
}

export async function createOrder(params: {
  userId: string;
  stallId: string;
  stallName: string;
  pickupLocation: string;
  paymentMethod: PaymentMethod;
  subtotal: number;
  serviceFee: number;
  total: number;
  items: OrderItem[];
}): Promise<Order> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).createOrder(params);
  return withTransaction(async (client) => {
    const stallRes = await client.query<{ id: string; slug: string | null }>(
      'SELECT id, slug FROM public.stalls WHERE slug = $1 OR id::text = $1 LIMIT 1',
      [params.stallId]
    );
    const stallRow = stallRes.rows[0];
    if (!stallRow) {
      throw new Error('Stall not found.');
    }

    const menuLookupRes = await client.query<{
      id: string;
      slug: string | null;
      name: string;
      price: number;
    }>(
      `SELECT id, slug, name, price
       FROM public.menu_items
       WHERE stall_id = $1 AND is_available = true`,
      [stallRow.id]
    );
    const menuByKey = new Map<string, (typeof menuLookupRes.rows)[number]>();
    for (const menuItem of menuLookupRes.rows) {
      menuByKey.set(menuItem.id, menuItem);
      if (menuItem.slug) menuByKey.set(menuItem.slug, menuItem);
    }
    const trustedItems = params.items.map((item) => {
      const menuItem = menuByKey.get(item.menuItemId);
      if (!menuItem) throw new Error('A menu item is no longer available.');
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        throw new Error('An order item has an invalid quantity.');
      }
      return {
        ...item,
        menuItemId: menuItem.slug ?? menuItem.id,
        name: menuItem.name,
        price: Number(menuItem.price),
      };
    });
    const subtotal = trustedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const serviceFee = params.serviceFee;
    const total = subtotal + serviceFee;

    let orderRow: RawOrderRow | undefined;
    for (let attempt = 0; attempt < 5; attempt++) {
      const randomCode = Math.floor(1000 + Math.random() * 9000);
      const orderCode = `PB-2026-${randomCode}`;
      const existing = await client.query<{ id: string }>(
        'SELECT id FROM public.orders WHERE order_code = $1 LIMIT 1',
        [orderCode]
      );
      if (existing.rows.length > 0 && attempt < 4) continue;

      const finalCode =
        existing.rows.length > 0
          ? `PB-2026-${crypto.randomInt(10000, 99999)}`
          : orderCode;

      const inserted = await client.query<RawOrderRow>(
        `INSERT INTO public.orders (
          profile_id, stall_id, order_code, stall_slug, stall_name, pickup_location,
          status, payment_method, subtotal, service_fee, total_amount, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'Preparing', $7, $8, $9, $10, now(), now())
        RETURNING *`,
        [
          params.userId,
          stallRow.id,
          finalCode,
          stallRow.slug ?? params.stallId,
          params.stallName,
          params.pickupLocation,
          params.paymentMethod,
          subtotal,
          serviceFee,
          total,
        ]
      );
      orderRow = inserted.rows[0];
      break;
    }

    if (!orderRow) {
      throw new Error('Unable to generate order code.');
    }

    const insertedItems: RawOrderItemRow[] = [];
    for (const item of trustedItems) {
      const menuUuid = menuByKey.get(item.menuItemId)?.id ?? null;
      const itemRes = await client.query<RawOrderItemRow>(
        `INSERT INTO public.order_items (
          order_id, menu_item_id, item_slug, item_name, unit_price, quantity, notes
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          orderRow.id,
          menuUuid,
          item.menuItemId,
          item.name,
          item.price,
          item.quantity,
          item.notes ?? '',
        ]
      );
      insertedItems.push(itemRes.rows[0]);
    }

    return mapOrderRow(orderRow, insertedItems);
  });
}

export async function updateSellerOrderStatus(
  stallId: string,
  orderId: string,
  nextStatus: OrderStatus
): Promise<SellerOrderUpdateResult> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).updateSellerOrderStatus(stallId, orderId, nextStatus);
  }
  return withTransaction(async (client) => {
    const orderRes = await client.query<RawOrderRow>(
      `SELECT * FROM public.orders
       WHERE stall_id = $1 AND (order_code = $2 OR id::text = $2)
       FOR UPDATE`,
      [stallId, orderId]
    );
    const row = orderRes.rows[0];
    if (!row) return { success: false, reason: 'not-found' };

    const expectedStatus =
      row.status === 'Preparing' ? 'Ready' : row.status === 'Ready' ? 'Completed' : null;
    if (expectedStatus !== nextStatus) {
      return { success: false, reason: 'invalid-transition' };
    }

    await client.query(
      `UPDATE public.orders
       SET status = $1, updated_at = now()
       WHERE id = $2`,
      [nextStatus, row.id]
    );

    let unlockedVoucher: Voucher | null = null;
    if (nextStatus === 'Completed' && row.profile_id) {
      const userRes = await client.query<RawProfileRow>(
        'SELECT * FROM public.profiles WHERE id = $1 FOR UPDATE',
        [row.profile_id]
      );
      const userRow = userRes.rows[0];
      if (!userRow) {
        return { success: true, status: nextStatus, unlockedVoucher: null };
      }
      const nextCompleted = userRow.completed_orders + 1;
      let nextAvailable = userRow.available_vouchers;

      if (nextCompleted % 10 === 0) {
        nextAvailable += 1;
        const voucherRes = await client.query<{
          id: string;
          profile_id: string;
          reward_name: string;
          milestone_orders: number;
          status: string;
          unlocked_at: Date | string;
        }>(
          `INSERT INTO public.vouchers (
            profile_id, reward_name, milestone_orders, status, unlocked_at
          ) VALUES ($1, 'Free Iced Tea', $2, 'available', now())
          RETURNING *`,
          [row.profile_id, nextCompleted]
        );
        const v = voucherRes.rows[0];
        unlockedVoucher = {
          id: v.id,
          userId: v.profile_id,
          title: v.reward_name,
          milestone: v.milestone_orders,
          status: v.status as 'available' | 'redeemed',
          unlockedAt: toIso(v.unlocked_at),
        };
      }

      await client.query(
        `UPDATE public.profiles
         SET completed_orders = $1, available_vouchers = $2
         WHERE id = $3`,
        [nextCompleted, nextAvailable, row.profile_id]
      );
    }

    return {
      success: true,
      status: nextStatus,
      unlockedVoucher,
    };
  });
}

interface RawVoucherRow {
  id: string;
  profile_id: string;
  reward_name: string;
  milestone_orders: number;
  status: string;
  unlocked_at: Date | string;
}

interface RawRedemptionRow {
  id: string;
  profile_id: string;
  voucher_id: string;
  reward_name: string;
  stall_id: string;
  stall_slug: string | null;
  stall_name: string;
  reference_code: string;
  completed_orders_at_redemption: number;
  redeemed_at: Date | string;
}

function mapVoucherRow(v: RawVoucherRow): Voucher {
  return {
    id: v.id,
    userId: v.profile_id,
    title: v.reward_name,
    milestone: v.milestone_orders,
    status: v.status as 'available' | 'redeemed',
    unlockedAt: toIso(v.unlocked_at),
  };
}

function mapRedemptionRow(r: RawRedemptionRow): RedemptionRecord {
  return {
    id: r.id,
    userId: r.profile_id,
    voucherId: r.voucher_id,
    rewardName: r.reward_name,
    stallId: r.stall_slug ?? r.stall_id,
    stallName: r.stall_name,
    referenceCode: r.reference_code,
    completedOrdersAtRedemption: r.completed_orders_at_redemption,
    redeemedAt: toIso(r.redeemed_at),
  };
}

export async function getLoyaltyState(userId: string): Promise<{
  completedOrders: number;
  availableVouchers: number;
  vouchers: Voucher[];
  redemptions: RedemptionRecord[];
}> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getLoyaltyState(userId);
  const pool = getPool();
  const [userRes, voucherRes, redemptionRes] = await Promise.all([
    pool.query<RawProfileRow>('SELECT * FROM public.profiles WHERE id = $1 LIMIT 1', [userId]),
    pool.query<RawVoucherRow>(
      'SELECT * FROM public.vouchers WHERE profile_id = $1 ORDER BY unlocked_at DESC',
      [userId]
    ),
    pool.query<RawRedemptionRow>(
      'SELECT * FROM public.redemptions WHERE profile_id = $1 ORDER BY redeemed_at DESC',
      [userId]
    ),
  ]);

  const userRow = userRes.rows[0];
  return {
    completedOrders: userRow?.completed_orders ?? 0,
    availableVouchers: userRow?.available_vouchers ?? 0,
    vouchers: voucherRes.rows.map(mapVoucherRow),
    redemptions: redemptionRes.rows.map(mapRedemptionRow),
  };
}

export async function redeemVoucherAtStall(params: {
  userId: string;
  stallId: string;
  referenceCode?: string;
}): Promise<
  | {
      user: UserProfile;
      record: RedemptionRecord;
      vouchers: Voucher[];
      redemptions: RedemptionRecord[];
    }
  | { error: string }
> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).redeemVoucherAtStall(params);
  return withTransaction(async (client) => {
    const userRes = await client.query<RawProfileRow>(
      'SELECT * FROM public.profiles WHERE id = $1 FOR UPDATE',
      [params.userId]
    );
    const userRow = userRes.rows[0];
    if (!userRow) return { error: 'User session not found.' };
    if (userRow.available_vouchers <= 0) {
      return { error: 'No available Free Iced Tea vouchers to redeem.' };
    }

    const stallRes = await client.query<{
      id: string;
      slug: string | null;
      name: string;
      code: string;
    }>(
      'SELECT id, slug, name, code FROM public.stalls WHERE slug = $1 OR id::text = $1 LIMIT 1',
      [params.stallId]
    );
    const stall = stallRes.rows[0];
    if (!stall) return { error: 'Participating stall not found.' };

    const voucherRes = await client.query<RawVoucherRow>(
      `SELECT * FROM public.vouchers
       WHERE profile_id = $1 AND status = 'available'
       ORDER BY unlocked_at ASC
       LIMIT 1
       FOR UPDATE`,
      [params.userId]
    );
    let voucherRow = voucherRes.rows[0];

    if (!voucherRow) {
      const createdVoucherRes = await client.query<RawVoucherRow>(
        `INSERT INTO public.vouchers (
          profile_id, reward_name, milestone_orders, status, unlocked_at
        ) VALUES ($1, 'Free Iced Tea', 10, 'available', now())
        RETURNING *`,
        [params.userId]
      );
      voucherRow = createdVoucherRes.rows[0];
    }

    const countRes = await client.query<{ cnt: number }>(
      'SELECT count(*)::int AS cnt FROM public.redemptions WHERE profile_id = $1 AND stall_id = $2',
      [params.userId, stall.id]
    );
    const seq = String((countRes.rows[0]?.cnt ?? 0) + 1).padStart(4, '0');
    const referenceCode =
      params.referenceCode || `BS${voucherRow.milestone_orders}-${stall.code}-${seq}`;

    await client.query(
      `UPDATE public.vouchers
       SET status = 'redeemed',
           redeemed_stall_id = $1,
           redeemed_stall_name = $2,
           redemption_code = $3,
           completed_orders_at_redemption = $4,
           redeemed_at = now()
       WHERE id = $5`,
      [stall.id, stall.name, referenceCode, userRow.completed_orders, voucherRow.id]
    );

    const updatedUserRes = await client.query<RawProfileRow>(
      `UPDATE public.profiles
       SET available_vouchers = available_vouchers - 1
       WHERE id = $1
       RETURNING *`,
      [params.userId]
    );

    const insertedRedempRes = await client.query<RawRedemptionRow>(
      `INSERT INTO public.redemptions (
        profile_id, voucher_id, reward_name, stall_id, stall_slug, stall_name,
        reference_code, completed_orders_at_redemption, redeemed_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
      RETURNING *`,
      [
        params.userId,
        voucherRow.id,
        voucherRow.reward_name || 'Free Iced Tea',
        stall.id,
        stall.slug ?? params.stallId,
        stall.name,
        referenceCode,
        userRow.completed_orders,
      ]
    );

    const [allVouchersRes, allRedemptionsRes] = await Promise.all([
      client.query<RawVoucherRow>(
        'SELECT * FROM public.vouchers WHERE profile_id = $1 ORDER BY unlocked_at DESC',
        [params.userId]
      ),
      client.query<RawRedemptionRow>(
        'SELECT * FROM public.redemptions WHERE profile_id = $1 ORDER BY redeemed_at DESC',
        [params.userId]
      ),
    ]);

    return {
      user: mapProfileRow(updatedUserRes.rows[0]),
      record: mapRedemptionRow(insertedRedempRes.rows[0]),
      vouchers: allVouchersRes.rows.map(mapVoucherRow),
      redemptions: allRedemptionsRes.rows.map(mapRedemptionRow),
    };
  });
}


export async function getAdminOverview() {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getAdminOverview();
  const pool = getPool();
  const [users, stalls, orders, revenue, recentOrders] = await Promise.all([
    pool.query<{ count: string }>(`SELECT count(*)::text AS count FROM public.profiles`),
    pool.query<{ count: string }>(`SELECT count(*)::text AS count FROM public.stalls`),
    pool.query<{ count: string }>(`SELECT count(*)::text AS count FROM public.orders`),
    pool.query<{ total: string | null }>(`SELECT COALESCE(sum(total_amount), 0)::text AS total FROM public.orders`),
    pool.query<{ id: string; order_code: string | null; stall_name: string; status: string; total_amount: number | string; created_at: Date | string; customer_name: string | null }>(`SELECT o.id, o.order_code, o.stall_name, o.status, o.total_amount, o.created_at, p.full_name AS customer_name FROM public.orders o LEFT JOIN public.profiles p ON p.id = o.profile_id ORDER BY o.created_at DESC LIMIT 8`),
  ]);
  return {
    users: Number(users.rows[0]?.count ?? 0),
    stalls: Number(stalls.rows[0]?.count ?? 0),
    orders: Number(orders.rows[0]?.count ?? 0),
    revenue: Number(revenue.rows[0]?.total ?? 0),
    recentOrders: recentOrders.rows,
  };
}

function mapSellerMenuItem(item: RawMenuItemRow, publicStallId: string): SellerMenuItem {
  return {
    id: item.slug ?? item.id,
    stallId: publicStallId,
    name: item.name,
    price: Number(item.price),
    category: item.category as Exclude<FoodCategory, 'All'>,
    description: item.description ?? '',
    shortTag: item.short_tag ?? undefined,
    popular: Boolean(item.popular),
    prepMinutes: Number(item.prep_minutes ?? 8),
    accentColor: item.accent_color ?? '#F59E0B',
    emoji: item.emoji ?? '🍽️',
    isAvailable: Boolean(item.is_available),
    imageUrl: item.image_url ?? null,
  };
}

export async function getSellerOverview(stallId: string): Promise<SellerDashboardData> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getSellerOverview(stallId);
  const pool = getPool();
  const [stallRes, ordersRes, revenueRes, menuRes, recentOrdersRes] = await Promise.all([
    pool.query<RawStallRow>('SELECT * FROM public.stalls WHERE id = $1 LIMIT 1', [stallId]),
    pool.query<{ count: string }>(
      'SELECT count(*)::text AS count FROM public.orders WHERE stall_id = $1',
      [stallId]
    ),
    pool.query<{ total: string | null }>(
      'SELECT COALESCE(sum(total_amount), 0)::text AS total FROM public.orders WHERE stall_id = $1',
      [stallId]
    ),
    pool.query<RawMenuItemRow>(
      'SELECT * FROM public.menu_items WHERE stall_id = $1 ORDER BY name ASC',
      [stallId]
    ),
    pool.query<RawOrderRow & { customer_name: string | null }>(
      `SELECT o.*, p.full_name AS customer_name
       FROM public.orders o
       LEFT JOIN public.profiles p ON p.id = o.profile_id
       WHERE o.stall_id = $1
       ORDER BY o.created_at DESC
       LIMIT 50`,
      [stallId]
    ),
  ]);
  const orderIds = recentOrdersRes.rows.map((order) => order.id);
  const orderItemsRes = orderIds.length
    ? await pool.query<RawOrderItemRow>(
        'SELECT * FROM public.order_items WHERE order_id = ANY($1::uuid[]) ORDER BY id',
        [orderIds]
      )
    : { rows: [] as RawOrderItemRow[] };
  const itemsByOrder = new Map<string, RawOrderItemRow[]>();
  for (const item of orderItemsRes.rows) {
    const items = itemsByOrder.get(item.order_id) ?? [];
    items.push(item);
    itemsByOrder.set(item.order_id, items);
  }
  const stall = stallRes.rows[0];
  const menu = menuRes.rows.map((item) => mapSellerMenuItem(item, stall?.slug ?? stallId));
  const recentOrders = recentOrdersRes.rows.map((row) => ({
    id: row.id,
    orderCode: row.order_code,
    customerName: row.customer_name ?? 'Customer',
    status: row.status as OrderStatus,
    paymentMethod: row.payment_method as PaymentMethod,
    totalAmount: Number(row.total_amount),
    createdAt: toIso(row.created_at),
    items: (itemsByOrder.get(row.id) ?? []).map((item) => ({
      id: item.id,
      name: item.item_name,
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      notes: item.notes ?? '',
    })),
  }));
  return {
    stall: stall
      ? {
          id: stall.slug ?? stall.id,
          name: stall.name,
          isOpen: Boolean(stall.is_open),
          location: stall.location ?? 'Campus Canteen',
        }
      : null,
    orders: Number(ordersRes.rows[0]?.count ?? 0),
    revenue: Number(revenueRes.rows[0]?.total ?? 0),
    menuItems: menu.length,
    menu,
    recentOrders,
  };
}

export async function createSellerMenuItem(
  stallId: string,
  input: SellerMenuItemInput
): Promise<SellerMenuItem> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).createSellerMenuItem(stallId, input);
  }
  const id = crypto.randomUUID();
  const nameSlug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'menu-item';
  const slug = `${nameSlug}-${id.slice(0, 8)}`;
  const result = await getPool().query<RawMenuItemRow>(
    `INSERT INTO public.menu_items (
       id, slug, stall_id, name, category, price, description, is_available,
       short_tag, popular, prep_minutes, accent_color, emoji, image_url
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NULL, false, $9, '#F59E0B', $10, $11)
     RETURNING *`,
    [
      id,
      slug,
      stallId,
      input.name,
      input.category,
      input.price,
      input.description,
      input.isAvailable,
      input.prepMinutes,
      input.emoji,
      input.imageUrl ?? null,
    ]
  );
  const stall = await getPool().query<{ slug: string | null }>(
    'SELECT slug FROM public.stalls WHERE id = $1 LIMIT 1',
    [stallId]
  );
  return mapSellerMenuItem(result.rows[0], stall.rows[0]?.slug ?? stallId);
}

export async function getSellerMenuItem(
  stallId: string,
  itemId: string
): Promise<SellerMenuItem | null> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).getSellerMenuItem(stallId, itemId);
  }
  const result = await getPool().query<RawMenuItemRow>(
    'SELECT * FROM public.menu_items WHERE stall_id = $1 AND (id::text = $2 OR slug = $2) LIMIT 1',
    [stallId, itemId]
  );
  const item = result.rows[0];
  if (!item) return null;
  const stall = await getPool().query<{ slug: string | null }>(
    'SELECT slug FROM public.stalls WHERE id = $1 LIMIT 1',
    [stallId]
  );
  return mapSellerMenuItem(item, stall.rows[0]?.slug ?? stallId);
}

export async function updateSellerMenuItem(
  stallId: string,
  itemId: string,
  input: SellerMenuItemInput
): Promise<SellerMenuItem | null> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).updateSellerMenuItem(stallId, itemId, input);
  }
  const result = await getPool().query<RawMenuItemRow>(
    `UPDATE public.menu_items
     SET name = $1, category = $2, price = $3, description = $4,
        prep_minutes = $5, emoji = $6, is_available = $7,
        image_url = COALESCE($8, image_url)
    WHERE stall_id = $9 AND (id::text = $10 OR slug = $10)
     RETURNING *`,
    [
      input.name,
      input.category,
      input.price,
      input.description,
      input.prepMinutes,
      input.emoji,
      input.isAvailable,
      input.imageUrl ?? null,
      stallId,
      itemId,
    ]
  );
  const item = result.rows[0];
  if (!item) return null;
  const stall = await getPool().query<{ slug: string | null }>(
    'SELECT slug FROM public.stalls WHERE id = $1 LIMIT 1',
    [stallId]
  );
  return mapSellerMenuItem(item, stall.rows[0]?.slug ?? stallId);
}

export async function deleteSellerMenuItem(stallId: string, itemId: string): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).deleteSellerMenuItem(stallId, itemId);
  }
  return withTransaction(async (client) => {
    const item = await client.query<{ id: string }>(
      `SELECT id FROM public.menu_items
       WHERE stall_id = $1 AND (id::text = $2 OR slug = $2)
       FOR UPDATE`,
      [stallId, itemId]
    );
    if (!item.rows[0]) return false;
    await client.query(
      'UPDATE public.order_items SET menu_item_id = NULL WHERE menu_item_id = $1',
      [item.rows[0].id]
    );
    await client.query(
      'DELETE FROM public.menu_items WHERE id = $1 AND stall_id = $2',
      [item.rows[0].id, stallId]
    );
    return true;
  });
}

export async function updateSellerStallStatus(
  stallId: string,
  isOpen: boolean
): Promise<boolean> {
  if (!hasDatabaseUrl()) {
    return (await getSqliteDb()).updateSellerStallStatus(stallId, isOpen);
  }
  const result = await getPool().query(
    'UPDATE public.stalls SET is_open = $1 WHERE id = $2 RETURNING id',
    [isOpen, stallId]
  );
  return result.rows.length === 1;
}

export async function getAdminUsers() {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getAdminUsers();
  const result = await getPool().query<{ id: string; full_name: string; email: string; role: UserRole; seller_stall_id: string | null; stall_name: string | null; created_at: Date | string }>(
    `SELECT p.id, p.full_name, p.email, p.role, p.seller_stall_id, s.name AS stall_name, p.created_at
     FROM public.profiles p LEFT JOIN public.stalls s ON s.id = p.seller_stall_id
     ORDER BY p.created_at DESC LIMIT 200`
  );
  return result.rows;
}

export async function getAdminStalls() {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).getAdminStalls();
  const result = await getPool().query<{ id: string; name: string; code: string; is_open: boolean; location: string | null; menu_count: number; order_count: number }>(
    `SELECT s.id, s.name, s.code, s.is_open, s.location,
       (SELECT count(*)::int FROM public.menu_items m WHERE m.stall_id = s.id) AS menu_count,
       (SELECT count(*)::int FROM public.orders o WHERE o.stall_id = s.id) AS order_count
     FROM public.stalls s ORDER BY s.name ASC`
  );
  return result.rows;
}

export async function updateAccountRole(
  userId: string,
  role: UserRole,
  sellerStallId: string | null
): Promise<boolean> {
  if (!hasDatabaseUrl()) return (await getSqliteDb()).updateAccountRole(userId, role, sellerStallId);
  const pool = getPool();
  if (role === 'seller') {
    if (!sellerStallId) return false;
    const stall = await pool.query('SELECT id FROM public.stalls WHERE id = $1 LIMIT 1', [sellerStallId]);
    if (!stall.rows[0]) return false;
  }
  const result = await pool.query(
    `UPDATE public.profiles SET role = $1, seller_stall_id = $2 WHERE id = $3 RETURNING id`,
    [role, role === 'seller' ? sellerStallId : null, userId]
  );
  return Boolean(result.rows[0]);
}
