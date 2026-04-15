import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ExternalLink } from 'lucide-react';
import type { Scheme } from '../../types';
import { CATEGORIES } from '../../constants';
import { Badge, DeadlineBadge, EligibilityBadge } from '../ui/Badge';
import { useAppStore } from '../../store/useAppStore';
import { cn, truncate } from '../../utils';
import { useI18n } from '../../hooks/useI18n';

interface SchemeCardProps {
  scheme: Scheme;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({ scheme }) => {
  const { savedSchemes, toggleSaveScheme, language } = useAppStore();
  const { t } = useI18n();
  const isSaved = savedSchemes.includes(scheme.id);
  const catMeta = CATEGORIES[scheme.category] || CATEGORIES.social;
  const name = language === 'hi' && scheme.name_hi ? scheme.name_hi : scheme.name;

  return (
    <article
      className={cn(
        'card-hover flex flex-col gap-3 p-5 group',
        'relative overflow-hidden'
      )}
      aria-label={`Scheme: ${name}`}
    >
      {/* Top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-card"
        style={{ backgroundColor: catMeta.color }}
        aria-hidden="true"
      />

      {/* Header: category badge + save */}
      <div className="flex items-center justify-between mt-1">
        <Badge category={scheme.category}>{catMeta.label}</Badge>
        <button
          onClick={(e) => { e.preventDefault(); toggleSaveScheme(scheme.id); }}
          aria-label={isSaved ? 'Remove from saved' : t('schemes.save')}
          aria-pressed={isSaved}
          className={cn(
            'p-1.5 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
            isSaved ? 'text-error' : 'text-brand-text-hint hover:text-error'
          )}
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </div>

      {/* Ministry */}
      <p className="text-xs text-brand-text-secondary font-medium">{scheme.ministry}</p>

      {/* Scheme name */}
      <h2 className="text-base font-semibold text-brand-text leading-snug line-clamp-2">
        {name}
      </h2>

      {/* Benefit summary */}
      <p className="text-sm text-brand-text-secondary leading-relaxed flex-1">
        {truncate(scheme.benefit_summary, 100)}
      </p>

      {/* Eligibility bar */}
      <EligibilityBadge score={scheme.eligibility_confidence} />

      {/* Footer: deadline + explore */}
      <div className="flex items-center justify-between mt-1">
        {scheme.days_to_deadline !== undefined ? (
          <DeadlineBadge daysRemaining={scheme.days_to_deadline} />
        ) : (
          <span className="text-xs text-brand-text-hint">{scheme.benefit_amount || 'See details'}</span>
        )}
        <Link
          to={`/scheme/${scheme.id}`}
          aria-label={`Explore ${name}`}
          className={cn(
            'inline-flex items-center gap-1 px-3 py-1.5 rounded-input text-sm font-medium',
            'bg-primary text-white hover:bg-primary-hover transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1'
          )}
        >
          {t('schemes.explore', 'Explore')}
          <ExternalLink size={12} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};
