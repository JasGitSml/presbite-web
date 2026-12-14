'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function PanelSignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  async function signOut() {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.replace('/welcome');
      router.refresh();
    } finally {
      setLoading(false);
    }
  }
  return <button type="button" onClick={signOut} disabled={loading} className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50">{loading ? 'Signing out…' : 'Sign out'}</button>;
}
