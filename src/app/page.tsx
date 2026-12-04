'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getStoredSession } from '@/lib/auth/authStore';

/**
 * Root page — immediately redirects to either the user's last active
 * dashboard (when a valid session exists) or the login page.
 */
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const session = getStoredSession();
    if (session?.redirectUrl) {
      router.replace(session.redirectUrl);
    } else {
      router.replace('/auth/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8">
      <div className="flex items-center gap-3 text-neutral-500 text-sm">
        <span className="h-2 w-2 rounded-full bg-brand-600 animate-ping" />
        <span>Redirecting to campus portal...</span>
      </div>
    </div>
  );
}
