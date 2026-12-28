import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { bilingualPaths, origin, pageMetadata, publicPosts } from './data/pageMetadata';
import { headTags } from './data/headTags';
import { languagePath } from './utils/languagePath';
import { featuredWork } from './data/work';
import { research } from './data/profile';
import posts from 'virtual:posts';

const translated = [...bilingualPaths, ...bilingualPaths.map(path => languagePath(path, 'en'))];
export const paths = [...translated, ...posts.map(post => post.path)];
export const catalog = {
  origin,
  paths: translated,
  work: featuredWork.map(({ title, detail, path }) => ({
    title, description: detail.purpose.en, path, updated: detail.updated,
  })),
  research: research.map(({ title, description, href }) => ({ title, description: description.en, href })),
  posts: publicPosts.map(({ title, path, published, updated, original, syndication, summary, topic }) =>
    ({ title, path, published, updated, original, syndication, summary, topic })),
};

export function render(path: string) {
  const body = renderToString(<StaticRouter location={path}><App /></StaticRouter>);
  const page = pageMetadata(path);
  return { body, page, tags: headTags(page) };
}
