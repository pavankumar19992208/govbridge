import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Home, CheckSquare } from 'lucide-react';
import { cn } from '../../utils';
import { useI18n } from '../../hooks/useI18n';

export const BottomNav: React.FC = () => {
  const { t } = useI18n();

  const items = [
    { to: '/', icon: Home, label: t('nav.appName', 'Home') },
    { to: '/saved', icon: Heart, label: t('nav.saved', 'Saved') },
    { to: '/tasks', icon: CheckSquare, label: t('nav.tasks', 'Tasks') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-brand-surface border-t border-brand-border md:hidden" aria-label="Bottom navigation">
      <div className="flex items-center justify-around py-2">
        {items.map(({ to, icon: Icon, label }) => (
          <Link
            key={to}
            to={to}
            aria-label={label}
            className={cn(
              'flex flex-col items-center gap-0.5 px-4 py-2 rounded-input',
              'text-brand-text-secondary hover:text-primary transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1'
            )}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};
