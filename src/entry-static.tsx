import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { sitePaths, projectPages, origin, pageMetadata, publicPosts } from './data/pageMetadata';
import { headTags } from './data/headTags';
import { basePath, languagePath } from './utils/languagePath';
import { featuredWork } from './data/work';
import { research } from './data/profile';
import { calculatorPath, guide } from './data/calculator';
import posts from 'virtual:posts';

const translated = [...sitePaths, ...sitePaths.map(path => languagePath(path, 'en'))];
export const paths = [...translated, ...posts.map(post => post.path)];
// Drafts stay out of all public discovery files, including in preview builds.
const collections = Object.fromEntries(['/', '/en/', '/blog/', '/en/blog/'].map(path => {
  const language = path.startsWith('/en/') ? 'en' : 'zh';
  const dates = publicPosts.filter(post => post.language === language)
    .map(post => post.updated ?? post.published ?? '');
  return [path, dates.reduce((latest, date) => date > latest ? date : latest, '2026-12-29')];
}));
export const catalog = {
  origin,
  paths: translated.filter(path => !guide?.draft || basePath(path) !== calculatorPath),
  collections,
  projects: Object.entries(projectPages).map(([path, project]) => ({
    path, updated: project.updated, title: project.title, description: project.description,
  })),
  work: featuredWork.map(({ title, detail, path }) => ({
    title, description: detail.purpose.en, path, updated: detail.updated,
  })),
  research: research.map(({ title, description, href }) => ({ title, description: description.en, href })),
  posts: publicPosts.map(({ title, path, language, published, updated, original, syndication, summary, topic }) =>
    ({ title, path, language, published, updated, original, syndication, summary, topic })),
};

export function render(path: string) {
  const body = renderToString(<StaticRouter location={path}><App /></StaticRouter>);
  const page = pageMetadata(path);
  return { body, page, tags: headTags(page) };
}
