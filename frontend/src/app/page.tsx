'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      router.replace(isAuthenticated ? '/dashboard' : '/login');
    }
  }, [isLoading, isAuthenticated, router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f8fafd] dark:bg-[#09101f] p-6">
      <div className="w-full max-w-sm space-y-4">
        <Skeleton className="mx-auto h-8 w-36" />
        <Skeleton className="h-44 w-full" />
      </div>
    </main>
  );
}
