import React from 'react';
import { SchemeCard } from './SchemeCard';
import { SkeletonSchemeCard, SkeletonGrid } from '../ui/SkeletonLoader';
import type { Scheme } from '../../types';
import { useI18n } from '../../hooks/useI18n';
import { SearchX } from 'lucide-react';

interface SchemeGridProps {
  schemes: Scheme[];
  isLoading?: boolean;
  query?: string;
}

/**
 * Renders a responsive grid of scheme cards with skeleton loading states.
 *
 * Loading behaviour:
 * - Initial load (no existing schemes): shows 6 skeleton cards
 * - Load More (existing schemes present): appends 3 skeleton cards below
 *
 * Accessibility:
 * - Container uses `aria-live="polite"` for screen reader announcements
 * - Skeleton cards have `aria-busy="true"` and `role="status"`
 * - Empty/no-results states use `role="status"` for announcements
 */
export const SchemeGrid: React.FC<SchemeGridProps> = ({
  schemes,
  isLoading = false,
  query,
}) => {
  const { t } = useI18n();

  // ── Initial loading: no results yet ────────────────────────────────────────
  if (isLoading && !schemes.length) {
    return <SkeletonGrid count={6} />;
  }

  // ── No results after search ─────────────────────────────────────────────────
  if (!schemes.length && query) {
    return (
      <div
        className="flex flex-col items-center justify-center py-16 text-center gap-4"
        role="status"
        aria-live="polite"
      >
        <div className="w-16 h-16 rounded-full bg-brand-bg flex items-center justify-center">
          <SearchX size={28} className="text-brand-text-hint" aria-hidden="true" />
        </div>
        <div>
          <p className="font-semibold text-brand-text">{t('schemes.noResults')}</p>
          <p className="text-sm text-brand-text-secondary mt-1">{t('schemes.noResultsHint')}</p>
        </div>
      </div>
    );
  }

  // ── Empty (no query yet) ────────────────────────────────────────────────────
  if (!schemes.length) {
    return (
      <div
        className="flex flex-col items-center justify-center py-20 text-center gap-4"
        role="status"
        aria-label="Empty search state"
      >
        <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center">
          <span className="text-3xl" aria-hidden="true">🏛️</span>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-brand-text">Find Your Government Scheme</h2>
          <p className="text-sm text-brand-text-secondary mt-2 max-w-sm">
            Search by typing, speaking, or uploading a document above. Use the quick prompts to
            get started.
          </p>
        </div>
      </div>
    );
  }

  // ── Results (with optional Load-More skeleton appended below) ───────────────
  return (
    <div aria-live="polite" aria-label="Search results">
      {query && (
        <p className="text-sm text-brand-text-secondary mb-4">
          {schemes.length} {t('schemes.resultsFor', 'results for')} &quot;{query}&quot;
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Existing scheme cards */}
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}

        {/* Inline skeleton cards during Load More ─ appears below existing results */}
        {isLoading &&
          Array.from({ length: 3 }, (_, i) => (
            <SkeletonSchemeCard key={`skeleton-more-${i}`} />
          ))}
      </div>
    </div>
  );
};
