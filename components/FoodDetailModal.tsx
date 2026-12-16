'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Minus, Plus, X } from 'lucide-react';
import { MenuItemPhoto } from '@/components/MenuItemPhoto';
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-up w-full max-w-[393px] rounded-t-2xl border border-stone-200 bg-[#FAF8F5] p-6 shadow-2xl sm:rounded-2xl dark:border-slate-800 dark:bg-[#0B1120]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="type-caption inline-flex items-center gap-1.5 rounded-full bg-[#FBF0D9] px-3 py-1 font-medium text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
            {stall.name} · {item.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close food details"
            className="pb-icon-btn text-slate-500 hover:bg-stone-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Food hero card */}
        <div style={{ viewTransitionName: `food-${item.id.replace(/[^a-zA-Z0-9_-]/g, '-')}` }} className="flex items-center gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <MenuItemPhoto
            name={item.name}
            imageUrl={item.imageUrl}
            className="h-20 w-20"
            sizes="80px"
          />
          <div className="min-w-0 flex-1">
            <h2
              id="food-detail-title"
              className="type-section text-[#111827] dark:text-[#FAF8F5]"
            >
              {item.name}
            </h2>
            <p className="type-body mt-0.5 font-semibold text-amber-600 dark:text-[#F5B82E]">
              {formatRupiah(item.price)}
            </p>
            <div className="type-caption mt-1 inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Clock className="h-4 w-4" />
              <span>Ready in ~{item.prepMinutes} mins</span>
            </div>
          </div>
        </div>

        <p className="type-label mt-4 text-slate-600 dark:text-slate-300">
          {item.description}
        </p>

        {/* Special request */}
        <div className="mt-4">
          <label
            htmlFor="special-request-input"
            className="type-caption block font-medium tracking-wide text-slate-600 uppercase dark:text-slate-400"
          >
            Special request / notes (optional)
          </label>
          <textarea
            id="special-request-input"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g., Less spicy, sambal on the side, no ice..."
            className="pb-input mt-2 w-full resize-none border border-stone-200 bg-white px-4 py-3 text-[#111827] placeholder:text-slate-400 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500"
          />
        </div>

        {/* Quantity */}
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <span className="type-label text-[#111827] dark:text-[#FAF8F5]">
            Quantity
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              disabled={quantity <= 1}
              className="pb-icon-btn border border-stone-200 bg-stone-50 text-[#111827] hover:bg-stone-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
            >
              <Minus className="h-5 w-5" />
            </button>
            <span className="type-body min-w-[28px] text-center font-semibold text-[#111827] dark:text-[#FAF8F5]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Increase quantity"
              className="pb-icon-btn border border-stone-200 bg-stone-50 text-[#111827] hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onAdd(item, stall, quantity, notes);
            onClose();
          }}
          className="pb-btn-primary mt-6 w-full justify-between"
        >
          <span>Add to cart</span>
          <span>{formatRupiah(item.price * quantity)}</span>
        </button>
      </div>
    </div>
  );
}
