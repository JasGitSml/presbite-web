'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Clock,
  Heart,
  MapPin,
  MessageSquare,
  Plus,
  ShoppingBag,
  Store,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useStalls } from '@/context/StallsContext';
import { useToast } from '@/context/ToastContext';
import { formatRupiah } from '@/lib/format';
import { MenuItem, Stall } from '@/types';

type StallTab = 'Menu' | 'Info' | 'Reviews';

function StallDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, toggleFavorite } = useAuth();
  const { addItem, itemCount, total, stallId: cartStallId } = useCart();
  const { stalls, isLoading, error, refreshStalls } = useStalls();
  const { showToast } = useToast();

  const stall = useMemo(
    () => stalls.find((s) => s.id === params.id),
    [params.id, stalls]
  );

  const [activeTab, setActiveTab] = useState<StallTab>('Menu');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const isFavorite = stall ? user?.favorites.includes(stall.id) ?? false : false;

  const handleAddToCart = (
    item: MenuItem,
    targetStall: Stall,
    quantity: number,
    notes: string
  ) => {
    const added = addItem(item, targetStall, quantity, notes);
    if (added) {
      showToast({
        title: 'Added to your cart',
        description: `${quantity}x ${item.name} · ${formatRupiah(item.price * quantity)}`,
        actionLabel: 'View cart',
        onAction: () => router.push('/cart'),
      });
    }
  };

  if (!stall) {
    return (
      <AppShell>
        <div className="space-y-4">
          <PageHeader title="Stall menu" backHref="/stalls" backLabel="Back to stalls" />
          <div
            role={error && !isLoading ? 'alert' : undefined}
            className="rounded-2xl border border-stone-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
              {isLoading ? 'Loading stall...' : error ?? 'This stall could not be found.'}
            </p>
            {!isLoading && error && (
              <button
                type="button"
                onClick={() => void refreshStalls()}
                className="pb-btn-outline mt-4"
              >
                Try again
              </button>
            )}
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title={stall.name}
          subtitle={`${stall.pickupLabel} · ${stall.prepTime}`}
          backHref="/home"
          backLabel="Back to home"
          rightSlot={
            <button
              type="button"
              onClick={() => {
                void toggleFavorite(stall.id);
                showToast({
                  title: isFavorite ? 'Removed from Favorites' : 'Saved to Favorites',
                  description: stall.name,
                  actionLabel: isFavorite ? undefined : 'View Favorites',
                  onAction: isFavorite ? undefined : () => router.push('/profile/favorites'),
                });
              }}
              aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
              className="pb-icon-btn border border-stone-200 bg-white text-slate-600 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <Heart
                className={`h-6 w-6 ${
                  isFavorite ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
            </button>
          }
        />

        {/* Stall Banner Card */}
        <div className="rounded-2xl bg-[#F5B82E] p-6 text-[#111827]">
          <div className="flex items-center justify-between">
            <span className="type-caption inline-flex items-center gap-1.5 rounded-full bg-[#111827]/10 px-3 py-1 font-medium uppercase">
              <Store className="h-4 w-4" />
              {stall.pickupLabel}
            </span>
            <span className={`type-caption rounded-full px-3 py-0.5 font-medium text-white ${
              stall.isOpen ? 'bg-emerald-900' : 'bg-slate-700'
            }`}>
              {stall.isOpen ? 'Open' : 'Closed'}
            </span>
          </div>
          <h2 className="type-heading mt-4 text-[#111827]">{stall.name}</h2>
          <p className="type-caption mt-1 font-medium text-[#111827]/80">
            From {formatRupiah(stall.startingFrom)} · {stall.prepTime}
          </p>
          <p className="type-label mt-2 text-[#111827]/85">
            {stall.tagline}
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 rounded-2xl border border-stone-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
          {(['Menu', 'Info', 'Reviews'] as StallTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`type-label min-h-[44px] rounded-xl transition duration-200 ${
                  active
                    ? 'bg-[#111827] text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]'
                    : 'text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'Menu' && (
          <section className="space-y-4">
            {stall.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="pb-card flex w-full items-center justify-between gap-4 border border-stone-200/80 bg-white p-4 text-left hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-4">
                  <MenuItemPhoto
                    name={item.name}
                    imageUrl={item.imageUrl}
                    className="h-16 w-16"
                    sizes="64px"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                        {item.name}
                      </h3>
                      {item.shortTag && (
                        <span className="rounded-full bg-[#FBF0D9] px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          {item.shortTag}
                        </span>
                      )}
                    </div>
                    <p className="type-caption mt-1 line-clamp-2 text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                    <p className="type-label mt-1.5 font-semibold text-amber-600 dark:text-[#F5B82E]">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </div>
                <span className="pb-icon-btn shrink-0 bg-[#111827] text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]">
                  <Plus className="h-5 w-5" />
                </span>
              </button>
            ))}
          </section>
        )}

        {activeTab === 'Info' && (
          <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="type-section text-[#111827] dark:text-[#FAF8F5]">
              About {stall.name}
            </h2>
            <p className="type-label text-slate-600 dark:text-slate-300">
              {stall.tagline}
            </p>
            <div className="space-y-3 pt-1">
              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-4 dark:bg-slate-800/70">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-[#F5B82E]" />
                <div>
                  <p className="type-label text-[#111827] dark:text-[#FAF8F5]">Opening Hours</p>
                  <p className="type-caption mt-0.5 text-slate-600 dark:text-slate-300">{stall.hours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-4 dark:bg-slate-800/70">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-[#F5B82E]" />
                <div>
                  <p className="type-label text-[#111827] dark:text-[#FAF8F5]">Pickup Location</p>
                  <p className="type-caption mt-0.5 text-slate-600 dark:text-slate-300">
                    {stall.pickupLabel} · {stall.location}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'Reviews' && (
          <section className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h2 className="type-section mt-4 text-[#111827] dark:text-[#FAF8F5]">
              No reviews to show yet
            </h2>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Be the first student to pick up a meal and share your bite notes.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('Menu')}
              className="pb-btn-primary mt-6"
            >
              Browse menu
            </button>
          </section>
        )}

        {/* Floating View Cart Pill when cart has items */}
        {itemCount > 0 && cartStallId === stall.id && (
          <Link
            href="/cart"
            className="pb-btn-primary w-full justify-between"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              View cart ({itemCount} item{itemCount === 1 ? '' : 's'})
            </span>
            <span>{formatRupiah(total)}</span>
          </Link>
        )}
      </div>

      <FoodDetailModal
        item={selectedItem}
        stall={stall}
        onClose={() => setSelectedItem(null)}
        onAdd={handleAddToCart}
      />
    </AppShell>
  );
}

export default function StallDetailPageWithSuspense() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[393px] space-y-4 px-6 py-6">
          <div className="h-11 w-40 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
          <div className="h-36 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
          <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
        </div>
      }
    >
      <StallDetailPage />
    </Suspense>
  );
}
