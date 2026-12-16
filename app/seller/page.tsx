import { redirect } from 'next/navigation';
import { Store } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getSellerOverview } from '@/lib/db';
import SellerDashboard from './SellerDashboard';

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

  const dashboard = await getSellerOverview(user.sellerStallId);
  if (!dashboard.stall) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#FAF8F5] p-6 text-[#111827] dark:bg-[#0B1120] dark:text-[#FAF8F5]">
        <section className="max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <h1 className="type-heading">Assigned stall not found</h1>
          <p className="type-label mt-2 text-slate-500 dark:text-slate-400">
            Ask an administrator to review your seller stall assignment.
          </p>
        </section>
      </main>
    );
  }

  return <SellerDashboard initialData={dashboard} />;
}
