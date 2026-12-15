'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthLayout } from '@/components/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { validateEmail } from '@/lib/format';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');

    if (!validateEmail(email)) {
      setEmailError('Enter a valid email, e.g. name@campus.edu.');
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 450));
    const res = await requestPasswordReset(email);
    setIsSubmitting(false);

    if (res.error) {
      setEmailError(res.error);
      return;
    }

    setSentEmail(email.trim());
  };

  const handleResend = async () => {
    if (!sentEmail) return;
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    await requestPasswordReset(sentEmail);
    setIsSubmitting(false);
    showToast({
      title: 'Reset link resent',
      description: `Sent another reset link to ${sentEmail}.`,
    });
  };

  if (sentEmail) {
    return (
      <AuthLayout backHref="/login">
        <div className="animate-fade-up flex flex-1 flex-col pt-4">
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            Check your inbox
          </h1>
          <p className="type-body mt-2 text-slate-600 dark:text-slate-400">
            If an account exists for this email, we&apos;ll send a reset link.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-6 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="type-caption font-medium tracking-widest text-amber-800 uppercase dark:text-amber-300">
              RESET LINK REQUESTED
            </p>
            <p className="type-section mt-2 text-[#111827] dark:text-[#FAF8F5]">
              {sentEmail}
            </p>
            <p className="type-caption mt-2 text-slate-700 dark:text-slate-300">
              Check your spam folder too. You can request another link if it doesn&apos;t arrive.
            </p>
          </div>

          <Link href="/login" className="pb-btn-primary mt-6 w-full">
            Back to Login
          </Link>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleResend}
            className="type-label mt-4 inline-flex min-h-[44px] items-center justify-center text-slate-700 hover:text-amber-600 disabled:opacity-60 dark:text-slate-300 dark:hover:text-[#F5B82E]"
          >
            {isSubmitting ? 'Please wait...' : 'Resend reset link'}
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout backHref="/login">
      <div className="animate-fade-up flex flex-1 flex-col pt-2">
        <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
          Forgot password?
        </h1>
        <p className="type-label mt-1.5 text-slate-600 dark:text-slate-400">
          Enter your email and we&apos;ll send you a reset link.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="type-label block text-slate-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              placeholder="you@campus.edu"
              className={`pb-input mt-2 w-full border bg-stone-100/80 px-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                emailError
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 dark:border-slate-700'
              }`}
            />
            {emailError && (
              <p className="type-caption mt-1.5 text-rose-600 dark:text-rose-400">
                {emailError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            data-loading={isSubmitting ? 'true' : undefined}
            className="pb-btn-primary w-full"
          >
            {isSubmitting ? 'Please wait...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="type-label inline-flex min-h-[44px] items-center px-3 text-slate-700 hover:text-amber-600 dark:text-slate-300 dark:hover:text-[#F5B82E]"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
