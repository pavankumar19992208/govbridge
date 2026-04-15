import React from 'react';
import { cn } from '../../utils';

// ─────────────────────────────────────────────────────────────────────────────
// Spinner — animated SVG loading indicator
// ─────────────────────────────────────────────────────────────────────────────

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Generic animated spinner for button/inline loading states.
 *
 * @example
 * ```tsx
 * <Spinner size="sm" />
 * ```
 */
export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className }) => {
  const sizeMap: Record<NonNullable<SpinnerProps['size']>, string> = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };
  return (
    <svg
      className={cn('animate-spin text-current', sizeMap[size], className)}
      fill="none"
      viewBox="0 0 24 24"
      aria-label="Loading"
      role="status"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// SkeletonCard — legacy export kept for backward compatibility
// New code should use SkeletonSchemeCard from SkeletonLoader.tsx
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Legacy skeleton card placeholder.
 * @deprecated Use {@link SkeletonSchemeCard} from `../ui/SkeletonLoader` instead.
 */
export const SkeletonCard: React.FC = () => (
  <div
    className="card p-5 space-y-3 animate-pulse"
    role="status"
    aria-busy="true"
    aria-label="Loading scheme"
    data-testid="skeleton-card"
  >
    <div className="skeleton h-4 w-20 rounded-pill" aria-hidden="true" />
    <div className="skeleton h-5 w-3/4" aria-hidden="true" />
    <div className="skeleton h-4 w-full" aria-hidden="true" />
    <div className="skeleton h-4 w-2/3" aria-hidden="true" />
    <div className="skeleton h-2 w-full rounded-pill mt-2" aria-hidden="true" />
    <div className="flex justify-between mt-3" aria-hidden="true">
      <div className="skeleton h-6 w-20 rounded-pill" />
      <div className="skeleton h-8 w-24 rounded-input" />
    </div>
    <span className="sr-only">Loading scheme, please wait</span>
  </div>
);
