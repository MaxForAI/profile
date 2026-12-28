import type { Language } from '../context/LanguageContext';
import posts from 'virtual:posts';

export const pathLanguage = (path: string): Language => /^\/en(?:\/|$)/.test(path) ? 'en' : 'zh';

export function basePath(path: string) {
  const withoutPrefix = path.replace(/^\/en(?=\/|$)/, '') || '/';
  return withoutPrefix.endsWith('/') ? withoutPrefix : withoutPrefix + '/';
}

export function isArticlePath(path: string) {
  return /^\/blog\/[^/]+\/$/.test(basePath(path));
}

export const translatedArticles = new Set(posts.filter(post => post.language === 'en').map(post => basePath(post.path)));

// Untranslated essays, including the private archive, have only their original URL.
export function singleLanguageArticle(path: string) {
  return isArticlePath(path) && !translatedArticles.has(basePath(path));
}

export function languagePath(to: string, language: Language) {
  const path = to.split(/[?#]/, 1)[0];
  if (!path.startsWith('/') || path.startsWith('//')) return to;
  const suffix = to.slice(path.length);
  const prefix = language === 'en' && !singleLanguageArticle(path) ? '/en' : '';
  return prefix + basePath(path) + suffix;
}
