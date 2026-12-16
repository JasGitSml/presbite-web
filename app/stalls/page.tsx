'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronRight, Heart, MapPin, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
import { useAuth } from '@/context/AuthContext';
import { useStalls } from '@/context/StallsContext';
import { formatRupiah } from '@/lib/format';

export default function StallsPage() {
  const { user, toggleFavorite } = useAuth();
  const { stalls, isLoading, error, refreshStalls } = useStalls();

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Campus Stalls"
          subtitle="Participating Bite Streak pickup stalls"
          backHref="/home"
          backLabel="Back to home"
        />

        {isLoading && stalls.length === 0 ? (
          <p className="rounded-2xl border border-stone-200 bg-white p-6 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Loading stalls...
          </p>
        ) : error && stalls.length === 0 ? (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            <p>{error}</p>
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
          {stalls.map((stall) => {
            const isFav = user?.favorites.includes(stall.id) ?? false;
            return (
              <div
                key={stall.id}
                className="pb-card flex flex-col justify-between border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/stalls/${stall.id}`} className="flex flex-1 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E]">
                      <Store className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
                          {stall.name}
                        </h2>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          stall.isOpen
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                            : 'bg-stone-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                        }`}>
                          {stall.isOpen ? 'Open' : 'Closed'}
                        </span>
                      </div>
                      <p className="type-caption mt-0.5 font-medium text-slate-600 dark:text-slate-300">
                        {stall.pickupLabel} · From {formatRupiah(stall.startingFrom)}
                      </p>
                      <p className="type-caption mt-1.5 text-slate-500 dark:text-slate-400">
                        {stall.tagline}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => void toggleFavorite(stall.id)}
                    aria-label={isFav ? `Remove ${stall.name} from favorites` : `Save ${stall.name} to favorites`}
                    className="pb-icon-btn -mt-1 -mr-1 text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800"
                  >
                    <Heart
                      className={`h-6 w-6 ${
                        isFav ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-slate-800">
                  <span className="type-caption inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <MapPin className="h-4 w-4" />
                    {stall.location}
                  </span>
                  <Link
                    href={`/stalls/${stall.id}`}
                    className="type-caption inline-flex min-h-[44px] items-center gap-1 px-2 font-medium text-amber-600 hover:text-amber-700 dark:text-[#F5B82E]"
                  >
                    View menu <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </AppShell>
  );
}
