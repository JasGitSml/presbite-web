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
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Check your inbox
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            If an account exists for this email, we&apos;ll send a reset link.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-5 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="text-[11px] font-extrabold tracking-widest text-amber-800 uppercase dark:text-amber-300">
              RESET LINK REQUESTED
            </p>
            <p className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">
              {sentEmail}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              Check your spam folder too. You can request another link if it doesn&apos;t arrive.
            </p>
          </div>

          <Link
            href="/login"
            className="mt-6 flex w-full items-center justify-center rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
          >
            Back to Login
          </Link>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleResend}
            className="mt-4 text-center text-xs font-semibold text-slate-700 hover:text-amber-600 disabled:opacity-60 dark:text-slate-300 dark:hover:text-amber-400"
          >
            {isSubmitting ? 'Resending reset link...' : 'Resend reset link'}
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout backHref="/login">
      <div className="animate-fade-up flex flex-1 flex-col pt-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Forgot password?
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Enter your email and we&apos;ll send you a reset link.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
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
              className={`mt-1.5 w-full rounded-2xl border bg-stone-100/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                emailError
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700'
              }`}
            />
            {emailError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {emailError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Sending reset link...' : 'Send Reset Link'}
          </button>

          {isSubmitting && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Please wait a moment.
            </p>
          )}
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/login"
            className="text-xs font-semibold text-slate-700 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
