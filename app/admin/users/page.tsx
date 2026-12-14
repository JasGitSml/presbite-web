import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Users } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminStalls, getAdminUsers } from '@/lib/db';
import { AdminRoleEditor } from '@/components/AdminRoleEditor';

export const dynamic = 'force-dynamic';
export default async function AdminUsersPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect(user.role === 'seller' ? '/seller' : '/home');
  const [users, stalls] = await Promise.all([getAdminUsers(), getAdminStalls()]);
  return <main className="min-h-screen bg-[#F7F8FA] p-5 text-slate-900 md:p-10"><div className="mx-auto max-w-6xl"><Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={16}/> Back to overview</Link><header className="mt-6 flex items-center gap-3"><span className="rounded-2xl bg-amber-100 p-3 text-amber-800"><Users/></span><div><h1 className="text-2xl font-black">Users & sellers</h1><p className="text-sm text-slate-500">Accounts registered on PRESBITE.</p></div></header><div className="mt-6 overflow-x-auto rounded-3xl border border-slate-200 bg-white"><table className="w-full min-w-[860px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-4">Account</th><th className="px-5 py-4">Email</th><th className="px-5 py-4">Access & assignment</th><th className="px-5 py-4">Joined</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map((row)=><tr key={row.id}><td className="px-5 py-4 font-bold">{row.full_name}</td><td className="px-5 py-4 text-slate-500">{row.email}</td><td className="px-5 py-4"><AdminRoleEditor userId={row.id} initialRole={row.role} initialStallId={row.seller_stall_id} stalls={stalls.map((stall)=>({id:stall.id,name:stall.name}))}/></td><td className="px-5 py-4 text-slate-500">{new Date(row.created_at).toLocaleDateString('id-ID')}</td></tr>)}</tbody></table>{users.length===0&&<p className="p-8 text-center text-sm text-slate-400">No accounts found.</p>}</div><p className="mt-4 text-xs text-slate-500">Assign roles and seller stalls here. Public signup always creates a standard user account.</p></div></main>;
}
