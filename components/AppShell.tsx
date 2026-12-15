'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Flame,
  Home,
  Moon,
  ReceiptText,
  ShoppingBag,
  Sun,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useOrders } from '@/context/OrdersContext';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';

interface AppShellProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  hideBottomNav?: boolean;
}

export function AppShell({
  children,
  requireAuth = true,
  hideBottomNav = false,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { itemCount, stallName, pendingConflict, replaceCartWithPending, dismissConflict } =
    useCart();
  const { ongoingOrders } = useOrders();
  const { isDark, toggleTheme } = useTheme();
  const { showToast } = useToast();

  useEffect(() => {
    if (requireAuth && !isLoading && !user) {
      router.replace('/welcome');
    }
  }, [requireAuth, isLoading, user, router]);

  useEffect(() => {
    if (!isLoading && user && user.role !== 'user') {
      router.replace(user.role === 'admin' ? '/admin' : '/seller');
    }
  }, [isLoading, user, router]);

  if (requireAuth && (isLoading || !user || user.role !== 'user')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F5] dark:bg-[#0B1120]">
        <div className="flex flex-col items-center gap-4">
          <PresbiteLogo size="md" showWordmark={false} />
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#F5B82E] border-t-transparent" />
          <p className="type-caption text-slate-500 dark:text-slate-400">
            Loading PRESBITE...
          </p>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { href: '/home', label: 'Home', icon: Home },
    {
      href: '/orders',
      label: 'Orders',
      icon: ReceiptText,
      badge: ongoingOrders.length > 0 ? ongoingOrders.length : undefined,
    },
    {
      href: '/cart',
      label: 'Cart',
      icon: ShoppingBag,
      badge: itemCount > 0 ? itemCount : undefined,
    },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  const desktopExtraNav: Array<{
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { href: '/categories', label: 'Categories', icon: UtensilsCrossed },
    { href: '/streak', label: 'Bite Streak', icon: Flame },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== '/home' && pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto flex min-h-screen max-w-6xl">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200/80 bg-white/75 px-4 py-6 backdrop-blur md:flex dark:border-slate-800 dark:bg-slate-900/60">
          <Link href="/home" className="mb-6 flex min-h-[44px] items-center px-2">
            <PresbiteLogo size="md" />
          </Link>

          <nav aria-label="Main navigation" className="flex flex-1 flex-col gap-2">
            {[...navItems.slice(0, 1), ...desktopExtraNav, ...navItems.slice(1)].map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`type-label flex min-h-[44px] items-center justify-between rounded-2xl px-4 py-2.5 transition duration-200 ${
                    active
                      ? 'bg-[#F5B82E] text-[#111827]'
                      : 'text-slate-600 hover:bg-stone-100 hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-[#FAF8F5]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-6 w-6 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className={`type-caption rounded-full px-2 py-0.5 font-medium ${
                        active
                          ? 'bg-[#111827] text-[#FAF8F5]'
                          : 'bg-[#FBF0D9] text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {user && (
            <div className="mt-4 space-y-4 border-t border-stone-200/80 pt-4 dark:border-slate-800">
              <Link
                href="/streak"
                className="block rounded-2xl bg-[#FBF0D9] p-4 transition duration-200 hover:brightness-95 dark:bg-amber-500/15"
              >
                <p className="type-caption font-medium tracking-wide text-amber-800 uppercase dark:text-amber-300">
                  Bite Streak
                </p>
                <p className="type-label mt-1 text-[#111827] dark:text-[#FAF8F5]">
                  {user.completedOrders} completed orders
                </p>
                <p className="type-caption text-slate-600 dark:text-slate-400">
                  {user.availableVouchers} voucher{user.availableVouchers === 1 ? '' : 's'} available
                </p>
              </Link>

              <button
                type="button"
                onClick={toggleTheme}
                className="type-label flex min-h-[44px] w-full items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-2.5 text-[#111827] transition duration-200 hover:bg-stone-50 dark:border-slate-800 dark:bg-slate-800 dark:text-[#FAF8F5] dark:hover:bg-slate-700"
              >
                <span>{isDark ? 'Dark mode' : 'Light mode'}</span>
                {isDark ? (
                  <Moon className="h-5 w-5 text-[#F5B82E]" />
                ) : (
                  <Sun className="h-5 w-5 text-[#F5B82E]" />
                )}
              </button>
            </div>
          )}
        </aside>

        {/* Main Content Area: 393px mobile viewport with 24px screen padding */}
        <div className="flex min-w-0 flex-1 flex-col">
          <main
            className={`mx-auto w-full max-w-[393px] flex-1 px-6 pt-6 md:max-w-3xl md:px-8 md:py-8 ${
              hideBottomNav ? 'pb-8' : 'pb-28 md:pb-10'
            }`}
          >
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      {!hideBottomNav && (
        <nav
          aria-label="Mobile bottom navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-stone-200/90 bg-white/95 backdrop-blur md:hidden dark:border-slate-800 dark:bg-[#0B1120]/95"
        >
          <div className="mx-auto grid max-w-[393px] grid-cols-4 px-4 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`type-caption relative flex min-h-[52px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-2xl py-1 font-medium transition duration-200 ${
                    active
                      ? 'text-[#111827] dark:text-[#F5B82E]'
                      : 'text-slate-500 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]'
                  }`}
                >
                  <span
                    className={`relative flex h-8 w-12 items-center justify-center rounded-full transition duration-200 ${
                      active ? 'bg-[#FBF0D9] dark:bg-amber-500/20' : ''
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    {item.badge ? (
                      <span className="absolute -top-0.5 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#111827] px-1 text-[10px] font-medium text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]">
                        {item.badge}
                      </span>
                    ) : null}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Cart Stall Conflict Modal */}
      <ConfirmDialog
        open={Boolean(pendingConflict)}
        title="Start a new cart?"
        description={
          pendingConflict
            ? `Your cart currently has items from ${stallName}. Replace it with ${pendingConflict.item.name} from ${pendingConflict.stall.name}?`
            : ''
        }
        confirmLabel="Replace cart"
        cancelLabel="Keep current cart"
        onConfirm={() => {
          const addedName = pendingConflict?.item.name;
          replaceCartWithPending();
          showToast({
            title: 'Added to your cart',
            description: addedName ? `${addedName} is ready for pickup.` : undefined,
            actionLabel: 'View cart',
            onAction: () => router.push('/cart'),
          });
        }}
        onCancel={dismissConflict}
      />
    </div>
  );
}
