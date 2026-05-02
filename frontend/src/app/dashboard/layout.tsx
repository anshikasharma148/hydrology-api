'use client';

import { useEffect, useState } from 'react';
import { Droplets } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [userName, setUserName] = useState<string>('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
    }
  }, [mounted, router]);

  useEffect(() => {
    if (!mounted || typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return;
      const parsed = JSON.parse(raw) as { name?: string; email?: string };
      const name = (parsed?.name || '').trim();
      setUserName(name || (parsed?.email || '').trim());
    } catch {
      // ignore
    }
  }, [mounted]);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.replace('/login');
    router.refresh();
  }

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-950 to-violet-950">
        <div className="text-white/80">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-white/10 bg-gradient-to-r from-indigo-950 via-slate-950 to-violet-950 px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3 no-underline">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 xl:h-12 xl:w-12">
              <Droplets size={24} className="text-white xl:w-8 xl:h-8" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white xl:text-xl 2xl:text-2xl">
                Hydrology
              </h1>
              <p className="text-[10px] font-medium text-white/70 xl:text-xs">
                Monitoring System
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {userName && (
              <div className="hidden text-sm text-white/80 sm:block">
                Signed in as <span className="font-semibold text-white">{userName}</span>
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white/95 hover:bg-white/15"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
