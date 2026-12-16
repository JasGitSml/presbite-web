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
  const dashboardHref =
    user?.role === 'admin' ? '/admin' : user?.role === 'seller' ? '/seller' : '/home';
  const dashboardLabel =
    user?.role === 'admin'
      ? 'Go to Admin →'
      : user?.role === 'seller'
        ? 'Open Seller Dashboard →'
        : 'Go to Home →';

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto flex min-h-screen max-w-[393px] flex-col justify-between px-6 py-8">
        {/* Top Logo */}
        <div className="flex flex-col items-center pt-4 text-center">
          <PresbiteLogo size="lg" showWordmark={false} />
          <h1 className="type-section mt-4 tracking-wide text-[#111827] dark:text-[#FAF8F5]">
            PRESBITE
          </h1>
        </div>

        {/* Hero Tagline Card */}
        <div className="my-8 space-y-6">
          <div className="rounded-2xl bg-[#F5B82E] p-6 text-[#111827]">
            <p className="type-caption font-medium tracking-widest uppercase text-[#111827]/80">
              A BITE AWAY FROM CLASS
            </p>
            <h2 className="type-display mt-2 text-[#111827]">
              Good food.
              <br />
              Good mood.
            </h2>
            <p className="type-body mt-3 text-[#111827]/85">
              Your campus favourites, ready to pick up.
            </p>
          </div>

          {user && (
            <Link
              href={dashboardHref}
              className="type-label flex min-h-[48px] items-center justify-between rounded-2xl border border-amber-300 bg-[#FBF0D9] px-4 py-3 text-[#111827] transition duration-200 hover:brightness-95 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-600 dark:text-[#F5B82E]" />
                Signed in as {getFirstName(user.fullName)}
              </span>
              <span>{dashboardLabel}</span>
            </Link>
          )}

          <div>
            <p className="type-section text-[#111827] dark:text-[#FAF8F5]">
              Your next bite starts here.
            </p>

            <div className="mt-4 flex flex-col gap-4">
              <Link href="/signup" className="pb-btn-primary w-full">
                Get Started · Sign Up
              </Link>

              <Link
                href="/login"
                className="type-label flex min-h-[50px] w-full items-center justify-center rounded-2xl border border-stone-200 bg-stone-100/90 px-5 text-[#111827] transition duration-200 hover:bg-stone-200/80 dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5] dark:hover:bg-slate-700"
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
            className="type-caption inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-4 font-medium text-slate-700 transition duration-200 hover:bg-stone-200/60 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {isDark ? (
              <>
                <Sun className="h-5 w-5 text-[#F5B82E]" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-5 w-5 text-slate-700" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
