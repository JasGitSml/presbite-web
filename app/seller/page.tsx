import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ClipboardList, Store, Utensils, Wallet } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getSellerOverview } from '@/lib/db';
import { formatRupiah } from '@/lib/format';
import { PanelSignOutButton } from '@/components/PanelSignOutButton';

export const dynamic = 'force-dynamic';

export default async function SellerDashboardPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'seller') redirect(user.role === 'admin' ? '/admin' : '/home');
  if (!user.sellerStallId) return <main className="grid min-h-screen place-items-center bg-[#F7F8FA] p-6"><section className="max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"><Store className="mx-auto text-amber-500" size={34}/><h1 className="mt-4 text-xl font-black">Seller account not assigned</h1><p className="mt-2 text-sm leading-6 text-slate-500">Your seller role is active, but no stall has been linked yet. Ask an administrator to assign your stall.</p></section></main>;
  const data = await getSellerOverview(user.sellerStallId);
  const stats = [{label:'Orders',value:data.orders.toLocaleString('id-ID'),icon:ClipboardList},{label:'Revenue',value:formatRupiah(data.revenue),icon:Wallet},{label:'Menu items',value:data.menuItems.toLocaleString('id-ID'),icon:Utensils}];
  return <main className="min-h-screen bg-[#F7F8FA] px-5 py-8 text-slate-900 md:px-10"><div className="mx-auto max-w-7xl">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-amber-600">PRESBITE · SELLER STUDIO</p><h1 className="mt-2 text-3xl font-black">{data.stall?.name ?? 'Seller dashboard'}</h1><p className="mt-1 text-sm text-slate-500">Manage your stall and keep orders moving.</p></div><div className="flex items-center gap-3"><span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">SELLER PANEL</span><PanelSignOutButton /></div></header>
    <section className="mt-9 grid gap-4 sm:grid-cols-3">{stats.map(({label,value,icon:Icon})=><article key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-500">{label}</span><span className="rounded-2xl bg-amber-50 p-3 text-amber-700"><Icon size={19}/></span></div><p className="mt-5 text-2xl font-black">{value}</p></article>)}</section>
    <section className="mt-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]"><div className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-extrabold">Latest orders</h2><p className="mt-1 text-xs text-slate-500">Orders placed at your stall</p><div className="mt-5 divide-y divide-slate-100">{data.recentOrders.length ? data.recentOrders.map((order)=><div key={order.id} className="flex items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold">{order.order_code ?? order.id}</p><p className="mt-1 text-xs text-slate-500">{new Date(order.created_at).toLocaleString('id-ID')}</p></div><div className="text-right"><p className="text-sm font-extrabold">{formatRupiah(Number(order.total_amount))}</p><span className="text-[11px] font-semibold text-amber-700">{order.status}</span></div></div>) : <p className="py-8 text-center text-sm text-slate-400">No orders yet.</p>}</div></div>
    <aside className="rounded-3xl bg-slate-900 p-6 text-white"><p className="text-xs font-bold uppercase tracking-[.18em] text-amber-300">Your stall</p><h2 className="mt-2 text-xl font-extrabold">{data.stall?.name ?? 'Stall profile'}</h2><p className="mt-2 text-sm text-slate-300">{data.stall?.location ?? 'Location not set'}</p><p className="mt-4 text-sm font-semibold">{data.stall?.is_open ? 'Currently open' : 'Currently closed'}</p><div className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-slate-300">Menu and order management are scoped to your assigned stall.</div></aside></section>
  </div></main>;
}
