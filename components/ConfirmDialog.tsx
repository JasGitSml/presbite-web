'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="animate-fade-up w-full max-w-[345px] rounded-2xl border border-stone-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-4">
          <h3
            id="confirm-dialog-title"
            className="type-section text-[#111827] dark:text-[#FAF8F5]"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="pb-icon-btn -mt-2 -mr-2 text-slate-400 hover:bg-stone-100 hover:text-[#111827] dark:hover:bg-slate-800 dark:hover:text-[#FAF8F5]"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <p className="type-label mt-2 text-slate-600 dark:text-slate-400">{description}</p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={onConfirm}
            className={
              destructive
                ? 'type-label flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-rose-600 px-5 text-white transition duration-200 hover:bg-rose-700'
                : 'pb-btn-primary w-full'
            }
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="pb-btn-outline w-full"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
