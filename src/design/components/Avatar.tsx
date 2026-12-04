'use client';

import * as React from 'react';
import { cn } from '@/design/utils';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  alt?: string;
  fallback?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
}

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

const shapeClasses = {
  circle: 'rounded-full',
  square: 'rounded-lg',
};

function Avatar({
  className,
  src,
  alt,
  fallback,
  size = 'md',
  shape = 'circle',
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = React.useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const fallbackContent = fallback || (alt ? getInitials(alt) : '?');

  if (!src || imageError) {
    return (
      <div
        className={cn(
          'inline-flex items-center justify-center font-medium bg-brand-100 text-brand-700',
          'dark:bg-brand-900 dark:text-brand-300',
          sizeClasses[size],
          shapeClasses[shape],
          className
        )}
        {...props}
      >
        {fallbackContent}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'inline-block overflow-hidden',
        shapeClasses[shape],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <img
        src={src}
        alt={alt || ''}
        onError={() => setImageError(true)}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </div>
  );
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

function AvatarGroup({ className, max = 5, size = 'md', children, ...props }: AvatarGroupProps) {
  const kids = React.Children.toArray(children).filter(React.isValidElement);
  const visible = kids.slice(0, max);
  const remaining = kids.length - max;

  const overlapStyle = { marginLeft: '-8px' } as React.CSSProperties;

  return (
    <div className={cn('flex items-center', className)} {...props}>
      {visible.map((child, index) => {
        const childProps = child.props as Record<string, unknown>;
        const childClassName =
          `${(childProps.className as string) || ''} ${index > 0 ? 'border-2 border-white dark:border-neutral-900 -ml-2' : ''} ${(childProps.className as string) || ''}`.trim();
        return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, {
          key: child.key || index,
          className: childClassName,
        });
      })}
      {remaining > 0 && (
        <div
          className={cn(
            'inline-flex items-center justify-center font-medium bg-neutral-100 text-neutral-600 border-2 border-white dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-900',
            sizeClasses[size],
            shapeClasses.circle,
            'ml-2'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}

export { Avatar, AvatarGroup };
