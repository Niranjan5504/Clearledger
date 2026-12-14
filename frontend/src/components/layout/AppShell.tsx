'use client';

import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { ExpenseFormDialog } from '@/components/expenses/ExpenseFormDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { BottomNav } from './BottomNav';
import { DbSetupBanner } from './DbSetupBanner';
import { MobileHeader } from './MobileHeader';
import { Sidebar } from './Sidebar';

export function AppShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { user, settings, isLoading, isAuthenticated } = useAuth();
  const { setTheme } = useTheme();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    if (settings?.theme) {
      const stored = window.localStorage.getItem('clearledger_theme');
      if (!stored) {
        setTheme(settings.theme);
      }
    }
  }, [settings?.theme, setTheme]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f8fafd] dark:bg-[#09101f] p-4 sm:p-8">
        <div className="mx-auto max-w-6xl space-y-6">
          <Skeleton className="h-12 w-48" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f8fafd] dark:bg-[#09101f] text-slate-900 dark:text-slate-100">
      <Sidebar onAddExpense={() => setQuickAddOpen(true)} />
      <MobileHeader title={title} />

      <main className="lg:pl-64 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <DbSetupBanner />
          {children}
        </div>
      </main>

      <button
        type="button"
        onClick={() => setQuickAddOpen(true)}
        aria-label="Quick add expense"
        className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex h-12 items-center gap-1.5 rounded-full bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700 active:scale-[0.98] transition-transform lg:hidden cursor-pointer"
      >
        <Plus className="h-5 w-5" />
        <span>Add Expense</span>
      </button>

      <BottomNav />

      <ExpenseFormDialog
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        defaultPaymentMethod={settings?.defaultPaymentMethod}
      />
    </div>
  );
}
