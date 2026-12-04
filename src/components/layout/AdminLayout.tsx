'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import { Button } from '@/design/components';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Calendar,
  CreditCard,
  Building2,
  Shield,
  Settings,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  Menu,
  X,
  GraduationCap,
  ChevronDown,
  ArrowRightLeft,
  Check,
  School,
  Landmark,
} from 'lucide-react';
import { Avatar } from '@/design/components';
import { useAuth } from '@/lib/auth/authStore';
import { RouteGuard } from '@/components/auth/RouteGuard';
import { CollegeId, COLLEGE_CATALOG } from '@/lib/api/seedData';

interface AdminLayoutProps {
  children: React.ReactNode;
  user?: {
    name: string;
    email: string;
    avatar?: string;
    role: string;
  };
}

const navigation = [
  { name: 'Overview', tab: 'overview', icon: LayoutDashboard },
  { name: 'Students', tab: 'students', icon: Users },
  { name: 'Faculty', tab: 'faculty', icon: BookOpen },
  { name: 'Batches', tab: 'batches', icon: Calendar },
  { name: 'Fees', tab: 'fees', icon: CreditCard },
  { name: 'Attendance', tab: 'attendance', icon: Building2 },
  { name: 'Examinations', tab: 'exams', icon: Shield },
  { name: 'Hostel', tab: 'hostel', icon: Building2 },
  { name: 'Settings', tab: 'settings', icon: Settings },
];

const COLLEGES_LIST: Array<{ id: CollegeId | 'ALL'; name: string; short: string; icon: string }> = [
  { id: 'ALL', name: 'All Colleges (Society Consolidated)', short: 'All 5 Colleges', icon: '🏛️' },
  { id: 'bdm-ayurveda', name: 'BDM (AYURVEDA)', short: 'BDM Ayurveda', icon: '🌿' },
  { id: 'nursing', name: 'Amarjeet Institute of Nursing Sciences', short: 'Nursing', icon: '🩺' },
  { id: 'pharmacy', name: 'Amarjeet College of Pharmacy', short: 'Pharmacy', icon: '💊' },
  {
    id: 'veterinary',
    name: 'Amarjeet College of Veterinary Sciences',
    short: 'Veterinary',
    icon: '🐾',
  },
  { id: 'law', name: 'Amarjeet Law College', short: 'Law', icon: '⚖️' },
];

export function AdminLayout({ children, user: initialUser }: AdminLayoutProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { session, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = React.useState(false);
  const [collegeDropdownOpen, setCollegeDropdownOpen] = React.useState(false);

  const currentTab = searchParams.get('tab') || 'overview';
  const currentCollege = (searchParams.get('college') as CollegeId | 'ALL') || 'ALL';

  const selectedCollegeObj = COLLEGES_LIST.find((c) => c.id === currentCollege) || COLLEGES_LIST[0];

  const currentUser = session || {
    name: initialUser?.name || 'Dr. Rajesh Sharma',
    email: initialUser?.email || 'admin@campus.edu',
    roleLabel: initialUser?.role || 'Society Administrator',
  };

  React.useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCollegeDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  React.useEffect(() => {
    document.title = `${currentTab === 'overview' ? 'Overview' : navigation.find((item) => item.tab === currentTab)?.name || 'Dashboard'} · Amarjeet Education Society`;
  }, [currentTab]);

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  const handleSelectCollege = (collegeId: CollegeId | 'ALL') => {
    setCollegeDropdownOpen(false);
    const params = new URLSearchParams(searchParams.toString());
    if (collegeId === 'ALL') {
      params.delete('college');
    } else {
      params.set('college', collegeId);
    }
    const query = params.toString();
    router.push(`/admin/dashboard${query ? `?${query}` : ''}`);
  };

  const buildNavHref = (tab: string) => {
    const params = new URLSearchParams();
    if (tab !== 'overview') params.set('tab', tab);
    if (currentCollege && currentCollege !== 'ALL') params.set('college', currentCollege);
    const query = params.toString();
    return `/admin/dashboard${query ? `?${query}` : ''}`;
  };

  return (
    <RouteGuard expectedRole="admin">
      <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          id="admin-navigation"
          className={cn(
            'fixed left-0 top-0 z-50 h-screen bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 transition-all duration-200 flex flex-col',
            sidebarOpen ? 'w-64' : 'w-20',
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          )}
          aria-label="Admin navigation"
        >
          <div className="flex h-16 items-center justify-between px-4 border-b border-neutral-200 dark:border-neutral-800 shrink-0">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2.5 overflow-hidden"
              aria-label="Campus ERP Home"
            >
              <div className="h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center shrink-0 shadow-sm text-white">
                <Landmark className="h-5 w-5" aria-hidden="true" />
              </div>
              {sidebarOpen && (
                <div className="flex flex-col min-w-0">
                  <span className="font-bold text-sm tracking-tight text-neutral-900 dark:text-white leading-tight truncate">
                    Amarjeet Society
                  </span>
                  <span className="text-[10px] font-medium text-brand-600 dark:text-brand-400">
                    5 Institutions ERP
                  </span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-md text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors hidden lg:flex"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={sidebarOpen}
              aria-controls="admin-navigation"
            >
              {sidebarOpen ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Active Scope Badge (in sidebar) */}
          {sidebarOpen && (
            <div className="px-3 pt-3 pb-1">
              <div className="p-3 rounded-xl bg-gradient-to-br from-neutral-50 to-neutral-100/90 dark:from-neutral-800/80 dark:to-neutral-900/80 border border-neutral-200/80 dark:border-neutral-700/80 shadow-2xs">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    Institutional Scope
                  </p>
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 dark:text-neutral-50">
                  <span className="text-base">{selectedCollegeObj.icon}</span>
                  <span className="truncate">{selectedCollegeObj.short}</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.tab;
              const href = buildNavHref(item.tab);
              return (
                <Link
                  key={item.name}
                  href={href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-brand-50/90 text-brand-900 dark:bg-brand-950/70 dark:text-brand-100 font-semibold shadow-xs border border-brand-200/60 dark:border-brand-800/60'
                      : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100/80 dark:hover:bg-neutral-800/70 hover:text-neutral-900 dark:hover:text-white'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                  title={!sidebarOpen ? item.name : undefined}
                >
                  <div
                    className={cn(
                      'flex items-center justify-center h-7 w-7 rounded-lg transition-colors shrink-0',
                      isActive
                        ? 'bg-brand-600 text-white shadow-2xs shadow-brand-500/20'
                        : 'text-neutral-500 group-hover:text-neutral-900 dark:group-hover:text-white group-hover:bg-neutral-200/60 dark:group-hover:bg-neutral-700/60'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {sidebarOpen && (
                    <span className="truncate flex-1 tracking-tight">{item.name}</span>
                  )}
                  {isActive && (
                    <span className="absolute right-2.5 h-1.5 w-1.5 rounded-full bg-brand-600 dark:bg-brand-400" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Switcher & Sign Out */}
          <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 shrink-0 space-y-1">
            <Link
              href="/auth/login"
              className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <ArrowRightLeft className="h-4 w-4 text-brand-600 shrink-0" />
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

        {/* Header & Main Content */}
        <div className={cn('transition-all duration-200', sidebarOpen ? 'lg:pl-64' : 'lg:pl-20')}>
          <header className="sticky top-0 z-40 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm border-b border-neutral-200 dark:border-neutral-800 h-16">
            <div className="flex h-full items-center justify-between px-4 lg:px-6 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-lg text-neutral-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 lg:hidden"
                  aria-label="Open sidebar menu"
                  aria-controls="admin-navigation"
                  aria-expanded={mobileMenuOpen}
                >
                  <Menu className="h-5 w-5" />
                </button>

                {/* Society & College Selector Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setCollegeDropdownOpen(!collegeDropdownOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-200/90 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700 text-sm font-semibold text-neutral-900 dark:text-white transition-colors shadow-2xs"
                    aria-expanded={collegeDropdownOpen}
                  >
                    <span>{selectedCollegeObj.icon}</span>
                    <span className="truncate max-w-[130px] sm:max-w-[220px] md:max-w-none">
                      {selectedCollegeObj.short}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                  </button>

                  {collegeDropdownOpen && (
                    <div className="absolute left-0 mt-1.5 w-72 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl py-1.5 z-50 animate-in fade-in-50 duration-150">
                      <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                        <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                          Amarjeet Education Society
                        </p>
                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-300">
                          Select institutional scope
                        </p>
                      </div>
                      <div className="p-1 space-y-0.5">
                        {COLLEGES_LIST.map((col) => {
                          const isSelected = col.id === currentCollege;
                          return (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => handleSelectCollege(col.id)}
                              className={cn(
                                'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-left',
                                isSelected
                                  ? 'bg-brand-50 text-brand-900 dark:bg-brand-950/70 dark:text-brand-200 font-semibold'
                                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                              )}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span>{col.icon}</span>
                                <span className="truncate">{col.name}</span>
                              </div>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 text-brand-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="hidden xl:flex items-center gap-2 text-xs text-neutral-500 font-medium">
                  <span className="text-neutral-300 dark:text-neutral-700">|</span>
                  <span>Amarjeet Education Society</span>
                  <span className="text-neutral-300 dark:text-neutral-700">•</span>
                  <span>Session 2026–27 Even Semester</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {/* Search Quick Action */}
                <Link
                  href={buildNavHref('students')}
                  className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-800/60 hover:bg-neutral-100 text-sm text-neutral-500 dark:text-neutral-400 transition-colors"
                >
                  <Search className="h-3.5 w-3.5 text-neutral-400" />
                  <span className="hidden lg:inline">Search scholars or faculty...</span>
                  <kbd className="hidden lg:inline-block px-1.5 py-0.5 rounded bg-white dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 text-[10px] font-mono font-medium text-neutral-400">
                    ⌘K
                  </kbd>
                </Link>

                {/* Notifications Bell */}
                <button
                  type="button"
                  onClick={() => router.push(buildNavHref('attendance'))}
                  className="relative p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  aria-label="View notifications"
                  title="3 operational alerts requiring review"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-neutral-900 animate-pulse" />
                </button>

                <Link
                  href="/auth/login"
                  className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 shadow-2xs"
                >
                  <ArrowRightLeft className="h-3.5 w-3.5 text-brand-600" />
                  <span>Switch Role</span>
                </Link>

                {/* Profile User Pill */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="menu"
                    aria-label={`Open account menu for ${currentUser.name}`}
                  >
                    <div className="h-8 w-8 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold shadow-2xs">
                      {currentUser.name.charAt(0)}
                    </div>
                    <div className="hidden text-left sm:block">
                      <p className="text-xs font-semibold text-neutral-900 dark:text-white leading-tight">
                        {currentUser.name}
                      </p>
                      <p className="text-[10px] text-neutral-500 leading-tight">
                        {currentUser.roleLabel || 'Society Admin'}
                      </p>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg py-1 z-50">
                      <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800">
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                          {currentUser.name}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">{currentUser.email}</p>
                        <p className="text-[10px] text-brand-600 dark:text-brand-400 font-medium mt-0.5">
                          Amarjeet Education Society
                        </p>
                      </div>
                      <Link
                        href="/auth/login"
                        className="block px-3 py-2 text-xs text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800"
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        Change Role Persona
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

          {/* Page Content */}
          <main id="main-content" tabIndex={-1} className="p-4 lg:p-6 focus:outline-none" role="main">
            {children}
          </main>
        </div>
      </div>
    </RouteGuard>
  );
}
