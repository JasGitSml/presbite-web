'use client';

import React from 'react';
import Link from 'next/link';
import { Moon, Sparkles, Sun } from 'lucide-react';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { getFirstName } from '@/lib/format';

export default function WelcomePage() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-between px-6 py-10">
        {/* Top Logo */}
        <div className="flex flex-col items-center pt-4 text-center">
          <PresbiteLogo size="lg" showWordmark={false} />
          <h1 className="mt-3 text-xl font-extrabold tracking-wide text-slate-900 dark:text-white">
            PRESBITE
          </h1>
        </div>

        {/* Hero Tagline Card */}
        <div className="my-8 space-y-6">
          <div className="rounded-3xl bg-[#F5B82E] p-6 text-slate-950 shadow-md">
            <p className="text-[11px] font-extrabold tracking-widest uppercase text-slate-900/80">
              A BITE AWAY FROM CLASS
            </p>
            <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-slate-950">
              Good food.
              <br />
              Good mood.
            </h2>
            <p className="mt-3 text-sm font-medium text-slate-900/85">
              Your campus favourites, ready to pick up.
            </p>
          </div>

          {user && (
            <Link
              href="/home"
              className="flex items-center justify-between rounded-2xl border border-amber-300 bg-[#FBF0D9] px-4 py-3 text-sm font-semibold text-slate-900 transition hover:brightness-95 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Signed in as {getFirstName(user.fullName)}
              </span>
              <span className="font-bold">Go to Home →</span>
            </Link>
          )}

          <div>
            <p className="text-base font-bold text-slate-900 dark:text-white">
              Your next bite starts here.
            </p>

            <div className="mt-4 flex flex-col gap-3">
              <Link
                href="/signup"
                className="flex w-full items-center justify-center rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
              >
                Get Started · Sign Up
              </Link>

              <Link
                href="/login"
                className="flex w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100/90 px-5 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-stone-200/80 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
              >
                Login
              </Link>
            </div>
          </div>
        </div>

        {/* Theme Toggle Footer */}
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-stone-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-700" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
