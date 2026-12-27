import type { Language } from '../context/LanguageContext';

export const pathLanguage = (path: string): Language => /^\/en(?:\/|$)/.test(path) ? 'en' : 'zh';

export function basePath(path: string) {
  const withoutPrefix = path.replace(/^\/en(?=\/|$)/, '') || '/';
  return withoutPrefix.endsWith('/') ? withoutPrefix : withoutPrefix + '/';
}

export function isArticlePath(path: string) {
  return /^\/blog\/[^/]+\/$/.test(basePath(path));
}

// Chinese essays have one URL even when their navigation is displayed in English.
export function languagePath(to: string, language: Language) {
  const path = to.split(/[?#]/, 1)[0];
  if (!path.startsWith('/') || path.startsWith('//')) return to;
  const suffix = to.slice(path.length);
  const prefix = language === 'en' && !isArticlePath(path) ? '/en' : '';
  return prefix + basePath(path) + suffix;
}
