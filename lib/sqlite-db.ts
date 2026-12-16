import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  DEMO_ACCOUNT,
  SEED_DEMO_USER,
  SEED_PAST_ORDERS,
  SEED_STALLS,
  SEED_VOUCHERS,
} from '@/data/seed';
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
  SellerMenuItemInput,
  SellerOrderUpdateResult,
  SellerMenuItem,
  SellerOrder,
  Stall,
  StallReview,
  UserProfile,
  UserRole,
  Voucher,
} from '@/types';

declare global {
  var __presbiteSqliteDb: DatabaseSync | undefined;
}

type SqlRow = Record<string, unknown>;

function toIso(value: unknown): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : String(value);
}

function parseFavorites(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapProfileRow(row: SqlRow): UserProfile {
  return {
    id: String(row.id),
    role: (row.role ? String(row.role) : 'user') as UserRole,
    sellerStallId: row.seller_stall_id ? String(row.seller_stall_id) : null,
    fullName: String(row.full_name),
    email: String(row.email),
    completedOrders: Number(row.completed_orders ?? 0),
    availableVouchers: Number(row.available_vouchers ?? 0),
    defaultPayment: String(row.default_payment || 'QRIS') as PaymentMethod,
    notificationsEnabled: Boolean(row.order_updates_enabled),
    favorites: parseFavorites(row.favorites),
    createdAt: toIso(row.created_at),
  };
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS stalls (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE,
      name TEXT NOT NULL,
      code TEXT NOT NULL UNIQUE,
      starting_price INTEGER NOT NULL,
      is_open INTEGER NOT NULL DEFAULT 1,
      pickup_mode TEXT NOT NULL DEFAULT 'Pickup at stall',
      description TEXT,
      hours TEXT,
      location TEXT,
      prep_time TEXT,
      accent_bg TEXT
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      completed_orders INTEGER NOT NULL DEFAULT 0,
      available_vouchers INTEGER NOT NULL DEFAULT 0,
      default_payment TEXT NOT NULL DEFAULT 'QRIS',
      order_updates_enabled INTEGER NOT NULL DEFAULT 1,
      favorites TEXT NOT NULL DEFAULT '[]',
      role TEXT NOT NULL DEFAULT 'user',
      seller_stall_id TEXT REFERENCES stalls(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_profiles_email_lower ON profiles(lower(email));

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE,
      stall_id TEXT NOT NULL REFERENCES stalls(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT,
      is_available INTEGER NOT NULL DEFAULT 1,
      short_tag TEXT,
      popular INTEGER NOT NULL DEFAULT 0,
      prep_minutes INTEGER NOT NULL DEFAULT 8,
      accent_color TEXT,
      emoji TEXT,
      image_url TEXT
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      stall_id TEXT NOT NULL REFERENCES stalls(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_code TEXT UNIQUE,
      profile_id TEXT REFERENCES profiles(id) ON DELETE SET NULL,
      stall_id TEXT NOT NULL REFERENCES stalls(id),
      stall_slug TEXT,
      stall_name TEXT NOT NULL DEFAULT '',
      pickup_location TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Preparing',
      payment_method TEXT NOT NULL,
      subtotal INTEGER NOT NULL DEFAULT 0,
      service_fee INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id TEXT REFERENCES menu_items(id),
      item_slug TEXT,
      item_name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS vouchers (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      reward_name TEXT NOT NULL DEFAULT 'Free Iced Tea',
      milestone_orders INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'available',
      redeemed_stall_id TEXT REFERENCES stalls(id),
      redeemed_stall_name TEXT,
      redemption_code TEXT,
      completed_orders_at_redemption INTEGER,
      redeemed_at TEXT,
      unlocked_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS redemptions (
      id TEXT PRIMARY KEY,
      profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
      voucher_id TEXT NOT NULL REFERENCES vouchers(id) ON DELETE CASCADE,
      reward_name TEXT NOT NULL,
      stall_id TEXT NOT NULL REFERENCES stalls(id),
      stall_slug TEXT,
      stall_name TEXT NOT NULL,
      reference_code TEXT NOT NULL UNIQUE,
      completed_orders_at_redemption INTEGER NOT NULL,
      redeemed_at TEXT NOT NULL
    );
  `);
  const menuColumns = db.prepare('PRAGMA table_info(menu_items)').all() as SqlRow[];
  if (!menuColumns.some((column) => String(column.name) === 'image_url')) {
    db.exec('ALTER TABLE menu_items ADD COLUMN image_url TEXT');
  }
}

function seedIfEmpty(db: DatabaseSync): void {
  const stallCountRow = db.prepare('SELECT count(*) AS cnt FROM stalls').get();
  if (Number(stallCountRow?.cnt ?? 0) === 0) {
    const insertStall = db.prepare(`
      INSERT INTO stalls (
        id, slug, name, code, starting_price, is_open, pickup_mode,
        description, hours, location, prep_time, accent_bg
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertItem = db.prepare(`
      INSERT INTO menu_items (
        id, slug, stall_id, name, category, price, description,
        is_available, short_tag, popular, prep_minutes, accent_color, emoji
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?)
    `);

    for (const stall of SEED_STALLS) {
      insertStall.run(
        stall.id,
        stall.id,
        stall.name,
        stall.codePrefix,
        stall.startingFrom,
        stall.isOpen ? 1 : 0,
        stall.pickupLabel,
        stall.tagline,
        stall.hours,
        stall.location,
        stall.prepTime,
        stall.accentBg
      );
      for (const item of stall.items) {
        insertItem.run(
          item.id,
          item.id,
          stall.id,
          item.name,
          item.category,
          item.price,
          item.description,
          item.shortTag ?? null,
          item.popular ? 1 : 0,
          item.prepMinutes,
          item.accentColor,
          item.emoji
        );
      }
    }
  }

  const profileCountRow = db.prepare('SELECT count(*) AS cnt FROM profiles').get();
  if (Number(profileCountRow?.cnt ?? 0) === 0) {
    db.prepare(`
      INSERT INTO profiles (
        id, full_name, email, password_hash, completed_orders, available_vouchers,
        default_payment, order_updates_enabled, favorites, role, seller_stall_id, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      SEED_DEMO_USER.id,
      SEED_DEMO_USER.fullName,
      SEED_DEMO_USER.email.toLowerCase(),
      hashPassword(DEMO_ACCOUNT.password),
      SEED_DEMO_USER.completedOrders,
      SEED_DEMO_USER.availableVouchers,
      SEED_DEMO_USER.defaultPayment,
      SEED_DEMO_USER.notificationsEnabled ? 1 : 0,
      JSON.stringify(SEED_DEMO_USER.favorites),
      SEED_DEMO_USER.role,
      SEED_DEMO_USER.sellerStallId,
      SEED_DEMO_USER.createdAt
    );

    const insertVoucher = db.prepare(`
      INSERT INTO vouchers (
        id, profile_id, reward_name, milestone_orders, status, unlocked_at
      ) VALUES (?, ?, ?, ?, ?, ?)
    `);
    for (const v of SEED_VOUCHERS) {
      insertVoucher.run(v.id, v.userId, v.title, v.milestone, v.status, v.unlockedAt);
    }

    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, order_code, profile_id, stall_id, stall_slug, stall_name, pickup_location,
        status, payment_method, subtotal, service_fee, total_amount, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, menu_item_id, item_slug, item_name, unit_price, quantity, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const order of SEED_PAST_ORDERS) {
      insertOrder.run(
        order.id,
        order.id,
        order.userId,
        order.stallId,
        order.stallId,
        order.stallName,
        order.pickupLocation,
        order.status,
        order.paymentMethod,
        order.subtotal,
        order.serviceFee,
        order.total,
        order.createdAt,
        order.updatedAt
      );
      for (const item of order.items) {
        insertOrderItem.run(
          item.id,
          order.id,
          item.menuItemId,
          item.menuItemId,
          item.name,
          item.price,
          item.quantity,
          item.notes
        );
      }
    }
  }
}

function getDb(): DatabaseSync {
  if (!globalThis.__presbiteSqliteDb) {
    const dataDir = path.join(process.cwd(), '.data');
    fs.mkdirSync(dataDir, { recursive: true });
    const dbPath = path.join(dataDir, 'presbite.sqlite');
    const db = new DatabaseSync(dbPath);
    initSchema(db);
    seedIfEmpty(db);
    globalThis.__presbiteSqliteDb = db;
  }
  return globalThis.__presbiteSqliteDb;
}

function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export async function createSession(userId: string): Promise<string> {
  const token = crypto.randomBytes(24).toString('hex');
  getDb()
    .prepare('INSERT INTO sessions (token, profile_id, created_at) VALUES (?, ?, ?)')
    .run(token, userId, new Date().toISOString());
  return token;
}

export async function deleteSession(token: string): Promise<void> {
  getDb().prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export async function getUserBySessionToken(
  token?: string | null
): Promise<UserProfile | null> {
  if (!token) return null;
  const row = getDb()
    .prepare(
      `SELECT p.*
       FROM sessions s
       JOIN profiles p ON p.id = s.profile_id
       WHERE s.token = ?
       LIMIT 1`
    )
    .get(token);
  return row ? mapProfileRow(row) : null;
}

export async function authenticateUser(
  email: string,
  password: string
): Promise<{ user: UserProfile; token: string } | null> {
  const normalized = email.trim().toLowerCase();
  const row = getDb()
    .prepare('SELECT * FROM profiles WHERE lower(email) = ? LIMIT 1')
    .get(normalized);
  if (!row || !verifyPassword(password, row.password_hash ? String(row.password_hash) : null)) {
    return null;
  }

  const user = mapProfileRow(row);
  const token = await createSession(user.id);
  return { user, token };
}

export async function registerUser(
  fullName: string,
  email: string,
  password: string
): Promise<{ user: UserProfile; token: string } | { error: string }> {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const existing = db
    .prepare('SELECT id FROM profiles WHERE lower(email) = ? LIMIT 1')
    .get(normalized);

  if (existing) {
    return { error: 'An account with this email already exists. Try logging in instead.' };
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO profiles (
      id, full_name, email, password_hash, completed_orders, available_vouchers,
      default_payment, order_updates_enabled, favorites, role, created_at
    ) VALUES (?, ?, ?, ?, 0, 0, 'QRIS', 1, '[]', 'user', ?)`
  ).run(id, fullName.trim(), normalized, hashPassword(password), createdAt);

  const row = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(id);
  if (!row) {
    throw new Error('Failed to load newly created profile.');
  }

  const token = await createSession(id);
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
  const db = getDb();
  const current = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(userId);
  if (!current) return null;

  const nextName = patch.fullName?.trim() || String(current.full_name);
  const nextPayment = patch.defaultPayment || String(current.default_payment);
  const nextNotif =
    typeof patch.notificationsEnabled === 'boolean'
      ? patch.notificationsEnabled
        ? 1
        : 0
      : Number(current.order_updates_enabled);
  const nextFavorites =
    patch.favorites !== undefined
      ? JSON.stringify(patch.favorites)
      : String(current.favorites ?? '[]');

  db.prepare(
    `UPDATE profiles
     SET full_name = ?,
         default_payment = ?,
         order_updates_enabled = ?,
         favorites = ?
     WHERE id = ?`
  ).run(nextName, nextPayment, nextNotif, nextFavorites, userId);

  const updated = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(userId);
  return updated ? mapProfileRow(updated) : null;
}

function mapStallRows(
  stallRows: SqlRow[],
  itemRows: SqlRow[],
  reviewRows: SqlRow[]
): Stall[] {
  const stallSlugById = new Map<string, string>();
  for (const s of stallRows) {
    const id = String(s.id);
    stallSlugById.set(id, s.slug ? String(s.slug) : id);
  }

  const itemsByStall = new Map<string, MenuItem[]>();
  for (const item of itemRows) {
    const stallId = String(item.stall_id);
    const publicStallId = stallSlugById.get(stallId) ?? stallId;
    const list = itemsByStall.get(stallId) ?? [];
    list.push({
      id: item.slug ? String(item.slug) : String(item.id),
      stallId: publicStallId,
      name: String(item.name),
      price: Number(item.price),
      category: String(item.category) as Exclude<FoodCategory, 'All'>,
      description: item.description ? String(item.description) : '',
      shortTag: item.short_tag ? String(item.short_tag) : undefined,
      popular: Boolean(item.popular),
      prepMinutes: Number(item.prep_minutes ?? 8),
      accentColor: item.accent_color ? String(item.accent_color) : '#F59E0B',
      emoji: item.emoji ? String(item.emoji) : '🍽️',
      imageUrl: item.image_url ? String(item.image_url) : null,
    });
    itemsByStall.set(stallId, list);
  }

  const reviewsByStall = new Map<string, StallReview[]>();
  for (const r of reviewRows) {
    const stallId = String(r.stall_id);
    const publicStallId = stallSlugById.get(stallId) ?? stallId;
    const list = reviewsByStall.get(stallId) ?? [];
    list.push({
      id: String(r.id),
      stallId: publicStallId,
      authorName: String(r.author_name),
      rating: Number(r.rating),
      comment: String(r.comment),
      createdAt: toIso(r.created_at),
    });
    reviewsByStall.set(stallId, list);
  }

  return stallRows.map((s) => {
    const id = String(s.id);
    return {
      id: s.slug ? String(s.slug) : id,
      name: String(s.name),
      codePrefix: String(s.code),
      isOpen: Boolean(s.is_open),
      pickupLabel: String(s.pickup_mode),
      startingFrom: Number(s.starting_price),
      tagline: s.description ? String(s.description) : '',
      hours: s.hours ? String(s.hours) : 'Mon – Sat · 08:00 – 17:00 WIB',
      location: s.location ? String(s.location) : 'Campus Canteen',
      prepTime: s.prep_time ? String(s.prep_time) : '8–12 mins',
      accentBg: s.accent_bg ? String(s.accent_bg) : 'from-amber-100 to-orange-50',
      items: itemsByStall.get(id) ?? [],
      reviews: reviewsByStall.get(id) ?? [],
    };
  });
}

export async function getStallsWithReviews(): Promise<Stall[]> {
  const db = getDb();
  const stallRows = db.prepare('SELECT * FROM stalls ORDER BY name ASC').all();
  const itemRows = db
    .prepare('SELECT * FROM menu_items WHERE is_available = 1 ORDER BY popular DESC, name ASC')
    .all();
  const reviewRows = db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all();
  return mapStallRows(stallRows, itemRows, reviewRows);
}

export async function getStallById(stallIdOrSlug: string): Promise<Stall | null> {
  const db = getDb();
  const stallRow = db
    .prepare('SELECT * FROM stalls WHERE slug = ? OR id = ? LIMIT 1')
    .get(stallIdOrSlug, stallIdOrSlug);
  if (!stallRow) return null;

  const stallId = String(stallRow.id);
  const itemRows = db
    .prepare(
      'SELECT * FROM menu_items WHERE stall_id = ? AND is_available = 1 ORDER BY popular DESC, name ASC'
    )
    .all(stallId);
  const reviewRows = db
    .prepare('SELECT * FROM reviews WHERE stall_id = ? ORDER BY created_at DESC')
    .all(stallId);
  return mapStallRows([stallRow], itemRows, reviewRows)[0] ?? null;
}

function mapOrderRow(row: SqlRow, items: SqlRow[]): Order {
  return {
    id: row.order_code ? String(row.order_code) : String(row.id),
    userId: row.profile_id ? String(row.profile_id) : '',
    stallId: row.stall_slug ? String(row.stall_slug) : String(row.stall_id),
    stallName: String(row.stall_name),
    pickupLocation: String(row.pickup_location),
    status: String(row.status) as OrderStatus,
    paymentMethod: String(row.payment_method) as PaymentMethod,
    subtotal: Number(row.subtotal),
    serviceFee: Number(row.service_fee),
    total: Number(row.total_amount),
    items: items.map((item) => ({
      id: String(item.id),
      menuItemId: item.item_slug
        ? String(item.item_slug)
        : item.menu_item_id
          ? String(item.menu_item_id)
          : '',
      name: String(item.item_name),
      price: Number(item.unit_price),
      quantity: Number(item.quantity),
      notes: item.notes ? String(item.notes) : '',
    })),
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
  };
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  const db = getDb();
  const orderRows = db
    .prepare('SELECT * FROM orders WHERE profile_id = ? ORDER BY created_at DESC')
    .all(userId);
  if (orderRows.length === 0) return [];

  const selectItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
  return orderRows.map((row) => mapOrderRow(row, selectItems.all(String(row.id))));
}

export async function getOrderById(userId: string, orderId: string): Promise<Order | null> {
  const db = getDb();
  const row = db
    .prepare(
      'SELECT * FROM orders WHERE profile_id = ? AND (order_code = ? OR id = ?) LIMIT 1'
    )
    .get(userId, orderId, orderId);
  if (!row) return null;

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(String(row.id));
  return mapOrderRow(row, items);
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
  return withTransaction((db) => {
    const stallRow = db
      .prepare('SELECT id, slug FROM stalls WHERE slug = ? OR id = ? LIMIT 1')
      .get(params.stallId, params.stallId);
    if (!stallRow) {
      throw new Error('Stall not found.');
    }

    const stallId = String(stallRow.id);
    const stallSlug = stallRow.slug ? String(stallRow.slug) : params.stallId;
    const availableMenuRows = db
      .prepare('SELECT id, slug, name, price FROM menu_items WHERE stall_id = ? AND is_available = 1')
      .all(stallId);
    const menuByKey = new Map<string, SqlRow>();
    for (const menuItem of availableMenuRows) {
      menuByKey.set(String(menuItem.id), menuItem);
      if (menuItem.slug) menuByKey.set(String(menuItem.slug), menuItem);
    }
    const trustedItems = params.items.map((item) => {
      const menuItem = menuByKey.get(item.menuItemId);
      if (!menuItem) throw new Error('A menu item is no longer available.');
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
        throw new Error('An order item has an invalid quantity.');
      }
      return {
        ...item,
        menuItemId: menuItem.slug ? String(menuItem.slug) : String(menuItem.id),
        name: String(menuItem.name),
        price: Number(menuItem.price),
      };
    });
    const subtotal = trustedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const serviceFee = params.serviceFee;
    const total = subtotal + serviceFee;

    let orderCode = '';
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = `PB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const existing = db
        .prepare('SELECT id FROM orders WHERE order_code = ? LIMIT 1')
        .get(candidate);
      if (!existing) {
        orderCode = candidate;
        break;
      }
    }
    if (!orderCode) {
      orderCode = `PB-2026-${crypto.randomInt(10000, 99999)}`;
    }

    const orderId = crypto.randomUUID();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO orders (
        id, profile_id, stall_id, order_code, stall_slug, stall_name, pickup_location,
        status, payment_method, subtotal, service_fee, total_amount, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Preparing', ?, ?, ?, ?, ?, ?)`
    ).run(
      orderId,
      params.userId,
      stallId,
      orderCode,
      stallSlug,
      params.stallName,
      params.pickupLocation,
      params.paymentMethod,
      subtotal,
      serviceFee,
      total,
      now,
      now
    );

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        id, order_id, menu_item_id, item_slug, item_name, unit_price, quantity, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const item of trustedItems) {
      insertItem.run(
        crypto.randomUUID(),
        orderId,
        String(menuByKey.get(item.menuItemId)!.id),
        item.menuItemId,
        item.name,
        item.price,
        item.quantity,
        item.notes ?? ''
      );
    }

    const orderRow = db.prepare('SELECT * FROM orders WHERE id = ? LIMIT 1').get(orderId)!;
    const insertedItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);
    return mapOrderRow(orderRow, insertedItems);
  });
}

export async function updateSellerOrderStatus(
  stallId: string,
  orderId: string,
  nextStatus: OrderStatus
): Promise<SellerOrderUpdateResult> {
  return withTransaction((db) => {
    const row = db
      .prepare(
        'SELECT * FROM orders WHERE stall_id = ? AND (order_code = ? OR id = ?) LIMIT 1'
      )
      .get(stallId, orderId, orderId);
    if (!row) return { success: false, reason: 'not-found' };

    const dbOrderId = String(row.id);
    const currentStatus = String(row.status);
    const expectedStatus =
      currentStatus === 'Preparing' ? 'Ready' : currentStatus === 'Ready' ? 'Completed' : null;
    if (expectedStatus !== nextStatus) {
      return { success: false, reason: 'invalid-transition' };
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE id = ?').run(
      nextStatus,
      now,
      dbOrderId
    );

    let unlockedVoucher: Voucher | null = null;
    const userId = row.profile_id ? String(row.profile_id) : null;
    if (nextStatus === 'Completed' && userId) {
      const userRow = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(userId);
      if (!userRow) {
        return { success: true, status: nextStatus, unlockedVoucher: null };
      }
      const nextCompleted = Number(userRow.completed_orders ?? 0) + 1;
      let nextAvailable = Number(userRow.available_vouchers ?? 0);

      if (nextCompleted % 10 === 0) {
        nextAvailable += 1;
        const voucherId = crypto.randomUUID();
        db.prepare(
          `INSERT INTO vouchers (
            id, profile_id, reward_name, milestone_orders, status, unlocked_at
          ) VALUES (?, ?, 'Free Iced Tea', ?, 'available', ?)`
        ).run(voucherId, userId, nextCompleted, now);

        unlockedVoucher = {
          id: voucherId,
          userId,
          title: 'Free Iced Tea',
          milestone: nextCompleted,
          status: 'available',
          unlockedAt: now,
        };
      }

      db.prepare(
        'UPDATE profiles SET completed_orders = ?, available_vouchers = ? WHERE id = ?'
      ).run(nextCompleted, nextAvailable, userId);
    }

    return {
      success: true,
      status: nextStatus,
      unlockedVoucher,
    };
  });
}

function mapVoucherRow(v: SqlRow): Voucher {
  return {
    id: String(v.id),
    userId: String(v.profile_id),
    title: String(v.reward_name),
    milestone: Number(v.milestone_orders),
    status: String(v.status) as 'available' | 'redeemed',
    unlockedAt: toIso(v.unlocked_at),
  };
}

function mapRedemptionRow(r: SqlRow): RedemptionRecord {
  return {
    id: String(r.id),
    userId: String(r.profile_id),
    voucherId: String(r.voucher_id),
    rewardName: String(r.reward_name),
    stallId: r.stall_slug ? String(r.stall_slug) : String(r.stall_id),
    stallName: String(r.stall_name),
    referenceCode: String(r.reference_code),
    completedOrdersAtRedemption: Number(r.completed_orders_at_redemption),
    redeemedAt: toIso(r.redeemed_at),
  };
}

export async function getLoyaltyState(userId: string): Promise<{
  completedOrders: number;
  availableVouchers: number;
  vouchers: Voucher[];
  redemptions: RedemptionRecord[];
}> {
  const db = getDb();
  const userRow = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(userId);
  const voucherRows = db
    .prepare('SELECT * FROM vouchers WHERE profile_id = ? ORDER BY unlocked_at DESC')
    .all(userId);
  const redemptionRows = db
    .prepare('SELECT * FROM redemptions WHERE profile_id = ? ORDER BY redeemed_at DESC')
    .all(userId);

  return {
    completedOrders: Number(userRow?.completed_orders ?? 0),
    availableVouchers: Number(userRow?.available_vouchers ?? 0),
    vouchers: voucherRows.map(mapVoucherRow),
    redemptions: redemptionRows.map(mapRedemptionRow),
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
  return withTransaction((db) => {
    const userRow = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(params.userId);
    if (!userRow) return { error: 'User session not found.' };
    if (Number(userRow.available_vouchers ?? 0) <= 0) {
      return { error: 'No available Free Iced Tea vouchers to redeem.' };
    }

    const stall = db
      .prepare('SELECT id, slug, name, code FROM stalls WHERE slug = ? OR id = ? LIMIT 1')
      .get(params.stallId, params.stallId);
    if (!stall) return { error: 'Participating stall not found.' };

    const stallId = String(stall.id);
    const stallName = String(stall.name);
    const stallCode = String(stall.code);
    const stallSlug = stall.slug ? String(stall.slug) : params.stallId;

    let voucherRow = db
      .prepare(
        `SELECT * FROM vouchers
         WHERE profile_id = ? AND status = 'available'
         ORDER BY unlocked_at ASC
         LIMIT 1`
      )
      .get(params.userId);

    const now = new Date().toISOString();
    if (!voucherRow) {
      const newVoucherId = crypto.randomUUID();
      db.prepare(
        `INSERT INTO vouchers (
          id, profile_id, reward_name, milestone_orders, status, unlocked_at
        ) VALUES (?, ?, 'Free Iced Tea', 10, 'available', ?)`
      ).run(newVoucherId, params.userId, now);
      voucherRow = db.prepare('SELECT * FROM vouchers WHERE id = ? LIMIT 1').get(newVoucherId)!;
    }

    const countRow = db
      .prepare(
        'SELECT count(*) AS cnt FROM redemptions WHERE profile_id = ? AND stall_id = ?'
      )
      .get(params.userId, stallId);
    const seq = String(Number(countRow?.cnt ?? 0) + 1).padStart(4, '0');
    const referenceCode =
      params.referenceCode || `BS${Number(voucherRow.milestone_orders)}-${stallCode}-${seq}`;
    const completedOrders = Number(userRow.completed_orders ?? 0);

    db.prepare(
      `UPDATE vouchers
       SET status = 'redeemed',
           redeemed_stall_id = ?,
           redeemed_stall_name = ?,
           redemption_code = ?,
           completed_orders_at_redemption = ?,
           redeemed_at = ?
       WHERE id = ?`
    ).run(stallId, stallName, referenceCode, completedOrders, now, String(voucherRow.id));

    db.prepare(
      'UPDATE profiles SET available_vouchers = available_vouchers - 1 WHERE id = ?'
    ).run(params.userId);

    const redemptionId = crypto.randomUUID();
    db.prepare(
      `INSERT INTO redemptions (
        id, profile_id, voucher_id, reward_name, stall_id, stall_slug, stall_name,
        reference_code, completed_orders_at_redemption, redeemed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      redemptionId,
      params.userId,
      String(voucherRow.id),
      String(voucherRow.reward_name || 'Free Iced Tea'),
      stallId,
      stallSlug,
      stallName,
      referenceCode,
      completedOrders,
      now
    );

    const updatedUser = db.prepare('SELECT * FROM profiles WHERE id = ? LIMIT 1').get(params.userId)!;
    const insertedRedemp = db
      .prepare('SELECT * FROM redemptions WHERE id = ? LIMIT 1')
      .get(redemptionId)!;
    const allVouchers = db
      .prepare('SELECT * FROM vouchers WHERE profile_id = ? ORDER BY unlocked_at DESC')
      .all(params.userId);
    const allRedemptions = db
      .prepare('SELECT * FROM redemptions WHERE profile_id = ? ORDER BY redeemed_at DESC')
      .all(params.userId);

    return {
      user: mapProfileRow(updatedUser),
      record: mapRedemptionRow(insertedRedemp),
      vouchers: allVouchers.map(mapVoucherRow),
      redemptions: allRedemptions.map(mapRedemptionRow),
    };
  });
}

export async function getAdminOverview() {
  const db = getDb();
  const users = db.prepare('SELECT count(*) AS count FROM profiles').get();
  const stalls = db.prepare('SELECT count(*) AS count FROM stalls').get();
  const orders = db.prepare('SELECT count(*) AS count FROM orders').get();
  const revenue = db
    .prepare('SELECT COALESCE(sum(total_amount), 0) AS total FROM orders')
    .get();
  const recentOrders = db
    .prepare(
      `SELECT o.id, o.order_code, o.stall_name, o.status, o.total_amount, o.created_at, p.full_name AS customer_name
       FROM orders o
       LEFT JOIN profiles p ON p.id = o.profile_id
       ORDER BY o.created_at DESC
       LIMIT 8`
    )
    .all() as Array<{
    id: string;
    order_code: string | null;
    stall_name: string;
    status: string;
    total_amount: number | string;
    created_at: Date | string;
    customer_name: string | null;
  }>;

  return {
    users: Number(users?.count ?? 0),
    stalls: Number(stalls?.count ?? 0),
    orders: Number(orders?.count ?? 0),
    revenue: Number(revenue?.total ?? 0),
    recentOrders,
  };
}

function mapSellerMenuItem(row: SqlRow, publicStallId: string): SellerMenuItem {
  return {
    id: row.slug ? String(row.slug) : String(row.id),
    stallId: publicStallId,
    name: String(row.name),
    price: Number(row.price),
    category: String(row.category) as Exclude<FoodCategory, 'All'>,
    description: row.description ? String(row.description) : '',
    shortTag: row.short_tag ? String(row.short_tag) : undefined,
    popular: Boolean(row.popular),
    prepMinutes: Number(row.prep_minutes ?? 8),
    accentColor: row.accent_color ? String(row.accent_color) : '#F59E0B',
    emoji: row.emoji ? String(row.emoji) : '🍽️',
    isAvailable: Boolean(row.is_available),
    imageUrl: row.image_url ? String(row.image_url) : null,
  };
}

export async function getSellerOverview(stallId: string): Promise<SellerDashboardData> {
  const db = getDb();
  const stallRow = db
    .prepare('SELECT id, slug, name, is_open, location FROM stalls WHERE id = ? LIMIT 1')
    .get(stallId);
  const orders = db
    .prepare('SELECT count(*) AS count FROM orders WHERE stall_id = ?')
    .get(stallId);
  const revenue = db
    .prepare('SELECT COALESCE(sum(total_amount), 0) AS total FROM orders WHERE stall_id = ?')
    .get(stallId);
  const menu = db
    .prepare('SELECT count(*) AS count FROM menu_items WHERE stall_id = ?')
    .get(stallId);
  const menuRows = db
    .prepare('SELECT * FROM menu_items WHERE stall_id = ? ORDER BY name ASC')
    .all(stallId);
  const recentOrderRows = db
    .prepare(
      `SELECT o.*, p.full_name AS customer_name
       FROM orders o
       LEFT JOIN profiles p ON p.id = o.profile_id
       WHERE o.stall_id = ?
       ORDER BY o.created_at DESC
       LIMIT 50`
    )
    .all(stallId);
  const selectItems = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id');
  const itemsByOrder = new Map<string, SqlRow[]>();
  for (const order of recentOrderRows) {
    itemsByOrder.set(String(order.id), selectItems.all(String(order.id)));
  }
  const publicStallId = stallRow?.slug ? String(stallRow.slug) : stallId;
  const recentOrders: SellerOrder[] = recentOrderRows.map((row) => ({
    id: String(row.id),
    orderCode: row.order_code ? String(row.order_code) : null,
    customerName: row.customer_name ? String(row.customer_name) : 'Customer',
    status: String(row.status) as OrderStatus,
    paymentMethod: String(row.payment_method) as PaymentMethod,
    totalAmount: Number(row.total_amount),
    createdAt: toIso(row.created_at),
    items: (itemsByOrder.get(String(row.id)) ?? []).map((item) => ({
      id: String(item.id),
      name: String(item.item_name),
      unitPrice: Number(item.unit_price),
      quantity: Number(item.quantity),
      notes: item.notes ? String(item.notes) : '',
    })),
  }));

  return {
    stall: stallRow
      ? {
          id: publicStallId,
          name: String(stallRow.name),
          isOpen: Boolean(stallRow.is_open),
          location: stallRow.location ? String(stallRow.location) : 'Campus Canteen',
        }
      : null,
    orders: Number(orders?.count ?? 0),
    revenue: Number(revenue?.total ?? 0),
    menuItems: Number(menu?.count ?? 0),
    menu: menuRows.map((row) => mapSellerMenuItem(row, publicStallId)),
    recentOrders,
  };
}

export async function createSellerMenuItem(
  stallId: string,
  input: SellerMenuItemInput
): Promise<SellerMenuItem> {
  const id = crypto.randomUUID();
  const nameSlug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'menu-item';
  const slug = `${nameSlug}-${id.slice(0, 8)}`;
  const db = getDb();
  db.prepare(
    `INSERT INTO menu_items (
       id, slug, stall_id, name, category, price, description, is_available,
       short_tag, popular, prep_minutes, accent_color, emoji, image_url
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, ?, '#F59E0B', ?, ?)`
  ).run(
    id,
    slug,
    stallId,
    input.name,
    input.category,
    input.price,
    input.description,
    input.isAvailable ? 1 : 0,
    input.prepMinutes,
    input.emoji,
    input.imageUrl ?? null
  );
  const row = db.prepare('SELECT * FROM menu_items WHERE id = ? LIMIT 1').get(id)!;
  const stall = db.prepare('SELECT slug FROM stalls WHERE id = ? LIMIT 1').get(stallId);
  return mapSellerMenuItem(row, stall?.slug ? String(stall.slug) : stallId);
}

export async function getSellerMenuItem(
  stallId: string,
  itemId: string
): Promise<SellerMenuItem | null> {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM menu_items WHERE stall_id = ? AND (id = ? OR slug = ?) LIMIT 1')
    .get(stallId, itemId, itemId);
  if (!row) return null;
  const stall = db.prepare('SELECT slug FROM stalls WHERE id = ? LIMIT 1').get(stallId);
  return mapSellerMenuItem(row, stall?.slug ? String(stall.slug) : stallId);
}

export async function updateSellerMenuItem(
  stallId: string,
  itemId: string,
  input: SellerMenuItemInput
): Promise<SellerMenuItem | null> {
  const db = getDb();
  const result = db
    .prepare(
      `UPDATE menu_items
       SET name = ?, category = ?, price = ?, description = ?,
           prep_minutes = ?, emoji = ?, is_available = ?,
           image_url = COALESCE(?, image_url)
       WHERE stall_id = ? AND (id = ? OR slug = ?)`
    )
    .run(
      input.name,
      input.category,
      input.price,
      input.description,
      input.prepMinutes,
      input.emoji,
      input.isAvailable ? 1 : 0,
      input.imageUrl ?? null,
      stallId,
      itemId,
      itemId
    );
  if (result.changes !== 1) return null;
  const row = db
    .prepare('SELECT * FROM menu_items WHERE stall_id = ? AND (id = ? OR slug = ?) LIMIT 1')
    .get(stallId, itemId, itemId)!;
  const stall = db.prepare('SELECT slug FROM stalls WHERE id = ? LIMIT 1').get(stallId);
  return mapSellerMenuItem(row, stall?.slug ? String(stall.slug) : stallId);
}

export async function deleteSellerMenuItem(stallId: string, itemId: string): Promise<boolean> {
  return withTransaction((db) => {
    const item = db
      .prepare('SELECT id FROM menu_items WHERE stall_id = ? AND (id = ? OR slug = ?) LIMIT 1')
      .get(stallId, itemId, itemId);
    if (!item) return false;
    db.prepare('UPDATE order_items SET menu_item_id = NULL WHERE menu_item_id = ?').run(
      String(item.id)
    );
    const deleted = db
      .prepare('DELETE FROM menu_items WHERE id = ? AND stall_id = ?')
      .run(String(item.id), stallId);
    return deleted.changes === 1;
  });
}

export async function updateSellerStallStatus(
  stallId: string,
  isOpen: boolean
): Promise<boolean> {
  const result = getDb()
    .prepare('UPDATE stalls SET is_open = ? WHERE id = ?')
    .run(isOpen ? 1 : 0, stallId);
  return result.changes === 1;
}

export async function getAdminUsers() {
  const rows = getDb()
    .prepare(
      `SELECT p.id, p.full_name, p.email, p.role, p.seller_stall_id, s.name AS stall_name, p.created_at
       FROM profiles p
       LEFT JOIN stalls s ON s.id = p.seller_stall_id
       ORDER BY p.created_at DESC
       LIMIT 200`
    )
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    full_name: String(r.full_name),
    email: String(r.email),
    role: String(r.role) as UserRole,
    seller_stall_id: r.seller_stall_id ? String(r.seller_stall_id) : null,
    stall_name: r.stall_name ? String(r.stall_name) : null,
    created_at: toIso(r.created_at),
  }));
}

export async function getAdminStalls() {
  const rows = getDb()
    .prepare(
      `SELECT s.id, s.name, s.code, s.is_open, s.location,
         (SELECT count(*) FROM menu_items m WHERE m.stall_id = s.id) AS menu_count,
         (SELECT count(*) FROM orders o WHERE o.stall_id = s.id) AS order_count
       FROM stalls s
       ORDER BY s.name ASC`
    )
    .all();

  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    code: String(r.code),
    is_open: Boolean(r.is_open),
    location: r.location ? String(r.location) : null,
    menu_count: Number(r.menu_count ?? 0),
    order_count: Number(r.order_count ?? 0),
  }));
}

export async function updateAccountRole(
  userId: string,
  role: UserRole,
  sellerStallId: string | null
): Promise<boolean> {
  const db = getDb();
  if (role === 'seller') {
    if (!sellerStallId) return false;
    const stall = db.prepare('SELECT id FROM stalls WHERE id = ? LIMIT 1').get(sellerStallId);
    if (!stall) return false;
  }

  const res = db
    .prepare('UPDATE profiles SET role = ?, seller_stall_id = ? WHERE id = ?')
    .run(role, role === 'seller' ? sellerStallId : null, userId);
  return Number(res.changes) > 0;
}
