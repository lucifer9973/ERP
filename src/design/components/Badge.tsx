'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/design/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-brand-100 text-brand-800 hover:bg-brand-200 dark:bg-brand-900 dark:text-brand-200',
        secondary:
          'border-transparent bg-neutral-100 text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-200',
        destructive:
          'border-transparent bg-error-50 text-error-700 hover:bg-error-100 dark:bg-error-900/30 dark:text-error-400',
        outline:
          'border-neutral-300 text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:text-neutral-300 dark:hover:bg-neutral-800',
        success:
          'border-transparent bg-success-50 text-success-700 hover:bg-success-100 dark:bg-success-900/30 dark:text-success-400',
        warning:
          'border-transparent bg-warning-50 text-warning-700 hover:bg-warning-100 dark:bg-warning-900/30 dark:text-warning-400',
        info: 'border-transparent bg-info-50 text-info-700 hover:bg-info-100 dark:bg-info-900/30 dark:text-info-400',
      },
      size: {
        default: 'h-6 px-2.5',
        sm: 'h-5 px-2 text-[11px]',
        lg: 'h-7 px-3 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size, className }))} {...props} />;
}

export { Badge, badgeVariants };
