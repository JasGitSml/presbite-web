'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, Heart, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { SEED_STALLS } from '@/data/seed';
import { formatRupiah } from '@/lib/format';

export default function FavoritesPage() {
  const { user, toggleFavorite } = useAuth();
  const favIds = user?.favorites ?? [];
  const favStalls = SEED_STALLS.filter((s) => favIds.includes(s.id));

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/profile"
            aria-label="Back to profile"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Your favorites
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your quick campus shortcuts all in one place.
            </p>
          </div>
        </header>

        {favStalls.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <Heart className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600" />
            <h2 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
              No saved stalls yet
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tap the heart icon on any campus stall to pin it here.
            </p>
            <Link
              href="/stalls"
              className="mt-5 inline-flex rounded-2xl bg-[#111827] px-5 py-2.5 text-xs font-bold text-white dark:bg-[#F5B82E] dark:text-slate-950"
            >
              Browse stalls
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {favStalls.map((stall) => (
              <div
                key={stall.id}
                className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <Link href={`/stalls/${stall.id}`} className="flex flex-1 items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                    <Store className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {stall.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Open · From {formatRupiah(stall.startingFrom)}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(stall.id)}
                    aria-label={`Remove ${stall.name} from favorites`}
                    className="rounded-xl p-2 hover:bg-stone-100 dark:hover:bg-slate-800"
                  >
                    <Heart className="h-4.5 w-4.5 fill-rose-500 text-rose-500" />
                  </button>
                  <Link href={`/stalls/${stall.id}`} className="p-1 text-slate-400">
                    <ChevronRight className="h-4 w-4" />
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
