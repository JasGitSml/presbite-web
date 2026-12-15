'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Heart, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { SEED_STALLS } from '@/data/seed';
import { formatRupiah } from '@/lib/format';

export default function FavoritesPage() {
  const { user, toggleFavorite } = useAuth();
  const favIds = user?.favorites ?? [];
  const favStalls = SEED_STALLS.filter((s) => favIds.includes(s.id));

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Your favorites"
          subtitle="Your quick campus shortcuts all in one place."
          backHref="/profile"
          backLabel="Back to profile"
        />

        {favStalls.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
              <Heart className="h-6 w-6" />
            </div>
            <h2 className="type-section mt-4 text-[#111827] dark:text-[#FAF8F5]">
              No saved stalls yet
            </h2>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Tap the heart icon on any campus stall to pin it here.
            </p>
            <Link href="/stalls" className="pb-btn-primary mt-6">
              Browse stalls
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {favStalls.map((stall) => (
              <div
                key={stall.id}
                className="pb-card flex items-center justify-between border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <Link href={`/stalls/${stall.id}`} className="flex flex-1 items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                    <Store className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                      {stall.name}
                    </p>
                    <p className="type-caption text-slate-500 dark:text-slate-400">
                      Open · From {formatRupiah(stall.startingFrom)}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(stall.id)}
                    aria-label={`Remove ${stall.name} from favorites`}
                    className="pb-icon-btn hover:bg-stone-100 dark:hover:bg-slate-800"
                  >
                    <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
                  </button>
                  <Link
                    href={`/stalls/${stall.id}`}
                    aria-label={`View ${stall.name}`}
                    className="pb-icon-btn text-slate-400 hover:text-[#111827] dark:hover:text-[#FAF8F5]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
