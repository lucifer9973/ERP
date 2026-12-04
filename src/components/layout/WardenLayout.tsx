'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import {
  LayoutDashboard,
  Building2,
  Calendar,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Menu,
  GraduationCap,
  ChevronDown,
  ArrowRightLeft,
  LogOut,
  Home,
  Shield,
} from 'lucide-react';
import { useAuth } from '@/lib/auth/authStore';
import { RouteGuard } from '@/components/auth/RouteGuard';

interface WardenLayoutProps {
  children: React.ReactNode;
  user?: {
    name: string;
    email: string;
    avatar?: string;
    role: string;
  };
}

const navigation = [
  { name: 'Hostel Dashboard', href: '/warden/dashboard', icon: LayoutDashboard },
  { name: 'Gate Passes', href: '/warden/dashboard?tab=approvals', icon: Shield },
  { name: 'Residents & Rooms', href: '/warden/dashboard?tab=hostels', icon: Home },
  { name: 'Movement Log', href: '/warden/dashboard?tab=movements', icon: Building2 },
];

export function WardenLayout({ children, user: initialUser }: WardenLayoutProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);

  const currentTab = searchParams.get('tab') || 'overview';

  React.useEffect(() => {
    document.title = `${currentTab.charAt(0).toUpperCase()}${currentTab.slice(1)} · Warden Portal`;
  }, [currentTab]);

  const currentUser = session || {
    name: initialUser?.name || 'Col. V. K. Rawat',
    email: initialUser?.email || 'warden@campus.edu',
    roleLabel: initialUser?.role || 'Chief Hostel Warden',
    wardenBlock: 'Cauvery & Ganga Hostels',
  };

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <RouteGuard expectedRole="warden">
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
        <a href="#warden-main-content" className="skip-link">
          Skip to main content
        </a>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            'fixed left-0 top-0 z-50 h-screen bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 transition-all duration-200 flex flex-col',
            sidebarOpen ? 'w-64' : 'w-20',
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
          aria-label="Warden navigation"
        >
          <div className="flex h-16 items-center justify-between px-4 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
            <Link
              href="/warden/dashboard"
              className="flex items-center gap-2.5"
              aria-label="Campus ERP Home"
            >
              <div
                className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm text-white"
                style={{ backgroundColor: '#2563EB' }}
              >
                <Home className="h-5 w-5" aria-hidden="true" />
              </div>
              {sidebarOpen && (
                <div className="flex flex-col">
                  <span className="font-bold text-base tracking-tight text-neutral-900 dark:text-white leading-tight">
                    Campus ERP
                  </span>
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: '#2563EB' }}
                  >
                    Hostel Warden
                  </span>
                </div>
              )}
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors hidden lg:flex"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            >
              {sidebarOpen ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const itemTab = item.href.includes('?tab=')
                ? item.href.split('?tab=')[1]
                : 'overview';
              const isActive = currentTab === itemTab;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  style={
                    isActive
                      ? { backgroundColor: 'rgba(37, 99, 235, 0.1)', color: '#2563EB' }
                      : undefined
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {sidebarOpen && <span>{item.name}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 shrink-0 space-y-1">
            <Link
              href="/auth/login"
              className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <ArrowRightLeft className="h-4 w-4 shrink-0" style={{ color: '#2563EB' }} />
              {sidebarOpen && <span>Switch Role Persona</span>}
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-error-600 hover:bg-error-50 dark:hover:bg-error-950/30 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {sidebarOpen && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Header & Main */}
        <div className={cn('transition-all duration-200', sidebarOpen ? 'lg:pl-64' : 'lg:pl-20')}>
          <header className="sticky top-0 z-40 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800 h-16">
            <div className="flex h-full items-center justify-between px-4 lg:px-6">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-lg text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden"
                  aria-label="Open sidebar menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-500 font-medium">
                  <span
                    className="px-2 py-0.5 rounded font-semibold text-[10px]"
                    style={{ backgroundColor: 'rgba(37, 99, 235, 0.1)', color: '#2563EB' }}
                  >
                    HOSTEL RESIDENCE CONTROL
                  </span>
                  <span>•</span>
                  <span>Cauvery & Ganga Hostels (850 Total Beds)</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/auth/login"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5" style={{ color: '#2563EB' }} />
                  <span>Switch Role</span>
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <div
                      className="h-8 w-8 rounded-full text-white flex items-center justify-center text-xs font-semibold"
                      style={{ backgroundColor: '#2563EB' }}
                    >
                      {currentUser.name.charAt(0)}
                    </div>
                    <div className="hidden text-left sm:block">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white leading-tight">
                        {currentUser.name}
                      </p>
                      <p className="text-[10px] text-neutral-500 leading-tight">
                        {currentUser.roleLabel || 'Warden'}
                      </p>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg py-1 z-50">
                      <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                          {currentUser.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">{currentUser.email}</p>
                      </div>
                      <Link
                        href="/auth/login"
                        className="block px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        Change Role
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2 text-xs text-error-600 hover:bg-error-50 dark:hover:bg-error-950/20"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main id="warden-main-content" tabIndex={-1} className="p-4 lg:p-6 focus:outline-none" role="main">
            {children}
          </main>
        </div>
      </div>
    </RouteGuard>
  );
}
