import React from 'react';
import { QUICK_PROMPTS } from '../../constants';
import { useI18n } from '../../hooks/useI18n';
import { cn } from '../../utils';

interface QuickPromptsProps {
  onSelect: (prompt: string) => void;
  className?: string;
}

export const QuickPrompts: React.FC<QuickPromptsProps> = ({ onSelect, className }) => {
  const { t, language } = useI18n();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="text-xs font-medium text-brand-text-hint px-1">{t('quickPrompts.title', 'Quick searches')}</p>
      <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect(language === 'hi' ? p.label_hi : p.label)}
            aria-label={`Quick search: ${p.label}`}
            className={cn(
              'flex-none inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill',
              'text-xs font-medium border border-brand-border bg-brand-surface',
              'hover:border-primary hover:bg-primary-light hover:text-primary',
              'transition-all duration-200 whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1'
            )}
          >
            <span aria-hidden="true">{p.icon}</span>
            {language === 'hi' ? p.label_hi : p.label}
          </button>
        ))}
      </div>
    </div>
  );
};
