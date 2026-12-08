'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronRight, Heart, MapPin, Store } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { SEED_STALLS } from '@/data/seed';
import { formatRupiah } from '@/lib/format';

export default function StallsPage() {
  const { user, toggleFavorite } = useAuth();

  return (
    <AppShell>
      <div className="animate-fade-up space-y-5">
        <header className="flex items-center gap-3">
          <Link
            href="/home"
            aria-label="Back to home"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-slate-700 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Campus Stalls
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Participating Bite Streak pickup stalls
            </p>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {SEED_STALLS.map((stall) => {
            const isFav = user?.favorites.includes(stall.id) ?? false;
            return (
              <div
                key={stall.id}
                className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/stalls/${stall.id}`} className="flex flex-1 items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E4ECE9] text-slate-800 dark:bg-slate-800 dark:text-amber-400">
                      <Store className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                          {stall.name}
                        </h2>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                          Open
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {stall.pickupLabel} · From {formatRupiah(stall.startingFrom)}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {stall.tagline}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => void toggleFavorite(stall.id)}
                    aria-label={isFav ? `Remove ${stall.name} from favorites` : `Save ${stall.name} to favorites`}
                    className="rounded-xl p-2 text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-800"
                  >
                    <Heart
                      className={`h-4.5 w-4.5 ${
                        isFav ? 'fill-rose-500 text-rose-500' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {stall.location}
                  </span>
                  <Link
                    href={`/stalls/${stall.id}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 hover:text-amber-700 dark:text-amber-400"
                  >
                    View menu <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
