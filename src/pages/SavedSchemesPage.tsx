import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSavedSchemes } from '../api/schemes';
import { SchemeGrid } from '../components/schemes/SchemeGrid';
import { useAppStore } from '../store/useAppStore';
import { useI18n } from '../hooks/useI18n';
import { Heart } from 'lucide-react';

export const SavedSchemesPage: React.FC = () => {
  const { savedSchemes } = useAppStore();
  const { t } = useI18n();

  const { data: schemes, isLoading } = useQuery({
    queryKey: ['savedSchemes', savedSchemes],
    queryFn: getSavedSchemes,
    enabled: savedSchemes.length > 0,
  });

  return (
    <main id="main-content" className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-brand-text mb-6 flex items-center gap-2">
        <Heart size={22} className="text-error" aria-hidden="true" />
        {t('saved.title')}
      </h1>
      {savedSchemes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center gap-4" role="status">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
            <Heart size={28} className="text-error/40" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-brand-text">{t('saved.empty')}</p>
            <p className="text-sm text-brand-text-secondary mt-1">{t('saved.emptyHint')}</p>
          </div>
        </div>
      ) : (
        <SchemeGrid schemes={schemes || []} isLoading={isLoading} />
      )}
    </main>
  );
};
