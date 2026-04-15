import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, CheckSquare, User } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../hooks/useI18n';
import { cn } from '../../utils';

interface NavbarProps {
  onProfileOpen: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onProfileOpen }) => {
  const { savedSchemes, setLanguage, language } = useAppStore();
  const { t } = useI18n();

  const toggleLanguage = () => setLanguage(language === 'en' ? 'hi' : 'en');

  return (
    <nav
      className="sticky top-0 z-40 w-full bg-brand-surface border-b border-brand-border"
      aria-label="Main navigation"
    >
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
          aria-label="GovBridge home"
        >
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="6" fill="#1B6CA8" />
            <path d="M14 4C9.582 4 6 7.582 6 12s3.582 8 8 8 8-3.582 8-8-3.582-8-8-8zm0 14c-3.314 0-6-2.686-6-6s2.686-6 6-6 6 2.686 6 6-2.686 6-6 6z" fill="white" />
            <circle cx="14" cy="12" r="3" fill="white" />
            <path d="M10 22h8v2h-8z" fill="white" />
          </svg>
          <span className="font-bold text-brand-text text-lg leading-tight hidden sm:block">
            {t('nav.appName', 'GovBridge')}
          </span>
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Language toggle */}
        <button
          onClick={toggleLanguage}
          aria-label={`Switch to ${language === 'en' ? 'Hindi' : 'English'}`}
          className={cn(
            'flex items-center gap-1 px-3 py-1.5 rounded-pill border text-sm font-medium',
            'border-brand-border hover:border-primary hover:text-primary transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1'
          )}
        >
          <span>{language === 'en' ? 'EN' : 'हि'}</span>
          <span className="text-brand-text-hint">/</span>
          <span className="text-brand-text-hint">{language === 'en' ? 'हि' : 'EN'}</span>
        </button>

        {/* Tasks */}
        <Link
          to="/tasks"
          aria-label={t('nav.tasks')}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-input text-brand-text-secondary hover:text-brand-text hover:bg-brand-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
        >
          <CheckSquare size={18} aria-hidden="true" />
          <span className="text-sm hidden md:block">{t('nav.tasks')}</span>
        </Link>

        {/* Saved */}
        <Link
          to="/saved"
          aria-label={`${t('nav.saved')} (${savedSchemes.length} schemes)`}
          className="relative flex items-center gap-1.5 px-2 py-1.5 rounded-input text-brand-text-secondary hover:text-brand-text hover:bg-brand-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1"
        >
          <Heart size={18} aria-hidden="true" />
          <span className="text-sm hidden md:block">{t('nav.saved')}</span>
          {savedSchemes.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white text-[10px] font-bold">
              {savedSchemes.length}
            </span>
          )}
        </Link>

        {/* Profile */}
        <button
          onClick={onProfileOpen}
          aria-label={t('nav.profile')}
          className="flex items-center justify-center w-9 h-9 rounded-full bg-primary text-white hover:bg-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <User size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
};
