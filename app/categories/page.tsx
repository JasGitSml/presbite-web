'use client';

import React, { Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, UtensilsCrossed } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { FoodDetailModal } from '@/components/FoodDetailModal';
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
import { PageHeader } from '@/components/PageHeader';
import { useCart } from '@/context/CartContext';
import { useStalls } from '@/context/StallsContext';
import { useToast } from '@/context/ToastContext';
import { formatRupiah } from '@/lib/format';
import { FoodCategory, MenuItem, Stall } from '@/types';

const CATEGORY_TABS: FoodCategory[] = ['All', 'Rice', 'Noodles', 'Snacks', 'Drinks'];

function CategoriesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { stalls, isLoading, error, refreshStalls } = useStalls();
  const { showToast } = useToast();

  const initialCat = (searchParams.get('category') as FoodCategory) || 'All';
  const validInitial = CATEGORY_TABS.includes(initialCat) ? initialCat : 'All';

  const [activeCategory, setActiveCategory] = useState<FoodCategory>(validInitial);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<{ item: MenuItem; stall: Stall } | null>(
    null
  );

  const gridRef = useRef<HTMLDivElement>(null);
  const previousRects = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-layout-item]'));
    const nextRects = new Map<string, DOMRect>();
    cards.forEach((card) => {
      const key = card.dataset.layoutItem;
      if (!key) return;
      const next = card.getBoundingClientRect();
      const previous = previousRects.current.get(key);
      if (previous && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const dx = previous.left - next.left;
        const dy = previous.top - next.top;
        if (dx || dy) card.animate(
          [{ transform: `translate(${dx}px, ${dy}px)`, opacity: 0.82 }, { transform: 'translate(0, 0)', opacity: 1 }],
          { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' }
        );
      }
      nextRects.set(key, next);
    });
    previousRects.current = nextRects;
  }, [activeCategory, searchQuery]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list: Array<{ item: MenuItem; stall: Stall }> = [];
    for (const stall of stalls) {
      for (const item of stall.items) {
        const matchesCat = activeCategory === 'All' || item.category === activeCategory;
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          stall.name.toLowerCase().includes(q);
        if (matchesCat && matchesSearch) {
          list.push({ item, stall });
        }
      }
    }
    return list;
  }, [activeCategory, searchQuery, stalls]);

  const withViewTransition = (update: () => void) => {
    const doc = document as Document & { startViewTransition?: (callback: () => void) => unknown };
    if (doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      doc.startViewTransition(update);
    } else {
      update();
    }
  };

  const openFood = (item: MenuItem, stall: Stall) => {
    withViewTransition(() => setSelectedFood({ item, stall }));
  };
  const closeFood = () => withViewTransition(() => setSelectedFood(null));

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
    <div className="animate-fade-up space-y-6">
      <PageHeader title="Categories" backHref="/home" backLabel="Back to home" />

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search dishes in this category..."
          aria-label="Search dishes in this category"
          className="pb-input w-full border border-stone-200 bg-white pr-4 pl-12 text-[#111827] placeholder:text-slate-400 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5]"
        />
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => withViewTransition(() => setActiveCategory(cat))}
              style={{ viewTransitionName: active ? 'active-category' : undefined }}
              className={`type-label min-h-[44px] shrink-0 rounded-full px-5 transition duration-200 ${
                active
                  ? 'bg-[#F5B82E] text-[#111827]'
                  : 'border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results or Graceful Empty State */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <h2 className="type-section mt-4 text-[#111827] dark:text-[#FAF8F5]">
            {isLoading
              ? 'Loading the live menu...'
              : error
                ? 'Could not load the live menu'
                : activeCategory === 'Snacks'
                  ? 'No snacks available right now'
                  : `No ${activeCategory.toLowerCase()} items match right now`}
          </h2>
          <p className="type-caption mt-1.5 text-slate-500 dark:text-slate-400">
            {isLoading
              ? 'Menu items will appear here as soon as they load.'
              : error ?? 'Try another category for your next bite.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setActiveCategory('Rice');
                setSearchQuery('');
              }}
              className="pb-btn-primary"
            >
              Browse rice
            </button>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="pb-btn-outline"
              >
                Clear search
              </button>
            )}
            {error && (
              <button
                type="button"
                onClick={() => void refreshStalls()}
                className="pb-btn-outline"
              >
                Try loading again
              </button>
            )}
          </div>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-4 md:grid-cols-2">
          {filteredItems.map(({ item, stall }) => (
            <div
              key={item.id}
              data-layout-item={item.id}
              style={{ viewTransitionName: `food-${item.id.replace(/[^a-zA-Z0-9_-]/g, '-')}` }}
              onClick={() => openFood(item, stall)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openFood(item, stall);
                }
              }}
              className="pb-card animate-category-item flex cursor-pointer items-center justify-between gap-4 border border-stone-200/80 bg-white p-4 hover:border-[#F5B82E] dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-4">
                <MenuItemPhoto
                  name={item.name}
                  imageUrl={item.imageUrl}
                  className="h-14 w-14"
                  sizes="56px"
                />
                <div className="min-w-0">
                  <p className="type-label text-[#111827] dark:text-[#FAF8F5]">
                    {item.name}
                  </p>
                  <p className="type-caption text-slate-500 dark:text-slate-400">
                    {stall.name} · {item.category}
                  </p>
                  <p className="type-label mt-1 font-semibold text-amber-600 dark:text-[#F5B82E]">
                    {formatRupiah(item.price)}
                  </p>
                </div>
              </div>
              <span className="pb-icon-btn shrink-0 bg-[#111827] text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]">
                <Plus className="h-5 w-5" />
              </span>
            </div>
          ))}
        </div>
      )}

      <FoodDetailModal
        item={selectedFood?.item ?? null}
        stall={selectedFood?.stall ?? null}
        onClose={closeFood}
        onAdd={handleAddToCart}
      />
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-10 w-40 animate-pulse rounded-xl bg-stone-200 dark:bg-slate-800" />
            <div className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-slate-800" />
          </div>
        }
      >
        <CategoriesContent />
      </Suspense>
    </AppShell>
  );
}
