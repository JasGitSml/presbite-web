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
          <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
            Account created!
          </h1>
          <p className="type-body mt-2 text-slate-600 dark:text-slate-400">
            You&apos;re ready for your next campus bite.
          </p>

          <div className="mt-6 rounded-2xl bg-[#FBF0D9] p-6 dark:border dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="type-caption font-medium tracking-widest text-amber-800 uppercase dark:text-amber-300">
              ALL SET
            </p>
            <h2 className="type-section mt-2 text-[#111827] dark:text-[#FAF8F5]">
              Welcome to PRESBITE, {getFirstName(createdUser.fullName)}.
            </h2>
            <p className="type-label mt-1 text-slate-700 dark:text-slate-300">
              Your campus favourites are one tap away.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push(createdUser?.role === 'admin' ? '/admin' : createdUser?.role === 'seller' ? '/seller' : '/home')}
            className="pb-btn-primary mt-6 w-full"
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
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="type-heading text-[#111827] dark:text-[#FAF8F5]">
              Create your account
            </h1>
            <p className="type-label mt-1 text-slate-600 dark:text-slate-400">
              Sign up for good food between classes.
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemoSample}
            className="type-caption inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border border-amber-300 bg-[#FBF0D9] px-3 font-medium text-amber-900 transition duration-200 hover:bg-amber-200/70 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300"
          >
            <Sparkles className="h-4 w-4" />
            <span>Demo</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="type-label block text-slate-700 dark:text-slate-300"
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
              className={`pb-input mt-2 w-full border bg-stone-100/80 px-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                errors.fullName
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 dark:border-slate-700'
              }`}
            />
            {errors.fullName && (
              <p className="type-caption mt-1.5 text-rose-600 dark:text-rose-400">
                {errors.fullName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="type-label block text-slate-700 dark:text-slate-300"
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
              className={`pb-input mt-2 w-full border bg-stone-100/80 px-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                errors.email
                  ? 'border-rose-500 ring-2 ring-rose-500/15'
                  : 'border-stone-200 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 dark:border-slate-700'
              }`}
            />
            {errors.email && (
              <p className="type-caption mt-1.5 text-rose-600 dark:text-rose-400">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="type-label block text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-2">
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
                className={`pb-input w-full border bg-stone-100/80 pr-16 pl-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                  errors.password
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
            <p
              className={`type-caption mt-1.5 ${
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
              className="type-label block text-slate-700 dark:text-slate-300"
            >
              Confirm password
            </label>
            <div className="relative mt-2">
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
                className={`pb-input w-full border bg-stone-100/80 pr-16 pl-4 text-[#111827] placeholder:text-slate-400 focus:bg-white focus:outline-none dark:bg-slate-900 dark:text-[#FAF8F5] dark:placeholder:text-slate-500 ${
                  errors.confirmPassword
                    ? 'border-rose-500 ring-2 ring-rose-500/15'
                    : 'border-stone-200 focus:border-[#F5B82E] focus:ring-2 focus:ring-[#F5B82E]/25 dark:border-slate-700'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                className="type-caption absolute inset-y-0 right-1 flex min-w-[44px] items-center justify-center px-3 font-medium text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-[#FAF8F5]"
              >
                {showConfirm ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="type-caption mt-1.5 text-rose-600 dark:text-rose-400">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {errors.form && (
            <div
              role="alert"
              className="type-caption rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              {errors.form}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            data-loading={isSubmitting ? 'true' : undefined}
            className="pb-btn-primary w-full"
          >
            {isSubmitting ? 'Please wait...' : 'Create Account'}
          </button>
        </form>

        <p className="type-caption mt-6 text-center text-slate-600 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            href="/login"
            className="type-label inline-flex min-h-[44px] items-center px-1 text-[#111827] underline-offset-2 hover:underline dark:text-[#F5B82E]"
          >
            Login
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
