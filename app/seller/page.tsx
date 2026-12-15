import { redirect } from 'next/navigation';
import { ClipboardList, Store, Utensils, Wallet } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getSellerOverview } from '@/lib/db';
import { formatRupiah } from '@/lib/format';
import { PanelSignOutButton } from '@/components/PanelSignOutButton';
import { PresbiteLogo } from '@/components/PresbiteLogo';

export const instant = false;

export default async function SellerDashboardPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'seller') redirect(user.role === 'admin' ? '/admin' : '/home');
  if (!user.sellerStallId) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FAF8F5] p-6 text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
        <section className="max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <Store className="mx-auto h-8 w-8 text-[#F5B82E]" />
          <h1 className="type-heading mt-4">Seller account not assigned</h1>
          <p className="type-label mt-2 text-slate-500 dark:text-slate-400">
            Your seller role is active, but no stall has been linked yet. Ask an administrator to assign your stall.
          </p>
        </section>
      </main>
    );
  }
  const data = await getSellerOverview(user.sellerStallId);
  const stats = [
    { label: 'Orders', value: data.orders.toLocaleString('id-ID'), icon: ClipboardList },
    { label: 'Revenue', value: formatRupiah(data.revenue), icon: Wallet },
    { label: 'Menu items', value: data.menuItems.toLocaleString('id-ID'), icon: Utensils },
  ];
  return (
    <main className="min-h-screen bg-[#FAF8F5] px-6 py-8 text-[#111827] md:px-10 dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PresbiteLogo size="md" showWordmark={false} />
            <div>
              <p className="type-caption font-medium tracking-widest text-amber-700 uppercase dark:text-[#F5B82E]">
                PRESBITE · SELLER STUDIO
              </p>
              <h1 className="type-heading mt-1">{data.stall?.name ?? 'Seller dashboard'}</h1>
              <p className="type-label mt-1 text-slate-500 dark:text-slate-400">
                Manage your stall and keep orders moving.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="type-caption rounded-full bg-emerald-100 px-4 py-2 font-medium text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
              SELLER PANEL
            </span>
            <PanelSignOutButton />
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
            <h2 className="type-section">Latest orders</h2>
            <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
              Orders placed at your stall
            </p>
            <div className="mt-5 divide-y divide-stone-100 dark:divide-slate-800">
              {data.recentOrders.length ? (
                data.recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between gap-3 py-4">
                    <div>
                      <p className="type-label font-semibold">{order.order_code ?? order.id}</p>
                      <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                        {new Date(order.created_at).toLocaleString('id-ID')}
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
                <p className="type-label py-8 text-center text-slate-400">No orders yet.</p>
              )}
            </div>
          </div>

          <aside className="rounded-2xl bg-[#111827] p-6 text-[#FAF8F5] dark:border dark:border-slate-800 dark:bg-slate-900">
            <p className="type-caption font-medium tracking-widest text-[#F5B82E] uppercase">
              Your stall
            </p>
            <h2 className="type-section mt-2">{data.stall?.name ?? 'Stall profile'}</h2>
            <p className="type-label mt-2 text-slate-300">
              {data.stall?.location ?? 'Location not set'}
            </p>
            <p className="type-label mt-4 font-semibold">
              {data.stall?.is_open ? 'Currently open' : 'Currently closed'}
            </p>
            <div className="type-caption mt-6 rounded-2xl bg-white/10 p-4 text-slate-300">
              Menu and order management are scoped to your assigned stall.
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
