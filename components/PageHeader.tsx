'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  eyebrow,
  backHref,
  onBack,
  backLabel = 'Go back',
  rightSlot,
}: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-4">
        {backHref ? (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="pb-icon-btn shrink-0 border border-stone-200 bg-white text-[#111827] hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-6 w-6" />
          </Link>
        ) : onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="pb-icon-btn shrink-0 border border-stone-200 bg-white text-[#111827] hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-900 dark:text-[#FAF8F5] dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-6 w-6" />
          </button>
        ) : null}

        <div className="min-w-0">
          {eyebrow && (
            <p className="type-caption uppercase tracking-widest text-slate-500 dark:text-slate-400">
              {eyebrow}
            </p>
          )}
          <h1 className="type-heading truncate text-[#111827] dark:text-[#FAF8F5]">
            {title}
          </h1>
          {subtitle && (
            <p className="type-caption mt-0.5 text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
    </header>
  );
}
