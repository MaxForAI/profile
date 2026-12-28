import posts, { archiveLinks, xNotes, type ArchiveLink, type Post } from 'virtual:posts';
import { articles, research } from './profile';
import { featuredWork } from './work';
import { singleLanguageArticle } from '../utils/languagePath';

type XArticle = (typeof articles)[number] & { summary?: string; related?: string };
export type Entry = Post | ArchiveLink | XArticle;

export const postsByLanguage = {
  zh: posts.filter(post => post.language === 'zh'),
  en: posts.filter(post => post.language === 'en' || singleLanguageArticle(post.path)),
};

function withSources(editions: Post[]): Entry[] {
  return [...editions, ...archiveLinks, ...articles.map(article => ({ ...article, ...xNotes[article.href] }))]
    .sort((a, b) => b.date.localeCompare(a.date));
}

// A translation represents the same article, including in result counts and project filters.
export const entriesByLanguage = { zh: withSources(postsByLanguage.zh), en: withSources(postsByLanguage.en) };
export const entries = entriesByLanguage.zh;

export const projectsWithReading = [...featuredWork, ...research]
  .filter(project => entries.some(entry => entry.related === project.slug));

export function relatedProject(slug?: string) {
  if (!slug) return;
  const project = projectsWithReading.find(item => item.slug === slug);
  if (!project) throw new Error('Unknown related project: ' + slug);
  return project;
}
