import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { singleLanguageArticle, languagePath, pathLanguage } from '../utils/languagePath';
import { useHydrated } from '../utils/useHydrated';

export type Language = 'zh' | 'en';

const LanguageContext = createContext<{
  language: Language;
  alternatePath?: string;
  toggleLanguage: () => void;
} | null>(null);

function browserLanguage(): Language {
  try {
    const saved = localStorage.getItem('preferredLanguage');
    if (saved === 'en' || saved === 'zh') return saved;
  } catch {
    // Private browsing may block storage. The switch still works in this tab.
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { pathname, search, hash, state } = useLocation();
  const hydrated = useHydrated();
  const reader = singleLanguageArticle(pathname);
  const preferred = useSyncExternalStore<Language>(subscribe, () =>
    state?.readerLanguage === 'en' || state?.readerLanguage === 'zh' ? state.readerLanguage : browserLanguage(), () => 'zh');
  const [choice, setChoice] = useState<Language>();
  const language = reader ? choice ?? preferred : pathLanguage(pathname);
  const next = language === 'zh' ? 'en' : 'zh';
  const alternatePath = reader ? undefined : languagePath(pathname, next) + (hydrated ? search + hash : '');

  useEffect(() => {
    document.documentElement.lang = reader || language === 'zh' ? 'zh-CN' : 'en';
  }, [language, reader]);

  function toggleLanguage() {
    setChoice(reader ? next : undefined);
    try {
      localStorage.setItem('preferredLanguage', next);
    } catch {
      // Use the current session only.
    }
  }

  return <LanguageContext.Provider value={{ language, alternatePath, toggleLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error('useLanguage must be used within a LanguageProvider');
  return value;
}
