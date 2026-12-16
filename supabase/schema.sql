-- PRESBITE 2026 Supabase PostgreSQL Schema
-- Idempotent migration safe for both fresh databases and existing PRESBITE schemas.

-- 1. Stalls
CREATE TABLE IF NOT EXISTS public.stalls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  starting_price integer NOT NULL,
  is_open boolean NOT NULL DEFAULT true,
  pickup_mode text NOT NULL DEFAULT 'Pickup at stall',
  description text,
  slug text,
  hours text,
  location text,
  prep_time text,
  accent_bg text
);

ALTER TABLE public.stalls
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS hours text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS prep_time text,
  ADD COLUMN IF NOT EXISTS accent_bg text;

CREATE UNIQUE INDEX IF NOT EXISTS stalls_slug_idx
  ON public.stalls (slug);

ALTER TABLE public.stalls ENABLE ROW LEVEL SECURITY;

-- 2. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  completed_orders integer NOT NULL DEFAULT 0,
  theme_mode text NOT NULL DEFAULT 'light',
  order_updates_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  password_hash text,
  available_vouchers integer NOT NULL DEFAULT 0,
  default_payment text NOT NULL DEFAULT 'QRIS',
  favorites text[] NOT NULL DEFAULT '{}',
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'seller', 'admin')),
  seller_stall_id uuid REFERENCES public.stalls(id) ON DELETE SET NULL
);

ALTER TABLE public.profiles
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS password_hash text,
  ADD COLUMN IF NOT EXISTS available_vouchers integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS default_payment text NOT NULL DEFAULT 'QRIS',
  ADD COLUMN IF NOT EXISTS favorites text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'seller', 'admin')),
  ADD COLUMN IF NOT EXISTS seller_stall_id uuid REFERENCES public.stalls(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_lower_idx
  ON public.profiles (lower(email));

CREATE INDEX IF NOT EXISTS profiles_seller_stall_id_idx
  ON public.profiles (seller_stall_id);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 3. Sessions
CREATE TABLE IF NOT EXISTS public.sessions (
  token text PRIMARY KEY,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sessions_profile_id_idx
  ON public.sessions (profile_id);

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- 4. Menu items
CREATE TABLE IF NOT EXISTS public.menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stall_id uuid NOT NULL REFERENCES public.stalls(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('Rice', 'Noodles', 'Snacks', 'Drinks')),
  price integer NOT NULL,
  description text,
  is_available boolean NOT NULL DEFAULT true,
  slug text,
  short_tag text,
  popular boolean NOT NULL DEFAULT false,
  prep_minutes integer NOT NULL DEFAULT 8,
  accent_color text,
  emoji text,
  image_url text
);

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS short_tag text,
  ADD COLUMN IF NOT EXISTS popular boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS prep_minutes integer NOT NULL DEFAULT 8,
  ADD COLUMN IF NOT EXISTS accent_color text,
  ADD COLUMN IF NOT EXISTS emoji text,
  ADD COLUMN IF NOT EXISTS image_url text;

CREATE UNIQUE INDEX IF NOT EXISTS menu_items_slug_idx
  ON public.menu_items (slug);

CREATE INDEX IF NOT EXISTS menu_items_stall_id_idx
  ON public.menu_items (stall_id);

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- 5. Reviews
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stall_id uuid NOT NULL REFERENCES public.stalls(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_stall_id_idx
  ON public.reviews (stall_id, created_at DESC);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- 6. Orders
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  stall_id uuid NOT NULL REFERENCES public.stalls(id),
  status text NOT NULL DEFAULT 'Preparing' CHECK (status IN ('Preparing', 'Ready', 'Ready to pick up', 'Completed')),
  payment_method text NOT NULL,
  total_amount integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  order_code text,
  stall_slug text,
  stall_name text NOT NULL DEFAULT '',
  pickup_location text NOT NULL DEFAULT '',
  subtotal integer NOT NULL DEFAULT 0,
  service_fee integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_code text,
  ADD COLUMN IF NOT EXISTS stall_slug text,
  ADD COLUMN IF NOT EXISTS stall_name text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pickup_location text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS subtotal integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS service_fee integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('Preparing', 'Ready', 'Ready to pick up', 'Completed'));

CREATE UNIQUE INDEX IF NOT EXISTS orders_order_code_idx
  ON public.orders (order_code);

CREATE INDEX IF NOT EXISTS orders_profile_id_created_idx
  ON public.orders (profile_id, created_at DESC);

CREATE INDEX IF NOT EXISTS orders_stall_id_idx
  ON public.orders (stall_id);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 7. Order items
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id uuid REFERENCES public.menu_items(id),
  item_name text NOT NULL,
  unit_price integer NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  notes text,
  item_slug text
);

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS item_slug text;

CREATE INDEX IF NOT EXISTS order_items_order_id_idx
  ON public.order_items (order_id);

CREATE INDEX IF NOT EXISTS order_items_menu_item_id_idx
  ON public.order_items (menu_item_id);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 8. Vouchers
CREATE TABLE IF NOT EXISTS public.vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reward_name text NOT NULL DEFAULT 'Free Iced Tea',
  milestone_orders integer NOT NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'redeemed')),
  redeemed_stall_id uuid REFERENCES public.stalls(id),
  redemption_code text,
  redeemed_at timestamptz,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  redeemed_stall_name text,
  completed_orders_at_redemption integer
);

ALTER TABLE public.vouchers
  ADD COLUMN IF NOT EXISTS unlocked_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS redeemed_stall_name text,
  ADD COLUMN IF NOT EXISTS completed_orders_at_redemption integer;

CREATE INDEX IF NOT EXISTS vouchers_profile_status_idx
  ON public.vouchers (profile_id, status, unlocked_at);

CREATE INDEX IF NOT EXISTS vouchers_redeemed_stall_id_idx
  ON public.vouchers (redeemed_stall_id);

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

-- 9. Redemptions
CREATE TABLE IF NOT EXISTS public.redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  voucher_id uuid NOT NULL REFERENCES public.vouchers(id) ON DELETE CASCADE,
  reward_name text NOT NULL,
  stall_id uuid NOT NULL REFERENCES public.stalls(id),
  stall_slug text,
  stall_name text NOT NULL,
  reference_code text NOT NULL UNIQUE,
  completed_orders_at_redemption integer NOT NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS redemptions_profile_id_idx
  ON public.redemptions (profile_id, redeemed_at DESC);

CREATE INDEX IF NOT EXISTS redemptions_voucher_id_idx
  ON public.redemptions (voucher_id);

CREATE INDEX IF NOT EXISTS redemptions_stall_id_idx
  ON public.redemptions (stall_id);

ALTER TABLE public.redemptions ENABLE ROW LEVEL SECURITY;
