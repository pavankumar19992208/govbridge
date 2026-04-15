import React from 'react';
import { cn } from '../../utils';

export const Spinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  size = 'md',
  className,
}) => {
  const sizeMap = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <svg
      className={cn('animate-spin', sizeMap[size], className)}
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

export const SkeletonCard: React.FC = () => (
  <div className="card p-5 space-y-3 animate-pulse" aria-busy="true" aria-label="Loading scheme">
    <div className="skeleton h-4 w-20 rounded-pill" />
    <div className="skeleton h-5 w-3/4" />
    <div className="skeleton h-4 w-full" />
    <div className="skeleton h-4 w-2/3" />
    <div className="skeleton h-2 w-full rounded-pill mt-2" />
    <div className="flex justify-between mt-3">
      <div className="skeleton h-6 w-20 rounded-pill" />
      <div className="skeleton h-8 w-24 rounded-input" />
    </div>
  </div>
);
