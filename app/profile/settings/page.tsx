'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bell, Moon, Sun } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';

export default function SettingsPage() {
  const { user, updatePreferences } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    setIsSaving(true);
    await updatePreferences({ fullName: fullName.trim() });
    setIsSaving(false);
    showToast({ title: 'Profile updated', description: `Display name set to ${fullName.trim()}` });
  };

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
              Settings
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Your app, your way.
            </p>
          </div>
        </header>

        {/* Appearance */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Appearance
          </h2>
          <button
            type="button"
            onClick={toggleTheme}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-bold text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          >
            <span>{isDark ? 'Dark mode' : 'Light mode'}</span>
            {isDark ? (
              <Moon className="h-4 w-4 text-amber-400" />
            ) : (
              <Sun className="h-4 w-4 text-amber-500" />
            )}
          </button>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Theme preference is saved across sessions.
          </p>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Notifications
          </h2>
          <button
            type="button"
            onClick={async () => {
              const next = !user?.notificationsEnabled;
              await updatePreferences({ notificationsEnabled: next });
              showToast({
                title: next ? 'Order updates enabled' : 'Order updates disabled',
              });
            }}
            className="mt-3 flex w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-bold text-slate-900 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
          >
            <span className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 text-amber-500" />
              Order updates
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                user?.notificationsEnabled
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                  : 'bg-stone-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              {user?.notificationsEnabled ? 'On' : 'Off'}
            </span>
          </button>
        </section>

        {/* Account Name */}
        <form
          onSubmit={handleSaveName}
          className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="text-xs font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Display name
          </h2>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-3 w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-amber-400 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={isSaving || !fullName.trim()}
            className="mt-3 rounded-xl bg-[#111827] px-4 py-2 text-xs font-bold text-white disabled:opacity-60 dark:bg-[#F5B82E] dark:text-slate-950"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        <Link
          href="/profile"
          className="flex w-full items-center justify-center rounded-2xl border border-stone-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-white"
        >
          Back to profile
        </Link>
      </div>
    </AppShell>
  );
}
