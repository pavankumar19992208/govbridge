import React from 'react';
import { cn } from '../../utils';

// ─────────────────────────────────────────────────────────────────────────────
// SkeletonSchemeCard — animated shimmer placeholder for scheme cards
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A fully accessible skeleton loader that mimics the layout of a SchemeCard.
 *
 * Accessibility:
 *  - `role="status"` announces loading state to screen readers
 *  - `aria-busy="true"` signals the region is updating
 *  - `aria-label` provides descriptive text for assistive technology
 *  - Decorative shimmer elements use `aria-hidden="true"`
 */
export const SkeletonSchemeCard: React.FC<{ className?: string }> = ({ className }) => (
  <div
    className={cn(
      'relative overflow-hidden rounded-card border border-brand-border bg-brand-surface p-5',
      'flex flex-col gap-3',
      className,
    )}
    role="status"
    aria-busy="true"
    aria-label="Loading scheme"
    data-testid="skeleton-card"
  >
    {/* Shimmer overlay */}
    <div
      className="absolute inset-0 -translate-x-full animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent"
      aria-hidden="true"
    />

    {/* Top accent bar */}
    <div className="absolute top-0 left-0 right-0 h-1 rounded-t-card skeleton" aria-hidden="true" />

    {/* Category badge + save button row */}
    <div className="flex items-center justify-between mt-1" aria-hidden="true">
      <div className="skeleton h-5 w-20 rounded-pill" />
      <div className="skeleton h-7 w-7 rounded-full" />
    </div>

    {/* Ministry */}
    <div className="skeleton h-3.5 w-40" aria-hidden="true" />

    {/* Scheme name */}
    <div className="space-y-1.5" aria-hidden="true">
      <div className="skeleton h-5 w-full" />
      <div className="skeleton h-5 w-4/5" />
    </div>

    {/* Benefit summary */}
    <div className="space-y-1.5 flex-1" aria-hidden="true">
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-5/6" />
      <div className="skeleton h-4 w-3/4" />
    </div>

    {/* Eligibility bar */}
    <div className="skeleton h-2 w-full rounded-pill mt-1" aria-hidden="true" />

    {/* Footer: deadline + explore button */}
    <div className="flex items-center justify-between mt-1" aria-hidden="true">
      <div className="skeleton h-5 w-24 rounded-pill" />
      <div className="skeleton h-8 w-24 rounded-input" />
    </div>

    {/* Screen reader text */}
    <span className="sr-only">Loading scheme card, please wait</span>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// SkeletonGrid — renders N skeleton cards in the 3-column grid layout
// ─────────────────────────────────────────────────────────────────────────────

interface SkeletonGridProps {
  /** Number of skeleton cards to render (default: 6) */
  count?: number;
}

/**
 * Renders a responsive grid of SkeletonSchemeCard placeholders.
 * The grid container uses `aria-live="polite"` so a screen reader will
 * announce when real content replaces the skeletons.
 */
export const SkeletonGrid: React.FC<SkeletonGridProps> = ({ count = 6 }) => (
  <div
    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    aria-live="polite"
    aria-label="Loading government schemes"
  >
    {Array.from({ length: count }, (_, i) => (
      <SkeletonSchemeCard key={i} />
    ))}
  </div>
);
