'use client';

import * as React from 'react';
import { cn } from '@/design/utils';

export interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
  color?: 'brand' | 'success' | 'warning' | 'error' | 'info';
  className?: string;
  'aria-label'?: string;
}

const colorClasses = {
  brand: 'text-brand-600 dark:text-brand-400',
  success: 'text-success-600 dark:text-success-400',
  warning: 'text-warning-600 dark:text-warning-400',
  error: 'text-error-600 dark:text-error-400',
  info: 'text-info-600 dark:text-info-400',
};

const bgColorClasses = {
  brand: 'bg-brand-100 dark:bg-brand-900/30',
  success: 'bg-success-100 dark:bg-success-900/30',
  warning: 'bg-warning-100 dark:bg-warning-900/30',
  error: 'bg-error-100 dark:bg-error-900/30',
  info: 'bg-info-100 dark:bg-info-900/30',
};

export function ProgressRing({
  value,
  size = 100,
  strokeWidth = 8,
  showLabel = true,
  label,
  color = 'brand',
  className,
  'aria-label': ariaLabel,
}: ProgressRingProps) {
  const clampedValue = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clampedValue / 100) * circumference;

  const displayLabel = label ?? (showLabel ? `${clampedValue}%` : '');

  return (
    <div
      className={cn('inline-flex items-center justify-center', className)}
      role="img"
      aria-label={ariaLabel ?? `Progress: ${clampedValue}%`}
    >
      <svg width={size} height={size} className="transform -rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className={cn(bgColorClasses[color], 'dark:opacity-50')}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(colorClasses[color], 'transition-all duration-500 ease-out')}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
          }}
        />
      </svg>
      {displayLabel && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span
            className={cn(
              'font-bold',
              colorClasses[color],
              size < 60 ? 'text-xs' : size < 100 ? 'text-sm' : 'text-lg'
            )}
          >
            {displayLabel}
          </span>
        </span>
      )}
    </div>
  );
}

export interface CircularProgressProps extends ProgressRingProps {
  indeterminate?: boolean;
}

export function CircularProgress({
  value,
  indeterminate = false,
  size = 40,
  strokeWidth = 4,
  color = 'brand',
  className,
  'aria-label': ariaLabel,
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  if (indeterminate) {
    return (
      <svg
        width={size}
        height={size}
        className={cn('animate-spin', className)}
        role="progressbar"
        aria-label={ariaLabel ?? 'Loading'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={undefined}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          className={colorClasses[color]}
        />
      </svg>
    );
  }

  return (
    <ProgressRing
      value={value}
      size={size}
      strokeWidth={strokeWidth}
      color={color}
      className={className}
      aria-label={ariaLabel}
      showLabel={false}
    />
  );
}
