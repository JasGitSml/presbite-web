'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import { DEMO_ACCOUNT } from '@/data/seed';
import { getFirstName, validateEmail } from '@/lib/format';
import { UserProfile } from '@/types';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<UserProfile | null>(null);

  const fillDemoAccount = () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setEmailError('');
    setPasswordError('');
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError('');
    setPasswordError('');
    setFormError('');

    let valid = true;
    if (!validateEmail(email)) {
      setEmailError('Enter a valid email, e.g. name@campus.edu.');
      valid = false;
    }
    if (!password) {
      setPasswordError('Enter your password.');
      valid = false;
    }
    if (!valid) return;

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 450));
    const result = await login(email, password);
    setIsSubmitting(false);

    if (result.error || !result.user) {
      setFormError(
        result.error ?? 'Email or password is incorrect. Try again or reset your password.'
      );
      return;
    }

    setLoggedInUser(result.user);
  };

  if (loggedInUser) {
    return (
      <AuthLayout backHref="/welcome">
        <div className="animate-fade-up flex flex-1 flex-col pt-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back!
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            You&apos;re ready for your next campus bite.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-5 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="text-[11px] font-extrabold tracking-widest text-amber-800 uppercase dark:text-amber-300">
              ALL SET
            </p>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
              Good to see you, {getFirstName(loggedInUser.fullName)}.
            </h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Your campus favourites are one tap away.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push(loggedInUser?.role === 'admin' ? '/admin' : loggedInUser?.role === 'seller' ? '/seller' : '/home')}
            className="mt-6 w-full rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
          >
            Continue to Home
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout backHref="/welcome">
      <div className="animate-fade-up flex flex-1 flex-col pt-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Login to pick up where you left off.
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-[#FBF0D9] px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fill Demo Account</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
                if (formError) setFormError('');
              }}
              placeholder="you@campus.edu"
              className={`mt-1.5 w-full rounded-2xl border bg-stone-100/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                emailError || formError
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

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                  if (formError) setFormError('');
                }}
                placeholder="Enter your password"
                className={`w-full rounded-2xl border bg-stone-100/80 py-3 pr-16 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                  passwordError || formError
                    ? 'border-rose-500 ring-2 ring-rose-500/15'
                    : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {passwordError && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {passwordError}
              </p>
            )}
          </div>

          <div className="flex justify-center pt-1">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-slate-700 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400"
            >
              Forgot Password?
            </Link>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>

          {isSubmitting && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Please wait a moment.
            </p>
          )}
        </form>

        <p className="mt-5 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
          New to PRESBITE?{' '}
          <Link
            href="/signup"
            className="font-bold text-slate-900 underline-offset-2 hover:underline dark:text-amber-400"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
