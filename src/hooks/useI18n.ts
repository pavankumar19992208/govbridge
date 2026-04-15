import { useState, useEffect, useCallback } from 'react';
import type { Language } from '../types';
import { useAppStore } from '../store/useAppStore';

type Translations = Record<string, Record<string, string>>;

const cache: Record<Language, Translations | null> = { en: null, hi: null };
const pendingRequests: Record<Language, Promise<Translations> | null> = { en: null, hi: null };

export function useI18n() {
  const { language } = useAppStore();
  const [translations, setTranslations] = useState<Translations>(cache[language] || {});

  useEffect(() => {
    if (cache[language]) {
      // eslint-disable-next-line
      setTranslations(cache[language]!);
      return;
    }
    
    if (!pendingRequests[language]) {
      pendingRequests[language] = fetch("/locales/" + language + ".json")
        .then((r) => r.json())
        .then((data: Translations) => {
          cache[language] = data;
          return data;
        })
        .catch(() => ({}));
    }
    
    pendingRequests[language]?.then((data) => {
      if (document.activeElement !== document.body) { // Just a sanity/safety structure 
        // Not strictly needed, we just set state
      }
      setTranslations(data);
    });
    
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
