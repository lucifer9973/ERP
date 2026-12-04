'use client';

import * as React from 'react';
import Link from 'next/link';
import { cn } from '@/design/utils';
import { Button } from '@/design/components';
import { ChevronLeft, Search, Filter, Plus, Download, MoreHorizontal } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  current?: boolean;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
  search?: {
    placeholder?: string;
    onChange?: (value: string) => void;
    value?: string;
  };
  filters?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  search,
  filters,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6',
        className
      )}
    >
      <div className="flex flex-col gap-2">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1 text-sm" aria-label="Breadcrumb">
            <ol className="flex items-center gap-1">
              {breadcrumbs.map((item, index) => (
                <li key={item.label} className="flex items-center gap-1">
                  {index > 0 && <ChevronLeft className="h-4 w-4 text-neutral-400" />}
                  {item.href ? (
                    <Link
                      href={item.href}
                      className={cn(
                        'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200 transition-colors',
                        item.current && 'font-medium text-neutral-900 dark:text-neutral-50'
                      )}
                      aria-current={item.current ? 'page' : undefined}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        'font-medium text-neutral-900 dark:text-neutral-50',
                        item.current
                      )}
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">{title}</h1>
          {description && (
            <p className="text-neutral-500 dark:text-neutral-400 mt-0.5">{description}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
        {search && (
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder={search.placeholder || 'Search...'}
              value={search.value || ''}
              onChange={(e) => search.onChange?.(e.target.value)}
              className="w-full h-10 pl-10 pr-4 rounded-md border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500"
              aria-label={search.placeholder || 'Search'}
            />
          </div>
        )}

        {filters && <div className="flex items-center gap-2 w-full sm:w-auto">{filters}</div>}

        {actions && (
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">{actions}</div>
        )}
      </div>
    </div>
  );
}

export interface PageHeaderActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost';
  icon?: React.ReactNode;
  loading?: boolean;
}

export function PageHeaderAction({
  children,
  variant = 'default',
  icon,
  loading = false,
  className,
  disabled,
  ...props
}: PageHeaderActionProps) {
  return (
    <Button
      variant={variant}
      loading={loading}
      disabled={disabled}
      className={cn('gap-2', className)}
      {...props}
    >
      {icon && !loading && <span className="flex items-center">{icon}</span>}
      {children}
    </Button>
  );
}

export const PageHeaderActions = {
  Primary: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="default" {...props}>
      {children}
    </PageHeaderAction>
  ),
  Secondary: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="secondary" {...props}>
      {children}
    </PageHeaderAction>
  ),
  Outline: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="outline" {...props}>
      {children}
    </PageHeaderAction>
  ),
  Ghost: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="ghost" {...props}>
      {children}
    </PageHeaderAction>
  ),
  Add: ({ ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="default" icon={<Plus className="h-4 w-4" />} {...props}>
      Add
    </PageHeaderAction>
  ),
  Export: ({ ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="outline" icon={<Download className="h-4 w-4" />} {...props}>
      Export
    </PageHeaderAction>
  ),
  Filter: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="ghost" icon={<Filter className="h-4 w-4" />} {...props}>
      {children || 'Filter'}
    </PageHeaderAction>
  ),
  More: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <PageHeaderAction variant="ghost" icon={<MoreHorizontal className="h-4 w-4" />} {...props}>
      {children}
    </PageHeaderAction>
  ),
};
