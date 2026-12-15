'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bell, Moon, Sun } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { PageHeader } from '@/components/PageHeader';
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
      <div className="animate-fade-up space-y-6">
        <PageHeader
          title="Settings"
          subtitle="Your app, your way."
          backHref="/profile"
          backLabel="Back to profile"
        />

        {/* Appearance */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="type-caption font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
            Appearance
          </h2>
          <button
            type="button"
            onClick={toggleTheme}
            className="type-label mt-3 flex min-h-[50px] w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-4 text-[#111827] transition duration-200 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800 dark:text-[#FAF8F5]"
          >
            <span>{isDark ? 'Dark mode' : 'Light mode'}</span>
            {isDark ? (
              <Moon className="h-5 w-5 text-[#F5B82E]" />
            ) : (
              <Sun className="h-5 w-5 text-[#F5B82E]" />
            )}
          </button>
          <p className="type-caption mt-2 text-slate-500 dark:text-slate-400">
            Theme preference is saved across sessions.
          </p>
        </section>

        {/* Notifications */}
        <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="type-caption font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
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
            className="type-label mt-3 flex min-h-[50px] w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50 px-4 text-[#111827] transition duration-200 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800 dark:text-[#FAF8F5]"
          >
            <span className="flex items-center gap-2.5">
              <Bell className="h-5 w-5 text-[#F5B82E]" />
              Order updates
            </span>
            <span
              className={`type-caption rounded-full px-3 py-0.5 font-medium ${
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
          className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <label
            htmlFor="settings-display-name"
            className="type-caption block font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400"
          >
            Display name
          </label>
          <input
            id="settings-display-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="pb-input mt-3 w-full border border-stone-200 bg-stone-50 px-4 text-[#111827] focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
          />
          <button
            type="submit"
            disabled={isSaving || !fullName.trim()}
            data-loading={isSaving ? 'true' : undefined}
            className="pb-btn-primary mt-4 w-full"
          >
            {isSaving ? 'Please wait...' : 'Save changes'}
          </button>
        </form>

        <Link href="/profile" className="pb-btn-outline w-full">
          Back to profile
        </Link>
      </div>
    </AppShell>
  );
}
