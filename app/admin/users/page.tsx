import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Users } from 'lucide-react';
import { getSessionUserFromCookies } from '@/lib/auth-cookie';
import { getAdminStalls, getAdminUsers } from '@/lib/db';
import { AdminRoleEditor } from '@/components/AdminRoleEditor';

export const instant = false;

export default async function AdminUsersPage() {
  const user = await getSessionUserFromCookies();
  if (!user) redirect('/login');
  if (user.role !== 'admin') redirect(user.role === 'seller' ? '/seller' : '/home');
  const [users, stalls] = await Promise.all([getAdminUsers(), getAdminStalls()]);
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
            <Users className="h-6 w-6" />
          </span>
          <div>
            <h1 className="type-heading">Users &amp; sellers</h1>
            <p className="type-caption text-slate-500 dark:text-slate-400">
              Accounts registered on PRESBITE.
            </p>
          </div>
        </header>
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full min-w-[860px] text-left">
            <thead className="type-caption bg-stone-50 font-medium tracking-wide text-slate-500 uppercase dark:bg-slate-800/70 dark:text-slate-400">
              <tr>
                <th className="px-5 py-4">Account</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Access &amp; assignment</th>
                <th className="px-5 py-4">Joined</th>
              </tr>
            </thead>
            <tbody className="type-label divide-y divide-stone-100 dark:divide-slate-800">
              {users.map((row) => (
                <tr key={row.id}>
                  <td className="px-5 py-4 font-semibold">{row.full_name}</td>
                  <td className="px-5 py-4 text-slate-500 dark:text-slate-400">{row.email}</td>
                  <td className="px-5 py-4">
                    <AdminRoleEditor
                      userId={row.id}
                      initialRole={row.role}
                      initialStallId={row.seller_stall_id}
                      stalls={stalls.map((stall) => ({ id: stall.id, name: stall.name }))}
                    />
                  </td>
                  <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                    {new Date(row.created_at).toLocaleDateString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <p className="type-label p-8 text-center text-slate-400">No accounts found.</p>
          )}
        </div>
        <p className="type-caption text-slate-500 dark:text-slate-400">
          Assign roles and seller stalls here. Public signup always creates a standard user account.
        </p>
      </div>
    </main>
  );
}
