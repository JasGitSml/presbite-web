'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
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
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { SEED_STALLS } from '@/data/seed';
import { formatRupiah } from '@/lib/format';
import { MenuItem, Stall } from '@/types';

type StallTab = 'Menu' | 'Info' | 'Reviews';

function StallDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, toggleFavorite } = useAuth();
  const { addItem, itemCount, total, stallId: cartStallId } = useCart();
  const { showToast } = useToast();

  const stall = useMemo(
    () => SEED_STALLS.find((s) => s.id === params.id) ?? SEED_STALLS[0],
    [params.id]
  );

  const [activeTab, setActiveTab] = useState<StallTab>('Menu');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const isFavorite = user?.favorites.includes(stall.id) ?? false;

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

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/home"
            aria-label="Back to home"
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>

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
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-600 transition hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
          >
            <Heart
              className={`h-4.5 w-4.5 ${
                isFavorite ? 'fill-rose-500 text-rose-500' : ''
              }`}
            />
          </button>
        </div>

        {/* Stall Banner Card */}
        <div className="rounded-3xl bg-[#F5B82E] p-5 text-slate-950 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/10 px-3 py-1 text-[11px] font-extrabold uppercase">
              <Store className="h-3.5 w-3.5" />
              {stall.pickupLabel}
            </span>
            <span className="rounded-full bg-emerald-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
              Open
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight">{stall.name}</h1>
          <p className="mt-1 text-xs font-semibold text-slate-900/80">
            From {formatRupiah(stall.startingFrom)} · {stall.prepTime}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-900/85">
            {stall.tagline}
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 rounded-2xl border border-stone-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {(['Menu', 'Info', 'Reviews'] as StallTab[]).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-[#111827] text-white dark:bg-[#F5B82E] dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'Menu' && (
          <section className="space-y-3">
            {stall.items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedItem(item)}
                className="flex w-full items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 text-left shadow-xs transition hover:border-amber-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-3.5">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-3xl dark:bg-slate-800">
                    <span aria-hidden="true">{item.emoji}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {item.name}
                      </h2>
                      {item.shortTag && (
                        <span className="rounded-full bg-[#FBF0D9] px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          {item.shortTag}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {item.description}
                    </p>
                    <p className="mt-1.5 text-sm font-extrabold text-amber-600 dark:text-amber-400">
                      {formatRupiah(item.price)}
                    </p>
                  </div>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#111827] text-white dark:bg-[#F5B82E] dark:text-slate-950">
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            ))}
          </section>
        )}

        {activeTab === 'Info' && (
          <section className="space-y-3 rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              About {stall.name}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {stall.tagline}
            </p>
            <div className="space-y-3 pt-2 text-xs">
              <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-3 dark:bg-slate-800/70">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Opening Hours</p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">{stall.hours}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-stone-50 p-3 dark:bg-slate-800/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Pickup Location</p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    {stall.pickupLabel} · {stall.location}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'Reviews' && (
          <section className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-slate-600 dark:bg-slate-800 dark:text-amber-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-sm font-extrabold text-slate-900 dark:text-white">
              No reviews to show yet
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Be the first student to pick up a meal and share your bite notes.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('Menu')}
              className="mt-4 rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Browse menu
            </button>
          </section>
        )}

        {/* Floating View Cart Pill when cart has items */}
        {itemCount > 0 && cartStallId === stall.id && (
          <Link
            href="/cart"
            className="flex items-center justify-between rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950"
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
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
        <div className="rounded-3xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            Loading stall details...
          </p>
        </div>
      }
    >
      <StallDetailPage />
    </Suspense>
  );
}
