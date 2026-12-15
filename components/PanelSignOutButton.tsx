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
  return (
    <button
      type="button"
      onClick={signOut}
      disabled={loading}
      className="pb-btn-outline min-h-[44px] px-4"
    >
      {loading ? 'Please wait...' : 'Sign out'}
    </button>
  );
}
