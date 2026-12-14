import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Store } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminStalls } from '@/lib/db';

export const dynamic = 'force-dynamic';
export default async function AdminStallsPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect(user.role === 'seller' ? '/seller' : '/home');
  const stalls = await getAdminStalls();
  return <main className="min-h-screen bg-[#F7F8FA] p-5 text-slate-900 md:p-10"><div className="mx-auto max-w-6xl"><Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={16}/> Back to overview</Link><header className="mt-6 flex items-center gap-3"><span className="rounded-2xl bg-amber-100 p-3 text-amber-800"><Store/></span><div><h1 className="text-2xl font-black">Stall directory</h1><p className="text-sm text-slate-500">Marketplace stalls and operational status.</p></div></header><div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{stalls.map((stall)=><article key={stall.id} className="rounded-3xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-extrabold">{stall.name}</h2><p className="mt-1 text-xs text-slate-500">{stall.location ?? 'Location not set'}</p></div><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${stall.is_open?'bg-emerald-100 text-emerald-800':'bg-slate-100 text-slate-600'}`}>{stall.is_open?'Open':'Closed'}</span></div><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Menu items</p><p className="mt-1 text-xl font-black">{stall.menu_count}</p></div><div className="rounded-2xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Orders</p><p className="mt-1 text-xl font-black">{stall.order_count}</p></div></div></article>)}</div>{stalls.length===0&&<p className="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-slate-400">No stalls found.</p>}</div></main>;
}
