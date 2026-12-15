import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowUpRight, ClipboardList, Store, Users, Wallet } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminOverview } from '@/lib/db';
import { formatRupiah } from '@/lib/format';
import { PanelSignOutButton } from '@/components/PanelSignOutButton';
import { PresbiteLogo } from '@/components/PresbiteLogo';

export const instant = false;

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
  return (
    <main className="min-h-screen bg-[#FAF8F5] px-6 py-8 text-[#111827] md:px-10 dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PresbiteLogo size="md" showWordmark={false} />
            <div>
              <p className="type-caption font-medium tracking-widest text-amber-700 uppercase dark:text-[#F5B82E]">
                PRESBITE · CONTROL CENTER
              </p>
              <h1 className="type-heading mt-1">Admin overview</h1>
              <p className="type-label mt-1 text-slate-500 dark:text-slate-400">
                Welcome back, {user.fullName}. Here&apos;s what&apos;s happening today.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="type-caption rounded-full bg-[#111827] px-4 py-2 font-medium text-[#FAF8F5] dark:bg-[#F5B82E] dark:text-[#111827]">
              ADMIN
            </span>
            <PanelSignOutButton />
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }, i) => (
            <article
              key={label}
              className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="type-label text-slate-500 dark:text-slate-400">{label}</span>
                <span className="rounded-2xl bg-[#FBF0D9] p-3 text-amber-800 dark:bg-amber-500/15 dark:text-[#F5B82E]">
                  <Icon className="h-6 w-6" />
                </span>
              </div>
              <p className="type-heading mt-4">{value}</p>
            </article>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="type-section">Recent transactions</h2>
                <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                  Latest orders across all stalls
                </p>
              </div>
              <ClipboardList className="h-6 w-6 text-amber-600 dark:text-[#F5B82E]" />
            </div>
            <div className="mt-5 divide-y divide-stone-100 dark:divide-slate-800">
              {data.recentOrders.length ? (
                data.recentOrders.map((order) => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div>
                      <p className="type-label font-semibold">{order.order_code ?? order.id}</p>
                      <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                        {order.customer_name ?? 'Customer'} · {order.stall_name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="type-label font-semibold">
                        {formatRupiah(Number(order.total_amount))}
                      </p>
                      <span className="type-caption font-medium text-amber-700 dark:text-[#F5B82E]">
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="type-label py-8 text-center text-slate-400">No transactions yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-[#111827] p-6 text-[#FAF8F5] dark:border dark:border-slate-800 dark:bg-slate-900">
            <p className="type-caption font-medium tracking-widest text-[#F5B82E] uppercase">
              Management
            </p>
            <h2 className="type-section mt-2">Platform operations</h2>
            <p className="type-label mt-2 text-slate-300">
              Manage the marketplace from one place. Access is restricted to administrator accounts.
            </p>
            <div className="mt-6 space-y-3">
              <Link
                href="/admin/users"
                className="type-label flex min-h-[48px] items-center justify-between rounded-2xl bg-white/10 px-4 py-3 transition duration-200 hover:bg-white/15"
              >
                User &amp; seller management <ArrowUpRight className="h-5 w-5" />
              </Link>
              <Link
                href="/admin/stalls"
                className="type-label flex min-h-[48px] items-center justify-between rounded-2xl bg-white/10 px-4 py-3 transition duration-200 hover:bg-white/15"
              >
                Stall management <ArrowUpRight className="h-5 w-5" />
              </Link>
            </div>
            <p className="type-caption mt-6 text-slate-400">
              Assign roles and seller stall access through the protected administration workflow. Public signup cannot grant elevated roles.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
