'use client';

import { useState, useEffect } from 'react';
import { Droplets, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login } from '@/lib/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    const token = localStorage.getItem('token');
    if (token) router.replace('/dashboard');
  }, [mounted, router]);

  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    const saved = localStorage.getItem('login-remember');
    if (saved === 'true') setRememberMe(true);
  }, [mounted]);

  function validate(): boolean {
    const next: { email?: string; password?: string } = {};
    if (!email.trim()) next.email = 'Email is required';
    else if (!EMAIL_REGEX.test(email)) next.email = 'Enter a valid email address';
    if (!password) next.password = 'Password is required';
    else if (password.length < 6) next.password = 'Password must be at least 6 characters';
    setFieldErrors(next);
    setError(Object.keys(next).length > 0 ? 'Please fix the errors below.' : '');
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!validate()) return;

    setLoading(true);
    try {
      const { token, user } = await login(email, password);
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('login-remember', rememberMe ? 'true' : 'false');
        if (!rememberMe) localStorage.removeItem('login-remember');
      }
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/login-page-bg.png)' }}
        />
        <div className="absolute inset-0 bg-stone-900/20" />
        <div className="relative flex items-center gap-2 text-stone-700">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      {/* Background image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/login-page-bg.png)' }}
        aria-hidden
      />
      {/* Greyish / transparent overlay – no blue */}
      <div
        className="absolute inset-0 bg-stone-900/25 backdrop-blur-[1px]"
        aria-hidden
      />

      {/* Login card */}
      <div className="relative w-full max-w-[440px] rounded-2xl border border-stone-200/80 bg-white/95 p-8 shadow-xl shadow-stone-900/10 ring-1 ring-stone-100/50">
        {/* Branding */}
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="flex items-center justify-center gap-3">
            <Droplets size={32} className="shrink-0 text-blue-600" />
            <div className="text-left">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Hydrology
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Monitoring System
              </p>
            </div>
          </div>
          <p className="mt-4 text-sm text-stone-600">
            Sign in to access station data
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-stone-700">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                required
                className={`w-full rounded-lg border bg-stone-50/80 py-2.5 pl-10 pr-4 text-stone-900 placeholder:text-stone-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                  fieldErrors.email
                    ? 'border-amber-400 focus:border-amber-500 focus:ring-amber-500/20'
                    : 'border-stone-200 focus:border-stone-400 focus:ring-stone-400/20'
                }`}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-amber-600">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-stone-700">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                required
                className={`w-full rounded-lg border bg-stone-50/80 py-2.5 pl-10 pr-11 text-stone-900 placeholder:text-stone-400 transition focus:bg-white focus:outline-none focus:ring-2 ${
                  fieldErrors.password
                    ? 'border-amber-400 focus:border-amber-500 focus:ring-amber-500/20'
                    : 'border-stone-200 focus:border-stone-400 focus:ring-stone-400/20'
                }`}
                placeholder="••••••••"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-stone-400 hover:bg-stone-200/60 hover:text-stone-600"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-amber-600">{fieldErrors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300 text-stone-600 focus:ring-stone-400"
              />
              <span className="text-sm text-stone-600">Remember me</span>
            </label>
            <Link
              href="/login/forgot-password"
              className="text-sm font-medium text-stone-600 hover:text-stone-800 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <div className="rounded-lg border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-sm text-amber-900">
              <span className="font-medium">Login failed.</span> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-stone-800 px-4 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-600 focus:ring-offset-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              'Sign in'
            )}
          </button>

          <p className="text-center text-xs text-stone-500">
            Authorized personnel only. By signing in you agree to use this system responsibly.
          </p>
        </form>
      </div>
    </div>
  );
}
