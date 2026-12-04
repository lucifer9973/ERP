'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth/authStore';
import type { UserRole } from '@/lib/auth/types';
import { GraduationCap } from 'lucide-react';

interface RouteGuardProps {
  /** The role that is allowed to access this route. */
  expectedRole: UserRole;
  children: React.ReactNode;
}

/**
 * Wraps a page and redirects to /auth/login when:
 * - There is no active session (not logged in), or
 * - The session role does not match `expectedRole`.
 *
 * @param expectedRole - The only role allowed to see the wrapped content.
 * @param children - The page content to render when authorized.
 */
export function RouteGuard({ expectedRole, children }: RouteGuardProps) {
  const { session, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (loading) return;
    if (!session) {
      router.replace('/auth/login');
      return;
    }
    if (session.role !== expectedRole) {
      // Redirect to the user's correct dashboard instead of login
      router.replace(session.redirectUrl);
    }
  }, [session, loading, expectedRole, router]);

  // While auth is resolving, show a neutral loading state
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 gap-3">
        <div className="h-12 w-12 rounded-2xl bg-brand-600 flex items-center justify-center shadow-md">
          <GraduationCap className="h-7 w-7 text-white" />
        </div>
        <p className="text-sm text-neutral-500 font-medium">Loading…</p>
      </div>
    );
  }

  // Not logged in or wrong role — redirect is in-flight, render nothing
  if (!session || session.role !== expectedRole) {
    return null;
  }

  return <>{children}</>;
}
