'use client';

import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ImagePlus,
  Pencil,
  Plus,
  Store,
  Trash2,
  Utensils,
  Wallet,
} from 'lucide-react';
import { PanelSignOutButton } from '@/components/PanelSignOutButton';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
import { useToast } from '@/context/ToastContext';
import { formatRupiah } from '@/lib/format';
import {
  SellerDashboardData,
  SellerMenuItem,
  SellerMenuItemInput,
  SellerOrder,
} from '@/types';

const CATEGORIES: SellerMenuItemInput['category'][] = ['Rice', 'Noodles', 'Snacks', 'Drinks'];

function emptyMenuForm(): SellerMenuItemInput {
  return {
    name: '',
    category: 'Rice',
    price: 10000,
    description: '',
    prepMinutes: 8,
    emoji: '🍽️',
    isAvailable: true,
  };
}

function orderStatusLabel(status: SellerOrder['status']): string {
  if (status === 'Ready') return 'Ready for pickup';
  if (status === 'Completed') return 'Completed';
  return 'Preparing';
}

function orderStatusClass(status: SellerOrder['status']): string {
  if (status === 'Completed') {
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300';
  }
  if (status === 'Ready') {
    return 'bg-[#FBF0D9] text-amber-800 dark:bg-amber-500/20 dark:text-amber-300';
  }
  return 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300';
}

function formatOrderTime(value: string): string {
  return new Date(value).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
}

export default function SellerDashboard({
  initialData,
}: {
  initialData: SellerDashboardData;
}) {
  const { showToast } = useToast();
  const [dashboard, setDashboard] = useState(initialData);
  const [refreshError, setRefreshError] = useState('');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [menuForm, setMenuForm] = useState<SellerMenuItemInput>(emptyMenuForm);
  const [menuImageFile, setMenuImageFile] = useState<File | null>(null);
  const [menuImageUrl, setMenuImageUrl] = useState<string | null>(null);
  const [menuImagePreview, setMenuImagePreview] = useState<string | null>(null);
  const [menuError, setMenuError] = useState('');
  const [isSavingMenu, setIsSavingMenu] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [isUpdatingStall, setIsUpdatingStall] = useState(false);
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >('default');
  const seenOrderIds = useRef(new Set(initialData.recentOrders.map((order) => order.id)));
  const menuEditorRef = useRef<HTMLFormElement>(null);
  const menuNameInputRef = useRef<HTMLInputElement>(null);
  const menuImageInputRef = useRef<HTMLInputElement>(null);

  const notifyNewOrder = useCallback(
    (order: SellerOrder) => {
      const orderLabel = order.orderCode ?? order.id;
      showToast({
        title: 'New order received',
        description: `${orderLabel} · ${order.customerName}`,
        variant: 'info',
      });
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        Notification.permission === 'granted' &&
        document.visibilityState === 'hidden'
      ) {
        new Notification('New PRESBITE order', {
          body: `${orderLabel} from ${order.customerName}`,
        });
      }
    },
    [showToast]
  );

  const refreshDashboard = useCallback(
    async (notifyNewOrders = true) => {
      try {
        const response = await fetch('/api/seller/dashboard', { cache: 'no-store' });
        const data = (await response.json()) as {
          dashboard?: SellerDashboardData;
          error?: string;
        };
        if (!response.ok || !data.dashboard) {
          throw new Error(data.error ?? 'Could not refresh the seller dashboard.');
        }

        const nextDashboard = data.dashboard;
        const newOrders = nextDashboard.recentOrders.filter(
          (order) => !seenOrderIds.current.has(order.id)
        );
        for (const order of nextDashboard.recentOrders) {
          seenOrderIds.current.add(order.id);
        }
        setDashboard(nextDashboard);
        setRefreshError('');
        if (notifyNewOrders) {
          for (const order of newOrders) notifyNewOrder(order);
        }
      } catch (error) {
        setRefreshError(
          error instanceof Error ? error.message : 'Could not refresh the seller dashboard.'
        );
      }
    },
    [notifyNewOrder]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refreshDashboard();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [refreshDashboard]);

  useEffect(() => {
    if ('Notification' in window) {
      setBrowserNotificationPermission(Notification.permission);
    } else {
      setBrowserNotificationPermission('unsupported');
    }
  }, []);

  useEffect(() => {
    if (!menuImageFile) {
      setMenuImagePreview(menuImageUrl);
      return;
    }

    const previewUrl = URL.createObjectURL(menuImageFile);
    setMenuImagePreview(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [menuImageFile, menuImageUrl]);

  const enableBrowserNotifications = async () => {
    if (!('Notification' in window)) {
      setBrowserNotificationPermission('unsupported');
      return;
    }
    const permission = await Notification.requestPermission();
    setBrowserNotificationPermission(permission);
    if (permission === 'granted') {
      showToast({ title: 'Browser alerts enabled', description: 'New orders can alert you in the background.' });
    } else {
      showToast({
        title: 'Browser alerts not enabled',
        description: 'New orders will still appear in the dashboard while it is open.',
        variant: 'info',
      });
    }
  };

  const saveMenuItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMenuError('');
    if (!menuImageFile && !menuImageUrl) {
      setMenuError('Choose a photo for this menu item before saving.');
      return;
    }
    setIsSavingMenu(true);
    try {
      const endpoint = editingItemId
        ? `/api/seller/menu/${encodeURIComponent(editingItemId)}`
        : '/api/seller/menu';
      const formData = new FormData();
      formData.set('name', menuForm.name);
      formData.set('category', menuForm.category);
      formData.set('price', String(menuForm.price));
      formData.set('description', menuForm.description);
      formData.set('prepMinutes', String(menuForm.prepMinutes));
      formData.set('isAvailable', String(menuForm.isAvailable));
      if (menuImageFile) formData.set('image', menuImageFile);
      const response = await fetch(endpoint, {
        method: editingItemId ? 'PATCH' : 'POST',
        body: formData,
      });
      const data = (await response.json()) as {
        item?: SellerMenuItem;
        error?: string;
        warning?: string;
      };
      if (!response.ok || !data.item) {
        throw new Error(data.error ?? 'Could not save this menu item.');
      }
      showToast({
        title: editingItemId ? 'Menu item updated' : 'Menu item created',
        description: data.item.name,
      });
      if (data.warning) {
        showToast({
          title: 'Menu photo saved with a warning',
          description: data.warning,
          variant: 'info',
        });
      }
      setEditingItemId(null);
      setMenuForm(emptyMenuForm());
      setMenuImageFile(null);
      setMenuImageUrl(null);
      if (menuImageInputRef.current) menuImageInputRef.current.value = '';
      await refreshDashboard();
    } catch (error) {
      setMenuError(error instanceof Error ? error.message : 'Could not save this menu item.');
    } finally {
      setIsSavingMenu(false);
    }
  };

  const startEditing = (item: SellerMenuItem) => {
    setEditingItemId(item.id);
    setMenuForm({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      prepMinutes: item.prepMinutes,
      emoji: item.emoji,
      isAvailable: item.isAvailable,
    });
    setMenuImageFile(null);
    setMenuImageUrl(item.imageUrl ?? null);
    if (menuImageInputRef.current) menuImageInputRef.current.value = '';
    setMenuError('');
    window.requestAnimationFrame(() => {
      menuEditorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      menuNameInputRef.current?.focus({ preventScroll: true });
    });
  };

  const deleteMenuItem = async (item: SellerMenuItem) => {
    if (!window.confirm(`Delete "${item.name}" from your menu? Past order records will be kept.`)) {
      return;
    }
    setDeletingItemId(item.id);
    try {
      const response = await fetch(`/api/seller/menu/${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const data = (await response.json()) as { error?: string; warning?: string };
      if (!response.ok) throw new Error(data.error ?? 'Could not delete this menu item.');
      showToast({ title: 'Menu item deleted', description: item.name });
      if (data.warning) {
        showToast({
          title: 'Menu photo cleanup warning',
          description: data.warning,
          variant: 'info',
        });
      }
      if (editingItemId === item.id) {
        setEditingItemId(null);
        setMenuForm(emptyMenuForm());
        setMenuImageFile(null);
        setMenuImageUrl(null);
      }
      await refreshDashboard();
    } catch (error) {
      showToast({
        title: 'Could not delete menu item',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setDeletingItemId(null);
    }
  };

  const toggleMenuAvailability = async (item: SellerMenuItem) => {
    try {
      const response = await fetch(`/api/seller/menu/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: item.name,
          category: item.category,
          price: item.price,
          description: item.description,
          prepMinutes: item.prepMinutes,
          emoji: item.emoji,
          isAvailable: !item.isAvailable,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Could not update item availability.');
      showToast({
        title: item.isAvailable ? 'Item hidden from buyers' : 'Item available to buyers',
        description: item.name,
      });
      await refreshDashboard();
    } catch (error) {
      showToast({
        title: 'Could not update availability',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'error',
      });
    }
  };

  const updateOrderStatus = async (order: SellerOrder) => {
    const status = order.status === 'Preparing' ? 'Ready' : 'Completed';
    setUpdatingOrderId(order.id);
    try {
      const response = await fetch(`/api/seller/orders/${encodeURIComponent(order.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Could not update this order.');
      showToast({
        title: status === 'Ready' ? 'Order ready for pickup' : 'Order marked completed',
        description: order.orderCode ?? order.id,
      });
      await refreshDashboard(true);
    } catch (error) {
      showToast({
        title: 'Could not update order',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const toggleStallStatus = async () => {
    if (!dashboard.stall) return;
    const isOpen = !dashboard.stall.isOpen;
    setIsUpdatingStall(true);
    try {
      const response = await fetch('/api/seller/stall', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isOpen }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Could not update stall availability.');
      showToast({
        title: isOpen ? 'Stall is open' : 'Stall is closed',
        description: isOpen ? 'Buyers can place orders.' : 'New orders are paused.',
      });
      await refreshDashboard();
    } catch (error) {
      showToast({
        title: 'Could not update stall status',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'error',
      });
    } finally {
      setIsUpdatingStall(false);
    }
  };

  const activeOrders = dashboard.recentOrders.filter((order) => order.status !== 'Completed');
  const completedOrders = dashboard.recentOrders.filter((order) => order.status === 'Completed');
  const stats = [
    { label: 'Orders', value: dashboard.orders.toLocaleString('id-ID'), icon: ClipboardList },
    { label: 'Revenue', value: formatRupiah(dashboard.revenue), icon: Wallet },
    { label: 'Menu items', value: dashboard.menuItems.toLocaleString('id-ID'), icon: Utensils },
  ];

  return (
    <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 text-[#111827] sm:px-6 md:px-10 md:py-8 dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/welcome"
              aria-label="Go to PRESBITE welcome page"
              className="shrink-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B82E]"
            >
              <PresbiteLogo size="md" showWordmark={false} />
            </Link>
            <div>
              <p className="type-caption font-medium tracking-widest text-amber-700 uppercase dark:text-[#F5B82E]">
                PRESBITE · SELLER STUDIO
              </p>
              <h1 className="type-heading mt-1">{dashboard.stall?.name ?? 'Seller dashboard'}</h1>
              <p className="type-label mt-1 text-slate-500 dark:text-slate-400">
                Manage your menu, stall availability, and orders.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="type-caption rounded-full bg-emerald-100 px-4 py-2 font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
              SELLER PANEL
            </span>
            <PanelSignOutButton />
          </div>
        </header>

        {refreshError && (
          <div
            role="status"
            className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
          >
            Live updates unavailable: {refreshError}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between">
                <span className="type-label text-slate-500 dark:text-slate-400">{label}</span>
                <span className="rounded-2xl bg-[#FBF0D9] p-3 text-amber-800 dark:bg-amber-500/15 dark:text-[#F5B82E]">
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <p className="type-heading mt-4">{value}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="type-section">Orders</h2>
                <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                  New orders appear automatically while this dashboard is open.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="type-caption rounded-full bg-sky-100 px-3 py-2 font-medium text-sky-800 dark:bg-sky-500/15 dark:text-sky-200">
                  {activeOrders.length} active
                </span>
                {browserNotificationPermission === 'default' && (
                  <button
                    type="button"
                    onClick={() => void enableBrowserNotifications()}
                    className="type-caption inline-flex min-h-10 items-center gap-2 rounded-xl border border-stone-200 px-3 font-medium hover:bg-stone-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <Bell className="h-4 w-4" />
                    Enable alerts
                  </button>
                )}
                {browserNotificationPermission === 'granted' && (
                  <span className="type-caption inline-flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                    <Bell className="h-4 w-4" />
                    Browser alerts on
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {activeOrders.length ? (
                activeOrders.map((order) => (
                  <article
                    key={order.id}
                    className="rounded-2xl border border-stone-200 p-4 dark:border-slate-700"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="type-label font-semibold">
                          {order.orderCode ?? order.id} · {order.customerName}
                        </p>
                        <p className="type-caption mt-1 inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock3 className="h-4 w-4" />
                          {formatOrderTime(order.createdAt)}
                        </p>
                      </div>
                      <span className={`type-caption rounded-full px-3 py-1 font-medium ${orderStatusClass(order.status)}`}>
                        {orderStatusLabel(order.status)}
                      </span>
                    </div>
                    <div className="mt-4 space-y-2 border-t border-stone-100 pt-3 dark:border-slate-800">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between gap-3 text-sm">
                          <div>
                            <span className="font-medium">{item.quantity}× {item.name}</span>
                            {item.notes && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">{item.notes}</p>
                            )}
                          </div>
                          <span>{formatRupiah(item.unitPrice * item.quantity)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between border-t border-stone-100 pt-2 text-sm font-semibold dark:border-slate-800">
                        <span>{order.paymentMethod}</span>
                        <span>{formatRupiah(order.totalAmount)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={updatingOrderId === order.id}
                      onClick={() => void updateOrderStatus(order)}
                      className="pb-btn-primary mt-4 w-full"
                    >
                      {updatingOrderId === order.id
                        ? 'Updating order...'
                        : order.status === 'Preparing'
                          ? 'Mark ready for pickup'
                          : 'Mark picked up · Complete order'}
                    </button>
                  </article>
                ))
              ) : (
                <p className="type-label rounded-2xl bg-stone-50 py-8 text-center text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  No active orders.
                </p>
              )}
            </div>

            {completedOrders.length > 0 && (
              <details className="mt-5">
                <summary className="type-label cursor-pointer font-medium text-slate-600 dark:text-slate-300">
                  Recently completed ({completedOrders.length})
                </summary>
                <div className="mt-3 divide-y divide-stone-100 dark:divide-slate-800">
                  {completedOrders.map((order) => (
                    <div key={order.id} className="flex flex-wrap justify-between gap-2 py-3">
                      <span className="type-caption">
                        {order.orderCode ?? order.id} · {order.customerName}
                      </span>
                      <span className="type-caption text-slate-500">
                        {formatRupiah(order.totalAmount)}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
          </div>

          <aside className="rounded-2xl bg-[#111827] p-6 text-[#FAF8F5] dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="type-caption font-medium tracking-widest text-[#F5B82E] uppercase">
                  Your stall
                </p>
                <h2 className="type-section mt-2">{dashboard.stall?.name ?? 'Stall profile'}</h2>
                <p className="type-label mt-2 text-slate-300">
                  {dashboard.stall?.location ?? 'Location not set'}
                </p>
              </div>
              <Store className="h-6 w-6 text-[#F5B82E]" />
            </div>
            <p className="type-label mt-4 font-semibold">
              {dashboard.stall?.isOpen ? 'Currently open' : 'Currently closed'}
            </p>
            <button
              type="button"
              disabled={isUpdatingStall || !dashboard.stall}
              onClick={() => void toggleStallStatus()}
              className="type-label mt-4 min-h-11 w-full rounded-xl bg-white px-4 font-semibold text-[#111827] transition hover:bg-[#FBF0D9] disabled:opacity-60"
            >
              {isUpdatingStall
                ? 'Updating...'
                : dashboard.stall?.isOpen
                  ? 'Close stall to new orders'
                  : 'Open stall for orders'}
            </button>
            <p className="type-caption mt-4 text-slate-300">
              Closing the stall hides it from new ordering; existing orders remain available here.
            </p>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <form
            ref={menuEditorRef}
            onSubmit={(event) => void saveMenuItem(event)}
            className="h-fit rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-3">
              {editingItemId ? <Pencil className="h-5 w-5 text-amber-600" /> : <Plus className="h-5 w-5 text-amber-600" />}
              <h2 className="type-section">{editingItemId ? 'Edit menu item' : 'Add menu item'}</h2>
            </div>
            <div className="mt-5 space-y-4">
              <label className="type-label block">
                Name
                <input
                  ref={menuNameInputRef}
                  required
                  maxLength={80}
                  value={menuForm.name}
                  onChange={(event) => setMenuForm((form) => ({ ...form, name: event.target.value }))}
                  className="pb-input mt-2 w-full border border-stone-200 bg-stone-50 px-4 dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="type-label block">
                  Category
                  <select
                    value={menuForm.category}
                    onChange={(event) =>
                      setMenuForm((form) => ({
                        ...form,
                        category: event.target.value as SellerMenuItemInput['category'],
                      }))
                    }
                    className="pb-input mt-2 w-full border border-stone-200 bg-stone-50 px-3 dark:border-slate-700 dark:bg-slate-800"
                  >
                    {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="type-label block">
                  Price (IDR)
                  <input
                    required
                    type="number"
                    min={1}
                    max={2000000}
                    step={1}
                    value={menuForm.price}
                    onChange={(event) => setMenuForm((form) => ({ ...form, price: Number(event.target.value) }))}
                    className="pb-input mt-2 w-full border border-stone-200 bg-stone-50 px-3 dark:border-slate-700 dark:bg-slate-800"
                  />
                </label>
              </div>
              <label className="type-label block">
                Description
                <textarea
                  maxLength={300}
                  rows={3}
                  value={menuForm.description}
                  onChange={(event) =>
                    setMenuForm((form) => ({ ...form, description: event.target.value }))
                  }
                  className="mt-2 w-full rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
              <div>
                <label className="type-label block" htmlFor="menu-image">
                  Menu photo
                </label>
                <div className="mt-2 flex items-center gap-4">
                  {menuImagePreview ? (
                    <MenuItemPhoto
                      name={menuForm.name || 'Menu item'}
                      imageUrl={menuImagePreview}
                      className="h-24 w-24"
                      sizes="96px"
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-stone-100 text-slate-400 dark:bg-slate-800">
                      <ImagePlus className="h-8 w-8" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <input
                      ref={menuImageInputRef}
                      id="menu-image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required={!menuImageUrl}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setMenuImageFile(file);
                      }}
                      className="type-caption block w-full text-slate-600 file:mr-3 file:min-h-10 file:rounded-xl file:border-0 file:bg-[#111827] file:px-3 file:font-medium file:text-white dark:text-slate-300 dark:file:bg-[#F5B82E] dark:file:text-[#111827]"
                    />
                    <p className="type-caption mt-2 text-slate-500 dark:text-slate-400">
                      JPEG, PNG, or WebP · up to 4 MB
                    </p>
                    {menuImageFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setMenuImageFile(null);
                          if (menuImageInputRef.current) menuImageInputRef.current.value = '';
                        }}
                        className="type-caption mt-2 font-medium text-amber-700 underline dark:text-amber-300"
                      >
                        {menuImageUrl ? 'Keep current photo' : 'Clear selected photo'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
              <label className="type-label block">
                Prep time (minutes)
                <input
                  required
                  type="number"
                  min={1}
                  max={240}
                  step={1}
                  value={menuForm.prepMinutes}
                  onChange={(event) =>
                    setMenuForm((form) => ({ ...form, prepMinutes: Number(event.target.value) }))
                  }
                  className="pb-input mt-2 w-full border border-stone-200 bg-stone-50 px-3 dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
              <label className="type-label flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  checked={menuForm.isAvailable}
                  onChange={(event) =>
                    setMenuForm((form) => ({ ...form, isAvailable: event.target.checked }))
                  }
                  className="h-4 w-4 accent-amber-500"
                />
                Available for buyers to order
              </label>
              {menuError && (
                <p role="alert" className="type-caption rounded-xl bg-rose-50 p-3 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                  {menuError}
                </p>
              )}
              <div className="flex gap-3">
                <button type="submit" disabled={isSavingMenu} className="pb-btn-primary flex-1">
                  {isSavingMenu ? 'Saving...' : editingItemId ? 'Save changes' : 'Create item'}
                </button>
                {editingItemId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingItemId(null);
                      setMenuForm(emptyMenuForm());
                      setMenuImageFile(null);
                      setMenuImageUrl(null);
                      if (menuImageInputRef.current) menuImageInputRef.current.value = '';
                      setMenuError('');
                    }}
                    className="type-label min-h-12 rounded-2xl border border-stone-200 px-4 dark:border-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </form>

          <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="type-section">Menu management</h2>
                <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                  Changes are reflected in the buyer menu.
                </p>
              </div>
              <Utensils className="h-6 w-6 text-amber-600 dark:text-[#F5B82E]" />
            </div>
            <div className="mt-5 space-y-3">
              {dashboard.menu.length ? (
                dashboard.menu.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 p-4 dark:border-slate-700"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <MenuItemPhoto
                        name={item.name}
                        imageUrl={item.imageUrl}
                        className="h-12 w-12"
                        sizes="48px"
                      />
                      <div className="min-w-0">
                        <p className="type-label truncate font-semibold">{item.name}</p>
                        <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                          {item.category} · {formatRupiah(item.price)} · {item.prepMinutes} min
                        </p>
                        {!item.isAvailable && (
                          <span className="type-caption text-amber-700 dark:text-amber-300">
                            Hidden from buyers
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleMenuAvailability(item)}
                        className="type-caption min-h-10 rounded-xl border border-stone-200 px-3 font-medium dark:border-slate-700"
                      >
                        {item.isAvailable ? 'Hide' : 'Show'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        className="type-caption inline-flex min-h-10 items-center gap-1 rounded-xl border border-stone-200 px-3 font-medium dark:border-slate-700"
                      >
                        <Pencil className="h-4 w-4" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={deletingItemId === item.id}
                        onClick={() => void deleteMenuItem(item)}
                        aria-label={`Delete ${item.name}`}
                        className="type-caption inline-flex min-h-10 items-center gap-1 rounded-xl border border-rose-200 px-3 font-medium text-rose-700 disabled:opacity-60 dark:border-rose-500/30 dark:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                        {deletingItemId === item.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p className="type-label rounded-2xl bg-stone-50 py-8 text-center text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  No menu items yet. Add your first item.
                </p>
              )}
            </div>
          </section>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <p className="type-caption">
              Order workflow: seller marks an order ready for pickup, then completes it when the buyer collects it.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
