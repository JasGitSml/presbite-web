import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowUpRight, ClipboardList, Store, Users, Wallet } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminOverview } from '@/lib/db';
import { formatRupiah } from '@/lib/format';
import { PanelSignOutButton } from '@/components/PanelSignOutButton';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect(user.role === 'seller' ? '/seller' : '/home');
  const data = await getAdminOverview();
  const stats = [
    { label: 'Total users', value: data.users.toLocaleString('id-ID'), icon: Users },
    { label: 'Active stalls', value: data.stalls.toLocaleString('id-ID'), icon: Store },
    { label: 'Total orders', value: data.orders.toLocaleString('id-ID'), icon: ClipboardList },
    { label: 'Gross revenue', value: formatRupiah(data.revenue), icon: Wallet },
  ];
  return <main className="min-h-screen bg-[#F7F8FA] px-5 py-8 text-slate-900 md:px-10">
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-amber-600">PRESBITE · CONTROL CENTER</p><h1 className="mt-2 text-3xl font-black tracking-tight">Admin overview</h1><p className="mt-1 text-sm text-slate-500">Welcome back, {user.fullName}. Here&apos;s what&apos;s happening today.</p></div>
        <div className="flex items-center gap-3"><span className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white">ADMIN</span><PanelSignOutButton /></div>
      </header>
      <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({label,value,icon:Icon},i)=><article key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm" style={{animationDelay:`${i*70}ms`}}><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-500">{label}</span><span className="rounded-2xl bg-amber-50 p-3 text-amber-700"><Icon size={19}/></span></div><p className="mt-5 text-2xl font-black tracking-tight">{value}</p></article>)}</section>
      <section className="mt-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-extrabold">Recent transactions</h2><p className="mt-1 text-xs text-slate-500">Latest orders across all stalls</p></div><ClipboardList className="text-amber-600"/></div>
          <div className="mt-5 divide-y divide-slate-100">{data.recentOrders.length ? data.recentOrders.map((order)=><div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="text-sm font-bold">{order.order_code ?? order.id}</p><p className="mt-1 text-xs text-slate-500">{order.customer_name ?? 'Customer'} · {order.stall_name}</p></div><div className="text-right"><p className="text-sm font-extrabold">{formatRupiah(Number(order.total_amount))}</p><span className="text-[11px] font-semibold text-amber-700">{order.status}</span></div></div>) : <p className="py-8 text-center text-sm text-slate-400">No transactions yet.</p>}</div>
        </div>
        <div className="rounded-3xl bg-slate-900 p-6 text-white"><p className="text-xs font-bold uppercase tracking-[.18em] text-amber-300">Management</p><h2 className="mt-2 text-xl font-extrabold">Platform operations</h2><p className="mt-2 text-sm leading-6 text-slate-300">Manage the marketplace from one place. Access is restricted to administrator accounts.</p><div className="mt-6 space-y-3"><Link href="/admin/users" className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-4 text-sm font-semibold transition hover:bg-white/15">User & seller management <ArrowUpRight size={17}/></Link><Link href="/admin/stalls" className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-4 text-sm font-semibold transition hover:bg-white/15">Stall management <ArrowUpRight size={17}/></Link></div><p className="mt-6 text-[11px] leading-5 text-slate-400">Assign roles and seller stall access through the protected administration workflow. Public signup cannot grant elevated roles.</p></div>
      </section>
    </div>
  </main>;
}
