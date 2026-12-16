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
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { useStalls } from '@/context/StallsContext';
import { useToast } from '@/context/ToastContext';
import { FOOD_CATEGORIES } from '@/data/seed';
import { formatRupiah, getFirstName, getMilestoneProgress } from '@/lib/format';
import { MenuItem, Stall } from '@/types';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { ongoingOrders } = useOrders();
  const { stalls, isLoading: isLoadingStalls, error: stallsError, refreshStalls } = useStalls();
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

    const matchingStalls = stalls.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q)
    );

    const matchingItems: Array<{ item: MenuItem; stall: Stall }> = [];
    for (const stall of stalls) {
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
  }, [searchQuery, stalls]);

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
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <PresbiteLogo size="md" showWordmark={false} />
            </div>
            <div>
              <p className="type-caption font-medium tracking-widest text-slate-500 uppercase dark:text-slate-400">
                PRESBITE
              </p>
              <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
                Hi, {getFirstName(user?.fullName)}!
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label="Open notifications"
            className="pb-icon-btn relative border border-stone-200 bg-white text-[#111827] hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:hover:bg-slate-800"
          >
            <Bell className="h-6 w-6" />
            {(availableVouchers > 0 || ongoingOrders.length > 0) && (
              <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-[#F5B82E]" />
            )}
          </button>
        </header>

        {/* Notifications Drawer Card */}
        {notificationsOpen && (
          <div className="animate-fade-up rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="type-label text-[#111827] dark:text-[#FAF8F5]">
                Notifications
              </h2>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="pb-icon-btn -mr-2 text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="type-caption mt-3 space-y-2.5">
              {ongoingOrders.map((o) => (
                <Link
                  key={o.id}
                  href={`/orders/${o.id}`}
                  className="flex min-h-[44px] items-center justify-between rounded-2xl bg-[#FBF0D9] p-3 text-[#111827] dark:bg-amber-500/10 dark:text-amber-200"
                >
                  <span>
                    Order <strong className="font-medium">{o.id}</strong> at {o.stallName} is{' '}
                    <strong className="font-medium">{o.status}</strong>
                  </span>
                  <ChevronRight className="h-5 w-5" />
                </Link>
              ))}
              {availableVouchers > 0 ? (
                <Link
                  href="/streak"
                  className="flex min-h-[44px] items-center justify-between rounded-2xl bg-[#FBF0D9] p-3 text-[#111827] dark:bg-amber-500/15 dark:text-amber-200"
                >
                  <span>
                    You have <strong className="font-medium">{availableVouchers} Free Iced Tea</strong> voucher ready to
                    redeem!
                  </span>
                  <ChevronRight className="h-5 w-5" />
                </Link>
              ) : (
                <p className="rounded-2xl bg-stone-50 p-3 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  Order updates and Bite Streak reward alerts will appear here.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Live Search Bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search food or stall..."
            aria-label="Search food or stall"
            className="pb-input w-full border border-stone-200 bg-white pr-12 pl-12 text-[#111827] placeholder:text-slate-400 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="pb-icon-btn absolute top-1/2 right-1 -translate-y-1/2 text-slate-400 hover:bg-stone-100 hover:text-[#111827] dark:hover:bg-slate-800 dark:hover:text-[#FAF8F5]"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Live Search Results Mode */}
        {searchResults ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
                Find your next bite
              </h2>
              <span className="type-caption text-slate-500 dark:text-slate-400">
                {searchResults.matchingItems.length} item
                {searchResults.matchingItems.length === 1 ? '' : 's'}
              </span>
            </div>

            {isLoadingStalls && stalls.length === 0 ? (
              <p className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                Loading the live menu...
              </p>
            ) : stallsError && stalls.length === 0 ? (
              <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                <p>{stallsError}</p>
                <button type="button" onClick={() => void refreshStalls()} className="pb-btn-outline mt-4">
                  Try again
                </button>
              </div>
            ) : searchResults.matchingItems.length === 0 &&
              searchResults.matchingStalls.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
                <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                  No matching food or stall found
                </p>
                <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                  Try searching for Nasi Ayam Geprek, Mie Goreng, Soto Ayam, or Kantin Star.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="pb-btn-primary mt-4"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {searchResults.matchingStalls.map((stall) => (
                  <Link
                    key={stall.id}
                    href={`/stalls/${stall.id}`}
                    className="pb-card flex items-center justify-between border border-stone-200 bg-white p-4 hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9EFEC] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                        <Store className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                          {stall.name}
                        </p>
                        <p className="type-caption text-slate-500 dark:text-slate-400">
                          {stall.isOpen ? 'Open' : 'Closed'} · From {formatRupiah(stall.startingFrom)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-400" />
                  </Link>
                ))}

                {searchResults.matchingItems.map(({ item, stall }) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedFood({ item, stall })}
                    className="pb-card flex w-full items-center justify-between border border-stone-200 bg-white p-4 text-left hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-4">
                      <MenuItemPhoto
                        name={item.name}
                        imageUrl={item.imageUrl}
                        className="h-12 w-12"
                        sizes="48px"
                      />
                      <div>
                        <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                          {item.name}
                        </p>
                        <p className="type-caption text-slate-500 dark:text-slate-400">
                          {stall.name} · {item.category}
                        </p>
                      </div>
                    </div>
                    <span className="type-label font-semibold text-[#111827] dark:text-[#F5B82E]">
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
                className="flex min-h-[56px] items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 transition duration-200 hover:brightness-95 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="type-caption font-medium uppercase tracking-wider">
                      Active Pickup · {ongoingOrders[0].status}
                    </p>
                    <p className="type-label">
                      {ongoingOrders[0].stallName} · {ongoingOrders[0].id}
                    </p>
                  </div>
                </div>
                <span className="type-caption font-medium">Track →</span>
              </Link>
            )}

            {/* Bite Streak Summary Card */}
            <Link
              href="/streak"
              className="block rounded-2xl border border-amber-200/80 bg-[#FBF0D9] p-4 transition duration-200 hover:brightness-[0.98] dark:border-amber-500/30 dark:bg-amber-500/15"
            >
              <div className="flex items-center justify-between">
                <div className="inline-flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-600 dark:text-[#F5B82E]" />
                  <h2 className="type-label text-[#111827] dark:text-[#FAF8F5]">
                    Bite Streak
                  </h2>
                </div>
                <span className="type-caption font-medium text-[#111827] dark:text-amber-300">
                  View streak →
                </span>
              </div>

              <p className="type-caption mt-2 font-medium text-slate-700 dark:text-slate-300">
                {completedOrders} completed orders · {progress.remaining} to your next reward
              </p>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-amber-200/80 dark:bg-slate-800">
                <div
                  className="progress-morph h-full rounded-full bg-[#111827] dark:bg-[#F5B82E]"
                  style={{ width: `${Math.max(8, progress.percent)}%` }}
                />
              </div>

              <div className="type-caption mt-2 flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span>Next at {progress.nextMilestone} orders: Free Iced Tea</span>
                {availableVouchers > 0 && (
                  <span className="rounded-full bg-[#111827] px-2.5 py-0.5 text-[11px] font-medium text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]">
                    {availableVouchers} Ready
                  </span>
                )}
              </div>
            </Link>

            {/* Campus Hero Banner */}
            <div className="rounded-2xl bg-[#F5B82E] p-6 text-[#111827]">
              <p className="type-caption font-medium tracking-widest uppercase text-[#111827]/80">
                A BITE AWAY FROM CLASS
              </p>
              <h2 className="type-heading mt-2 text-[#111827]">
                Good food.
                <br />
                Good mood.
              </h2>
              <p className="type-label mt-2 text-[#111827]/85">
                Your campus favourites, ready to pick up.
              </p>
            </div>

            {/* Categories Grid */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
                  Categories
                </h2>
                <Link
                  href="/categories"
                  className="type-label inline-flex min-h-[44px] items-center px-2 text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#F5B82E]"
                >
                  See all
                </Link>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {FOOD_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/categories?category=${encodeURIComponent(cat.id)}`}
                    className="flex min-h-[80px] flex-col items-center justify-center rounded-2xl border border-stone-200/70 bg-[#E4ECE9] px-2 py-3 text-center transition duration-200 hover:-translate-y-0.5 hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-800/90"
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {cat.emoji}
                    </span>
                    <span className="type-caption mt-1.5 font-medium text-[#111827] dark:text-[#FAF8F5]">
                      {cat.label}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Featured Stalls */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
                  Featured stalls
                </h2>
                <Link
                  href="/stalls"
                  className="type-label inline-flex min-h-[44px] items-center px-2 text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#F5B82E]"
                >
                  See all
                </Link>
              </div>

              {isLoadingStalls && stalls.length === 0 ? (
                <p className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  Loading stalls...
                </p>
              ) : stallsError && stalls.length === 0 ? (
                <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                  <p>{stallsError}</p>
                  <button type="button" onClick={() => void refreshStalls()} className="pb-btn-outline mt-4">
                    Try again
                  </button>
                </div>
              ) : stalls.length === 0 ? (
                <p className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  No stalls are available right now.
                </p>
              ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {stalls.map((stall) => (
                  <Link
                    key={stall.id}
                    href={`/stalls/${stall.id}`}
                    className="pb-card group flex items-center justify-between border border-stone-200/80 bg-white p-4 hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                        <Store className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="type-label text-[#111827] group-hover:text-amber-600 dark:text-[#FAF8F5] dark:group-hover:text-[#F5B82E]">
                            {stall.name}
                          </h3>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                            stall.isOpen
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-stone-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                          }`}>
                            {stall.isOpen ? 'Open' : 'Closed'}
                          </span>
                        </div>
                        <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
                          {stall.pickupLabel} · From {formatRupiah(stall.startingFrom)}
                        </p>
                        <p className="type-caption mt-1 inline-flex items-center gap-1 text-slate-400 dark:text-slate-500">
                          <MapPin className="h-3.5 w-3.5" />
                          <span>{stall.location}</span>
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 transition duration-200 group-hover:translate-x-0.5" />
                  </Link>
                ))}
              </div>
              )}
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
