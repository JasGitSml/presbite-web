'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronRight,
  Clock,
  Flame,
  MapPin,
  Search,
  Store,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { useToast } from '@/context/ToastContext';
import { FOOD_CATEGORIES, SEED_STALLS } from '@/data/seed';
import { formatRupiah, getFirstName, getMilestoneProgress } from '@/lib/format';
import { MenuItem, Stall } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { ongoingOrders } = useOrders();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<{ item: MenuItem; stall: Stall } | null>(
    null
  );
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const completedOrders = user?.completedOrders ?? 0;
  const availableVouchers = user?.availableVouchers ?? 0;
  const progress = getMilestoneProgress(completedOrders);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchingStalls = SEED_STALLS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q)
    );

    const matchingItems: Array<{ item: MenuItem; stall: Stall }> = [];
    for (const stall of SEED_STALLS) {
      for (const item of stall.items) {
        if (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          stall.name.toLowerCase().includes(q)
        ) {
          matchingItems.push({ item, stall });
        }
      }
    }

    return { matchingStalls, matchingItems };
  }, [searchQuery]);

  const handleAddToCart = (
    item: MenuItem,
    stall: Stall,
    quantity: number,
    notes: string
  ) => {
    const added = addItem(item, stall, quantity, notes);
    if (added) {
      showToast({
        title: 'Added to your cart',
        description: `${quantity}x ${item.name} · ${formatRupiah(item.price * quantity)}`,
        actionLabel: 'View cart',
        onAction: () => router.push('/cart'),
      });
    }
  };

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        {/* Top Greeting Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <PresbiteLogo size="md" showWordmark={false} />
            </div>
            <div>
              <p className="text-[11px] font-extrabold tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PRESBITE
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Hi, {getFirstName(user?.fullName)}!
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label="Open notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-stone-200 bg-white text-slate-700 shadow-xs transition hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Bell className="h-5 w-5" />
            {(availableVouchers > 0 || ongoingOrders.length > 0) && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#F5B82E]" />
            )}
          </button>
        </header>

        {/* Notifications Drawer Card */}
        {notificationsOpen && (
          <div className="animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Notifications
              </h2>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg p-1 text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              {ongoingOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="flex items-center justify-between rounded-xl bg-amber-50 p-3 text-slate-800 dark:bg-amber-500/10 dark:text-amber-200"
                >
                  <span>
                    Order <strong>{o.id}</strong> at {o.stallName} is{' '}
                    <strong>{o.status}</strong>
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ))}
              {availableVouchers > 0 ? (
                <Link
                  href="/streak"
                  className="flex items-center justify-between rounded-xl bg-[#FBF0D9] p-3 text-slate-900 dark:bg-amber-500/15 dark:text-amber-200"
                >
                  <span>
                    You have <strong>{availableVouchers} Free Iced Tea</strong> voucher ready to
                    redeem!
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              ) : (
                <p className="rounded-xl bg-stone-50 p-3 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  Order updates and Bite Streak reward alerts will appear here.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Live Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food or stall..."
            aria-label="Search food or stall"
            className="w-full rounded-2xl border border-stone-200 bg-white py-3.5 pr-10 pl-11 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-stone-100 hover:text-slate-600 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Live Search Results Mode */}
        {searchResults ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Find your next bite
              </h2>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {searchResults.matchingItems.length} item
                {searchResults.matchingItems.length === 1 ? '' : 's'}
              </span>
            </div>

            {searchResults.matchingItems.length === 0 &&
            searchResults.matchingStalls.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  No matching food or stall found
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Try searching for Nasi Ayam Geprek, Mie Goreng, Soto Ayam, or Kantin Star.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {searchResults.matchingStalls.map((stall) => (
                  <Link
                    key={stall.id}
                    href={`/stalls/${stall.id}`}
                    className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E9EFEC] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                        <Store className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {stall.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Open · From {formatRupiah(stall.startingFrom)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </Link>
                ))}

                {searchResults.matchingItems.map(({ item, stall }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFood({ item, stall })}
                    className="flex w-full items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 text-left transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E9EFEC] text-2xl dark:bg-slate-800">
                        {item.emoji}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {stall.name} · {item.category}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-amber-400">
                      {formatRupiah(item.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
            {/* Ongoing Order Quick Banner (if any) */}
            {ongoingOrders.length > 0 && (
              <Link
                href={`/orders/${ongoingOrders[0].id}`}
                className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-950 transition hover:brightness-95 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider">
                      Active Pickup · {ongoingOrders[0].status}
                    </p>
                    <p className="text-sm font-bold">
                      {ongoingOrders[0].stallName} · {ongoingOrders[0].id}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold">Track →</span>
              </Link>
            )}

            {/* Bite Streak Summary Card */}
            <Link
              href="/streak"
              className="block rounded-2xl border border-amber-200/80 bg-[#FBF0D9] p-4 shadow-xs transition hover:brightness-[0.98] dark:border-amber-500/30 dark:bg-amber-500/15"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-1.5">
                  <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Bite Streak
                  </h2>
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-amber-300">
                  View streak →
                </span>
              </div>

              <p className="mt-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {completedOrders} completed orders · {progress.remaining} to your next reward
              </p>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-[#111827] transition-all duration-300 dark:bg-[#F5B82E]"
                  style={{ width: `${Math.max(8, progress.percent)}%` }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Next at {progress.nextMilestone} orders: Free Iced Tea</span>
                {availableVouchers > 0 && (
                  <span className="rounded-full bg-[#111827] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950">
                    {availableVouchers} Ready
                  </span>
                )}
              </div>
            </Link>

            {/* Campus Hero Banner */}
            <div className="rounded-3xl bg-[#F5B82E] p-5 text-slate-950 shadow-sm">
              <p className="text-[11px] font-extrabold tracking-widest uppercase text-slate-900/80">
                A BITE AWAY FROM CLASS
              </p>
              <h2 className="mt-1.5 text-2xl leading-tight font-extrabold tracking-tight">
                Good food.
                <br />
                Good mood.
              </h2>
              <p className="mt-2 text-xs font-medium text-slate-900/85">
                Your campus favourites, ready to pick up.
              </p>
            </div>

            {/* Categories Grid */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Categories
                </h2>
                <Link
                  href="/categories"
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-amber-400"
                >
                  See all
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {FOOD_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories?category=${encodeURIComponent(cat.id)}`}
                    className="flex flex-col items-center justify-center rounded-2xl border border-stone-200/70 bg-[#E4ECE9] px-2 py-3.5 text-center transition hover:-translate-y-0.5 hover:border-amber-300 dark:border-slate-800 dark:bg-slate-800/90"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {cat.emoji}
                    </span>
                    <span className="mt-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                      {cat.label}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Featured Stalls */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Featured stalls
                </h2>
                <Link
                  href="/stalls"
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-amber-400"
                >
                  See all
                </Link>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {SEED_STALLS.map((stall) => (
                  <Link
                    key={stall.id}
                    href={`/stalls/${stall.id}`}
                    className="group flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-4 shadow-xs transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                        <Store className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-amber-600 dark:text-white dark:group-hover:text-amber-400">
                            {stall.name}
                          </h3>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            Open
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                          {stall.pickupLabel} · From {formatRupiah(stall.startingFrom)}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
                          <MapPin className="h-3 w-3" />
                          <span>{stall.location}</span>
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}
      </div>

      <FoodDetailModal
        item={selectedFood?.item ?? null}
        stall={selectedFood?.stall ?? null}
        onClose={() => setSelectedFood(null)}
        onAdd={handleAddToCart}
      />
    </AppShell>
  );
}
