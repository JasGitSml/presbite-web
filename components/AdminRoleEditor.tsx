'use client';

import { useState } from 'react';

type Props = { userId: string; initialRole: 'user' | 'seller' | 'admin'; initialStallId: string | null; stalls: Array<{ id: string; name: string }> };
export function AdminRoleEditor({ userId, initialRole, initialStallId, stalls }: Props) {
  const [role, setRole] = useState<Props['initialRole']>(initialRole);
  const [stallId, setStallId] = useState(initialStallId ?? '');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  async function save() {
    setSaving(true); setStatus('');
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, sellerStallId: role === 'seller' ? stallId : null }),
      });
      const data = await response.json() as { error?: string };
      if (!response.ok) throw new Error(data.error ?? 'Could not update role.');
      setStatus('Saved');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not update role.');
    } finally { setSaving(false); }
  }
  return (
    <div className="flex min-w-[260px] flex-wrap items-center gap-2">
      <select
        aria-label="Account role"
        value={role}
        onChange={(event) => setRole(event.target.value as Props['initialRole'])}
        className="type-caption min-h-[44px] rounded-2xl border border-stone-200 bg-white px-3 font-medium text-[#111827] dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
      >
        <option value="user">User</option>
        <option value="seller">Seller</option>
        <option value="admin">Admin</option>
      </select>
      {role === 'seller' && (
        <select
          aria-label="Assigned stall"
          value={stallId}
          onChange={(event) => setStallId(event.target.value)}
          className="type-caption min-h-[44px] max-w-40 rounded-2xl border border-stone-200 bg-white px-3 text-[#111827] dark:border-slate-700 dark:bg-slate-800 dark:text-[#FAF8F5]"
        >
          <option value="">Select stall</option>
          {stalls.map((stall) => (
            <option key={stall.id} value={stall.id}>
              {stall.name}
            </option>
          ))}
        </select>
      )}
      <button
        type="button"
        disabled={saving || (role === 'seller' && !stallId)}
        data-loading={saving ? 'true' : undefined}
        onClick={save}
        className="pb-btn-primary min-h-[44px] px-4"
      >
        {saving ? 'Please wait...' : 'Save'}
      </button>
      {status && (
        <span className={`type-caption ${status === 'Saved' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {status}
        </span>
      )}
    </div>
  );
}
