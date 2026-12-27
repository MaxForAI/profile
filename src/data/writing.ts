import posts, { archiveLinks, xNotes, type ArchiveLink, type Post } from 'virtual:posts';
import { articles, research } from './profile';
import { featuredWork } from './work';

type XArticle = (typeof articles)[number] & { summary?: string; related?: string };
export type Entry = Post | ArchiveLink | XArticle;

export const entries: Entry[] = [
  ...posts, ...archiveLinks, ...articles.map(article => ({ ...article, ...xNotes[article.href] })),
].sort((a, b) => b.date.localeCompare(a.date));

export const projectsWithReading = [...featuredWork, ...research]
  .filter(project => entries.some(entry => entry.related === project.slug));

export function relatedProject(slug?: string) {
  if (!slug) return;
  const project = projectsWithReading.find(item => item.slug === slug);
  if (!project) throw new Error('Unknown related project: ' + slug);
  return project;
}
