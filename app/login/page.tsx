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

    if (result.user.role === 'seller') {
      router.replace('/seller');
      return;
    }

    setLoggedInUser(result.user);
  };

  if (loggedInUser) {
    return (
      <AuthLayout backHref="/welcome">
        <div className="animate-fade-up flex flex-1 flex-col pt-4">
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            Welcome back!
          </h1>
          <p className="type-body mt-2 text-slate-600 dark:text-slate-400">
            You&apos;re ready for your next campus bite.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-6 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="type-caption font-medium tracking-widest text-amber-800 uppercase dark:text-amber-300">
              ALL SET
            </p>
            <h2 className="type-section mt-2 text-[#111827] dark:text-[#FAF8F5]">
              Good to see you, {getFirstName(loggedInUser.fullName)}.
            </h2>
            <p className="type-label mt-1 text-slate-700 dark:text-slate-300">
              Your campus favourites are one tap away.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push(loggedInUser?.role === 'admin' ? '/admin' : loggedInUser?.role === 'seller' ? '/seller' : '/home')}
            className="pb-btn-primary mt-6 w-full"
          >
            {loggedInUser.role === 'admin'
              ? 'Continue to Admin'
              : loggedInUser.role === 'seller'
                ? 'Continue to Seller Dashboard'
                : 'Continue to Home'}
          </button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout backHref="/welcome">
      <div className="animate-fade-up flex flex-1 flex-col pt-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
              Welcome back
            </h1>
            <p className="type-label mt-1 text-slate-600 dark:text-slate-400">
              Sign in with your account email. Sellers go straight to their dashboard.
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoAccount}
            className="type-caption inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-amber-300 bg-[#FBF0D9] px-3 font-medium text-amber-900 transition duration-200 hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Sparkles className="h-4 w-4" />
            <span>Demo</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="type-label block text-slate-700 dark:text-slate-300"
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
              className={`pb-input mt-2 w-full border bg-stone-100/80 px-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                emailError || formError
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

          <div>
            <label
              htmlFor="login-password"
              className="type-label block text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-2">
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
                className={`pb-input w-full border bg-stone-100/80 pr-16 pl-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                  passwordError || formError
                    ? 'border-rose-500 ring-2 ring-rose-500/15'
                    : 'border-stone-200 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 dark:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="type-caption absolute inset-y-0 right-1 flex min-w-[44px] items-center justify-center px-3 font-medium text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {passwordError && (
              <p className="type-caption mt-1.5 text-rose-600 dark:text-rose-400">
                {passwordError}
              </p>
            )}
          </div>

          <div className="flex justify-center pt-1">
            <Link
              href="/forgot-password"
              className="type-label inline-flex min-h-[44px] items-center px-3 text-slate-700 hover:text-amber-600 dark:text-slate-300 dark:hover:text-[#F5B82E]"
            >
              Forgot Password?
            </Link>
          </div>

          {formError && (
            <div
              role="alert"
              className="type-caption rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            data-loading={isSubmitting ? 'true' : undefined}
            className="pb-btn-primary w-full"
          >
            {isSubmitting ? 'Please wait...' : 'Login'}
          </button>
        </form>

        <p className="type-caption mt-6 text-center text-slate-600 dark:text-slate-400">
          New to PRESBITE?{' '}
          <Link
            href="/signup"
            className="type-label inline-flex min-h-[44px] items-center px-1 text-[#111827] underline-offset-2 hover:underline dark:text-[#F5B82E]"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
