'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Minus, Plus, X } from 'lucide-react';
import { MenuItem, Stall } from '@/types';
import { formatRupiah } from '@/lib/format';

interface FoodDetailModalProps {
  item: MenuItem | null;
  stall: Stall | null;
  onClose: () => void;
  onAdd: (item: MenuItem, stall: Stall, quantity: number, notes: string) => void;
}

export function FoodDetailModal({ item, stall, onClose, onAdd }: FoodDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setQuantity(1);
    setNotes('');
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item || !stall) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-up w-full max-w-md rounded-t-3xl border border-stone-200 bg-[#FAF8F5] p-5 shadow-2xl sm:rounded-3xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
            {stall.name} · {item.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close food details"
            className="rounded-xl p-1.5 text-slate-500 hover:bg-stone-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Food hero card */}
        <div style={{ viewTransitionName: `food-${item.id.replace(/[^a-zA-Z0-9_-]/g, '-')}` }} className="flex items-center gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-800/70">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#E9EFEC] text-4xl dark:bg-slate-700/80">
            <span aria-hidden="true">{item.emoji}</span>
          </div>
          <div className="min-w-0 flex-1">
            <h2
              id="food-detail-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              {item.name}
            </h2>
            <p className="mt-0.5 text-base font-extrabold text-amber-600 dark:text-amber-400">
              {formatRupiah(item.price)}
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Ready in ~{item.prepMinutes} mins</span>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {item.description}
        </p>

        {/* Special request */}
        <div className="mt-4">
          <label
            htmlFor="special-request-input"
            className="block text-xs font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300"
          >
            Special request / notes (optional)
          </label>
          <textarea
            id="special-request-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Less spicy, sambal on the side, no ice..."
            className="mt-1.5 w-full resize-none rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        {/* Quantity */}
        <div className="mt-5 flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-800/60">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Quantity
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-700 transition hover:bg-stone-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[24px] text-center text-sm font-bold text-slate-900 dark:text-white">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onAdd(item, stall, quantity, notes);
            onClose();
          }}
          className="mt-5 flex w-full items-center justify-between rounded-2xl bg-[#111827] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-slate-800 dark:bg-[#F5B82E] dark:text-slate-950 dark:hover:bg-amber-400"
        >
          <span>Add to cart</span>
          <span>{formatRupiah(item.price * quantity)}</span>
        </button>
      </div>
    </div>
  );
}
