import React from 'react';
import { cn } from '../../utils';
import type { Category } from '../../types';
import { CATEGORIES } from '../../constants';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'category';
  category?: Category;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', category, className }) => {
  const catStyle = category ? CATEGORIES[category] : null;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-pill text-xs font-semibold',
        variant === 'success' && 'bg-green-100 text-success',
        variant === 'warning' && 'bg-amber-100 text-warning',
        variant === 'error' && 'bg-red-100 text-error',
        variant === 'default' && 'bg-brand-bg text-brand-text-secondary border border-brand-border',
        className
      )}
      style={
        catStyle
          ? { backgroundColor: catStyle.bg, color: catStyle.color }
          : undefined
      }
    >
      {children}
    </span>
  );
};

interface DeadlineBadgeProps {
  daysRemaining: number | null;
  className?: string;
}

export const DeadlineBadge: React.FC<DeadlineBadgeProps> = ({ daysRemaining, className }) => {
  if (daysRemaining === null || daysRemaining < 0) return null;
  const urgent = daysRemaining <= 7;
  const soon = daysRemaining <= 30;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-pill text-xs font-semibold',
        urgent ? 'bg-red-100 text-error' : soon ? 'bg-amber-100 text-warning' : 'bg-green-100 text-success',
        className
      )}
      aria-label={`Closing in ${daysRemaining} days`}
    >
      ⏳ {daysRemaining}d left
    </span>
  );
};

interface EligibilityBadgeProps {
  score: number;
  className?: string;
}

export const EligibilityBadge: React.FC<EligibilityBadgeProps> = ({ score, className }) => {
  const color = score >= 70 ? '#1D7A4E' : score >= 40 ? '#B45309' : '#C0392B';
  const bg = score >= 70 ? '#E6F7ED' : score >= 40 ? '#FEF3E2' : '#FBEAE9';
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-center justify-between text-xs text-brand-text-secondary">
        <span>Match</span>
        <span style={{ color }} className="font-semibold">{score}%</span>
      </div>
      <div className="w-full bg-brand-border rounded-pill h-1.5" role="progressbar" aria-valuenow={score} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-1.5 rounded-pill transition-all duration-300" style={{ width: `${score}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};
