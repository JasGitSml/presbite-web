'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import { getFirstName, validateEmail } from '@/lib/format';
import { UserProfile } from '@/types';

export default function SignUpPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdUser, setCreatedUser] = useState<UserProfile | null>(null);

  const fillDemoSample = () => {
    const suffix = Math.floor(100 + Math.random() * 900);
    setFullName('Nadia Pratama');
    setEmail(`nadia.${suffix}@campus.edu`);
    setPassword('CampusBite8!');
    setConfirmPassword('CampusBite8!');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Enter your full name.';
    }
    if (!validateEmail(email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (password.length < 8) {
      nextErrors.password = 'Use at least 8 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = "Passwords don't match. Try again.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 500));
    const result = await signup(fullName, email, password);
    setIsSubmitting(false);

    if (result.error || !result.user) {
      setErrors({ form: result.error ?? 'Unable to create account.' });
      return;
    }

    setCreatedUser(result.user);
  };

  if (createdUser) {
    return (
      <AuthLayout backHref="/welcome">
        <div className="animate-fade-up flex flex-1 flex-col pt-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Account created!
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            You&apos;re ready for your next campus bite.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-5 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="text-[11px] font-extrabold tracking-widest text-amber-800 uppercase dark:text-amber-300">
              ALL SET
            </p>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
              Welcome to PRESBITE, {getFirstName(createdUser.fullName)}.
            </h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
              Your campus favourites are one tap away.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push(createdUser?.role === 'admin' ? '/admin' : createdUser?.role === 'seller' ? '/seller' : '/home')}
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
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Sign up for good food between classes.
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoSample}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-300 bg-[#FBF0D9] px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Fill Demo Account</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Full name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
              }}
              placeholder="Your full name"
              className={`mt-1.5 w-full rounded-2xl border bg-stone-100/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                errors.fullName
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700'
              }`}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
              placeholder="you@campus.edu"
              className={`mt-1.5 w-full rounded-2xl border bg-stone-100/80 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                errors.email
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700'
              }`}
            />
            {errors.email && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Enter your password"
                className={`w-full rounded-2xl border bg-stone-100/80 py-3 pr-16 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                  errors.password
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
            <p
              className={`mt-1.5 text-xs font-medium ${
                errors.password
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {errors.password || 'Use at least 8 characters.'}
            </p>
          </div>

          <div>
            <label
              htmlFor="signup-confirm-password"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Confirm password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword)
                    setErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                placeholder="Re-enter your password"
                className={`w-full rounded-2xl border bg-stone-100/80 py-3 pr-16 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500 ${
                  errors.confirmPassword
                    ? 'border-rose-500 ring-2 ring-rose-500/15'
                    : 'border-stone-200 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {errors.form && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {errors.form}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-[#F5B82E] px-5 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>

          {isSubmitting && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Please wait a moment.
            </p>
          )}
        </form>

        <p className="mt-5 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-slate-900 underline-offset-2 hover:underline dark:text-amber-400"
          >
            Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
