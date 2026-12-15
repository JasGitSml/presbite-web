import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Store } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminStalls } from '@/lib/db';

export const instant = false;

export default async function AdminStallsPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect(user.role === 'seller' ? '/seller' : '/home');
  const stalls = await getAdminStalls();
  return (
    <main className="min-h-screen bg-[#FAF8F5] p-6 text-[#111827] md:p-10 dark:bg-[#0B1120] dark:text-[#FAF8F5]">
      <div className="mx-auto max-w-6xl space-y-6">
        <Link
          href="/admin"
          className="type-label inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-2 text-slate-600 transition duration-200 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]"
        >
          <ArrowLeft className="h-6 w-6" /> Back to overview
        </Link>
        <header className="flex items-center gap-4">
          <span className="rounded-2xl bg-[#FBF0D9] p-3 text-amber-800 dark:bg-amber-500/15 dark:text-[#F5B82E]">
            <Store className="h-6 w-6" />
          </span>
          <div>
            <h1 className="type-heading">Stall directory</h1>
            <p className="type-caption text-slate-500 dark:text-slate-400">
              Marketplace stalls and operational status.
            </p>
          </div>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stalls.map((stall) => (
            <article
              key={stall.id}
              className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="type-section">{stall.name}</h2>
                  <p className="type-caption mt-1 text-slate-500 dark:text-slate-400">
                    {stall.location ?? 'Location not set'}
                  </p>
                </div>
                <span
                  className={`type-caption rounded-full px-3 py-1 font-medium ${
                    stall.is_open
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-stone-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {stall.is_open ? 'Open' : 'Closed'}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-800/70">
                  <p className="type-caption text-slate-500 dark:text-slate-400">Menu items</p>
                  <p className="type-section mt-1 font-semibold">{stall.menu_count}</p>
                </div>
                <div className="rounded-2xl bg-stone-50 p-3 dark:bg-slate-800/70">
                  <p className="type-caption text-slate-500 dark:text-slate-400">Orders</p>
                  <p className="type-section mt-1 font-semibold">{stall.order_count}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        {stalls.length === 0 && (
          <p className="type-label rounded-2xl bg-white p-8 text-center text-slate-400 dark:bg-slate-900">
            No stalls found.
          </p>
        )}
      </div>
    </main>
  );
}
