'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PresbiteLogo } from '@/components/PresbiteLogo';
import { useAuth } from '@/context/AuthContext';

export default function RootPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (user) {
      router.replace(user.role === 'admin' ? '/admin' : user.role === 'seller' ? '/seller' : '/home');
    } else {
      router.replace('/welcome');
    }
  }, [user, isLoading, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F5] dark:bg-[#0B1120]">
      <PresbiteLogo size="lg" />
      <div className="mt-5 h-5 w-5 animate-spin rounded-full border-2 border-[#F5B82E] border-t-transparent" />
      <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        A Bite Away From Class
      </p>
    </div>
  );
}
