import { useState, useEffect, useCallback } from 'react';
import type { Language } from '../types';
import { useAppStore } from '../store/useAppStore';

type Translations = Record<string, Record<string, string>>;

const cache: Record<Language, Translations | null> = { en: null, hi: null };

export function useI18n() {
  const { language } = useAppStore();
  const [translations, setTranslations] = useState<Translations>(cache[language] || {});

  useEffect(() => {
    if (cache[language]) {
      setTranslations(cache[language]!);
      return;
    }
    fetch(`/locales/${language}.json`)
      .then((r) => r.json())
      .then((data: Translations) => {
        cache[language] = data;
        setTranslations(data);
      })
      .catch(() => {});
  }, [language]);

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const [section, field] = key.split('.');
      return translations[section]?.[field] ?? fallback ?? key;
    },
    [translations]
  );

  return { t, language };
}
