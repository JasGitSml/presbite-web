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
  return <div className="flex min-w-[260px] flex-wrap items-center gap-2">
    <select aria-label="Account role" value={role} onChange={(event) => setRole(event.target.value as Props['initialRole'])} className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold">
      <option value="user">User</option><option value="seller">Seller</option><option value="admin">Admin</option>
    </select>
    {role === 'seller' && <select aria-label="Assigned stall" value={stallId} onChange={(event) => setStallId(event.target.value)} className="max-w-36 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs"><option value="">Select stall</option>{stalls.map((stall) => <option key={stall.id} value={stall.id}>{stall.name}</option>)}</select>}
    <button type="button" disabled={saving || (role === 'seller' && !stallId)} onClick={save} className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white disabled:opacity-40">{saving ? 'Saving…' : 'Save'}</button>
    {status && <span className={`text-[11px] ${status === 'Saved' ? 'text-emerald-700' : 'text-rose-600'}`}>{status}</span>}
  </div>;
}
