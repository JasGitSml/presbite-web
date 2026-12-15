'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { useTheme } from '@/context/ThemeContext';

interface AuthLayoutProps {
  backHref?: string;
  backLabel?: string;
  showHeaderLogo?: boolean;
  children: React.ReactNode;
}

export function AuthLayout({
  backHref = '/welcome',
  backLabel = 'Back',
  showHeaderLogo = true,
  children,
}: AuthLayoutProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto flex min-h-screen max-w-[393px] flex-col px-6 py-6">
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {backHref ? (
              <Link
                href={backHref}
                aria-label={backLabel}
                className="pb-icon-btn border border-stone-200 bg-white text-[#111827] hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:hover:bg-slate-800"
              >
                <ArrowLeft className="h-6 w-6" />
              </Link>
            ) : null}
            {showHeaderLogo && <PresbiteLogo size="sm" />}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="pb-icon-btn gap-1.5 border border-stone-200 bg-white px-3 text-[#111827] hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-5 w-5 text-[#F5B82E]" /> : <Moon className="h-5 w-5" />}
            <span className="type-caption hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </header>

        <main className="flex flex-1 flex-col">{children}</main>
      </div>
    </div>
  );
}
