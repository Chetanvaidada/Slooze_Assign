'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function HomePage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? '/dashboard/restaurants' : '/login');
  }, [loading, user, router]);

  return (
    <p className="p-8 text-center text-sm text-slate-500">Redirecting…</p>
  );
}
