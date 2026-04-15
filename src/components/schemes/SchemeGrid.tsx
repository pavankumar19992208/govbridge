import React from 'react';
import { SchemeCard } from './SchemeCard';
import { SkeletonCard } from '../ui/Spinner';
import type { Scheme } from '../../types';
import { useI18n } from '../../hooks/useI18n';
import { SearchX } from 'lucide-react';

interface SchemeGridProps {
  schemes: Scheme[];
  isLoading?: boolean;
  query?: string;
}

export const SchemeGrid: React.FC<SchemeGridProps> = ({ schemes, isLoading = false, query }) => {
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Loading schemes">
        {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (!schemes.length && query) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4" role="status">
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

  if (!schemes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-4" role="status" aria-label="Empty search state">
        <div className="w-20 h-20 rounded-full bg-primary-light flex items-center justify-center">
          <span className="text-3xl" aria-hidden="true">🏛️</span>
        </div>
        <div>
          <h2 className="text-xl font-semibold text-brand-text">Find Your Government Scheme</h2>
          <p className="text-sm text-brand-text-secondary mt-2 max-w-sm">
            Search by typing, speaking, or uploading a document above. Use the quick prompts to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {query && (
        <p className="text-sm text-brand-text-secondary mb-4">
          {schemes.length} {t('schemes.resultsFor', 'results for')} "{query}"
        </p>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {schemes.map((scheme) => (
          <SchemeCard key={scheme.id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
};
