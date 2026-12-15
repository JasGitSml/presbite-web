'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  ChevronRight,
  CreditCard,
  Heart,
  HelpCircle,
  LogOut,
  Moon,
  ReceiptText,
  Settings,
  Sun,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, updatePreferences } = useAuth();
  const { clearCart } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const quickLinks = [
    { href: '/orders', label: 'My Orders', icon: ReceiptText },
    { href: '/profile/payments', label: 'Payment Methods', icon: CreditCard },
    { href: '/profile/favorites', label: 'Favorites', icon: Heart },
    { href: '/profile/settings', label: 'Settings', icon: Settings },
    { href: '/profile/help', label: 'Help & Support', icon: HelpCircle },
  ];

  const handleToggleNotifications = async () => {
    if (!user) return;
    const next = !user.notificationsEnabled;
    await updatePreferences({ notificationsEnabled: next });
    showToast({
      title: next ? 'Order updates enabled' : 'Order updates muted',
      description: next
        ? 'You will receive pickup alerts and Bite Streak notices.'
        : 'You can re-enable order notifications anytime.',
    });
  };

  const handleLogout = async () => {
    setLogoutConfirmOpen(false);
    await logout();
    clearCart();
    router.replace('/welcome');
  };

  return (
    <AppShell>
      <div className="animate-fade-up space-y-6">
        <header>
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            Profile
          </h1>
        </header>

        {/* Terracotta / Coral Persona Header Card matching prototype */}
        <section className="rounded-2xl bg-[#DF725B] p-6 text-white">
          <h2 className="type-heading text-white">
            {user?.fullName ?? 'Ashila Putri'}
          </h2>
          <p className="type-caption mt-1 text-white/90">
            {user?.email ?? 'ashila@campus.edu'}
          </p>
          <p className="type-label mt-4 text-white/95">
            Your next bite starts here.
          </p>
        </section>

        {/* Quick Links */}
        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {quickLinks.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`type-label flex min-h-[52px] items-center justify-between px-4 py-3 text-[#111827] transition duration-200 hover:bg-stone-50 dark:text-[#FAF8F5] dark:hover:bg-slate-800 ${
                  idx > 0 ? 'border-t border-stone-100 dark:border-slate-800' : ''
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-slate-600 dark:text-slate-400" />
                  <span>{item.label}</span>
                </span>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </Link>
            );
          })}
        </section>

        {/* Make it yours: Theme & Notifications */}
        <section className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="type-label font-semibold text-[#111827] dark:text-[#FAF8F5]">
            Make it yours
          </h3>

          <div className="mt-3 space-y-3">
            {/* Light/Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle Light or Dark mode"
              className="flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-3 transition duration-200 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800/70"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`relative h-6 w-11 rounded-full transition duration-200 ${
                    isDark ? 'bg-[#F5B82E]' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      isDark ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <span className="type-label text-[#111827] dark:text-[#FAF8F5]">
                  {isDark ? 'Dark mode' : 'Light mode'}
                </span>
              </div>
              {isDark ? (
                <Moon className="h-5 w-5 text-[#F5B82E]" />
              ) : (
                <Sun className="h-5 w-5 text-[#F5B82E]" />
              )}
            </button>

            {/* Order Updates Toggle */}
            <button
              type="button"
              onClick={handleToggleNotifications}
              role="switch"
              aria-checked={Boolean(user?.notificationsEnabled)}
              aria-label="Toggle order updates notifications"
              className="flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-stone-200 bg-stone-50/80 px-4 py-3 transition duration-200 hover:bg-stone-100 dark:border-slate-800 dark:bg-slate-800/70"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`relative h-6 w-11 rounded-full transition duration-200 ${
                    user?.notificationsEnabled ? 'bg-emerald-600' : 'bg-stone-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200 ${
                      user?.notificationsEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <span className="type-label text-[#111827] dark:text-[#FAF8F5]">
                  Order updates
                </span>
              </div>
              <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            </button>
          </div>
        </section>

        {/* Log out */}
        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="type-label flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 text-rose-700 transition duration-200 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <LogOut className="h-5 w-5" />
          <span>Log out</span>
        </button>
      </div>

      <ConfirmDialog
        open={logoutConfirmOpen}
        title="Log out of PRESBITE?"
        description="You can sign back in anytime with your campus email."
        confirmLabel="Log out"
        cancelLabel="Stay signed in"
        destructive
        onConfirm={handleLogout}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </AppShell>
  );
}
