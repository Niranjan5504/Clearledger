'use client';

import { Database } from 'lucide-react';
import { useHealth } from '@/hooks/useAuth';

export function DbSetupBanner() {
  const { data: health } = useHealth();

  if (!health || health.dbConnected) {
    return null;
  }

  return (
    <div
      role="status"
      className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200"
    >
      <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
      <div className="min-w-0">
        <p className="font-medium">MongoDB Atlas connection required</p>
        <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
          {health.dbConfigured
            ? health.dbError || 'Unable to connect to MongoDB Atlas. Verify your connection string and IP whitelist.'
            : 'Paste your MongoDB Atlas connection string into backend/.env (MONGODB_URI) and restart the backend server to sign in and store records.'}
        </p>
      </div>
    </div>
  );
}
