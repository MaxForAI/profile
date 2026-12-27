import posts, { previewOnly } from 'virtual:posts';
import { projectContents, type ProjectContent } from './projectContent';
import { profile, research } from './profile';
import { featuredWork } from './work';
import { relatedProject } from './writing';
import { basePath, languagePath, pathLanguage } from '../utils/languagePath';

export const origin = 'https://maxforai.com';
export const projectPages: Record<string, ProjectContent> = {
  '/project-one/': projectContents.projectOne,
  '/project-two/': projectContents.projectTwo,
  '/project-three/': projectContents.projectThree,
  '/project-four/': projectContents.projectFour,
};
export const bilingualPaths = ['/', ...featuredWork.map(work => work.path), ...Object.keys(projectPages), '/blog/'];
export const publicPosts = posts.filter(post => !post.draft);
const authorUrl = origin + '/';
const authorId = authorUrl + '#author';
const websiteId = authorUrl + '#website';
const reference = (id: string) => ({ '@id': id });
const author = {
  '@type': 'Person', '@id': authorId, name: 'Max Liu', alternateName: 'MaxForAI',
  url: authorUrl, image: origin + '/images/profile.webp',
  sameAs: [profile.github, profile.x, profile.rednote, profile.linkedin],
};
const website = {
  '@type': 'WebSite', '@id': websiteId, url: authorUrl, name: 'MaxForAI',
  inLanguage: ['zh-CN', 'en'], publisher: reference(authorId),
};

function breadcrumb(url: string, name: string, home: string, blog?: string) {
  const items = [{ name: 'MaxForAI', item: home }];
  if (blog) items.push({ name: '博客', item: blog });
  items.push({ name, item: url });
  return {
    '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })),
  };
}

export function pageMetadata(pathname: string) {
  const path = basePath(pathname);
  const locale = pathLanguage(pathname);
  const zh = locale === 'zh';
  const language = zh ? 'zh-CN' : 'en';
  const home = origin + languagePath('/', locale);
  const url = origin + languagePath(path, locale);
  const project = projectPages[path];
  const work = featuredWork.find(item => item.path === path);
  const post = zh ? posts.find(item => item.path === path) : undefined;
  const subject = relatedProject(post?.related);
  const homePage = path === '/';
  const blog = path === '/blog/';
  const bilingual = bilingualPaths.includes(path);
  const found = Boolean(bilingual || post);
  const image = origin + (post?.cover ?? (project ? '/images/projects/project' + project.projectNumber + '.jpg'
    : work ? '/images/frames/' + work.slug + '.webp' : '/images/work-index.png'));
  const name = homePage ? 'Max Liu'
    : blog ? (zh ? '博客' : 'Blog')
    : work?.title ?? project?.title[locale] ?? post?.title ?? '404';
  const title = homePage
    ? (zh ? 'Max Liu（MaxForAI）· AI 产品、开源工具与写作' : 'Max Liu (MaxForAI) · AI projects, open source and writing')
    : blog ? (zh ? 'Max Liu 的博客 · AI 产品实测与开源工具 | 01Founder' : 'Blog · AI tools and experiments | Max Liu · 01Founder')
    : work ? work.detail.pageTitle[locale] + ' | MaxForAI'
    : post?.channel ? name + ' | ' + post.channel + ' · Max Liu' : name + ' | Max Liu';
  const description = homePage
    ? (zh ? 'Max Liu（MaxForAI）开发 MicaRun、Tokenless 和 Open3DAssets，参与 iBench 评测，在公众号 01Founder 写 Mac 本地推理、AI 编程与产品实测。'
      : 'Max Liu builds MicaRun, Tokenless and Open3DAssets, contributes to iBench and writes about local inference on Mac, coding agents and AI products on 01Founder.')
    : blog ? (zh ? 'Max Liu（MaxForAI）在公众号 01Founder 写 AI 产品实测。这里收录 Claude Code 的 Token 用量、Mac 本地推理、用 Codex 找 3D 模型和验收 AI 代码的实验与复盘。'
      : 'Max Liu (MaxForAI), author of 01Founder, writes in Chinese about Claude Code token usage, local AI on Mac, working with 3D assets in Codex and testing AI-generated software.')
    : work?.detail.purpose[locale] ?? project?.description[locale] ?? post?.summary ?? (zh ? '页面不存在' : 'Page not found');
  const crumbs = homePage ? undefined : breadcrumb(url, name, home, post ? origin + '/blog/' : undefined);
  const pageId = url + '#page';
  const page = {
    '@type': homePage ? 'ProfilePage' : blog ? 'CollectionPage' : 'WebPage',
    '@id': pageId, url, name: title, description, inLanguage: language,
    isPartOf: reference(websiteId), breadcrumb: crumbs && reference(crumbs['@id']),
    mainEntity: reference(homePage ? authorId : url + '#main'),
    ...(homePage && {
      mentions: [
        ...featuredWork.map(item => ({ '@type': 'SoftwareSourceCode', '@id': origin + languagePath(item.path, locale) + '#main',
          name: item.title, codeRepository: item.repo, url: origin + languagePath(item.path, locale) })),
        ...research.map(item => ({ '@type': 'CreativeWork', name: item.title, url: item.href })),
      ],
    }),
  };
  const entity = post ? {
    '@type': 'BlogPosting', '@id': url + '#main', headline: name, description, url, inLanguage: 'zh-CN',
    author: { ...reference(authorId), '@type': 'Person', name: author.name, url: author.url },
    mainEntityOfPage: reference(pageId),
    isPartOf: post.channel ? [
      reference(origin + '/blog/#main'),
      { '@type': 'CreativeWorkSeries', '@id': origin + '/blog/#channel-' + encodeURIComponent(post.channel),
        name: post.channel, author: reference(authorId) },
    ] : reference(origin + '/blog/#main'),
    articleSection: post.topic, datePublished: post.published, dateModified: post.updated,
    about: subject && 'path' in subject ? {
      '@type': 'SoftwareSourceCode', '@id': origin + subject.path + '#main',
      name: subject.title, url: origin + subject.path, codeRepository: subject.repo,
    } : undefined,
    mentions: subject && !('path' in subject)
      ? { '@type': 'CreativeWork', name: subject.title, url: subject.href } : undefined,
    citation: post.citations.length ? post.citations : undefined,
    image: post.cover ? image : undefined,
    isBasedOn: post.syndication ? { '@type': 'CreativeWork', url: post.syndication, name: post.title,
      isPartOf: { '@type': 'WebSite', name: post.sourceName } } : undefined,
    sameAs: post.original,
  } : blog ? {
    '@type': 'Blog', '@id': url + '#main', name: title, url, description, author: reference(authorId),
    ...(publicPosts.length && { blogPost: publicPosts.map(item => reference(origin + item.path + '#main')) }),
  } : work ? {
    '@type': 'SoftwareSourceCode', '@id': url + '#main', name, description, url, codeRepository: work.repo,
    image, inLanguage: language, mainEntityOfPage: reference(pageId), contributor: reference(authorId),
    citation: work.detail.evidence.map(source => work.repo + '/blob/main/' + source.href),
  } : project ? {
    '@type': 'CreativeWork', '@id': url + '#main', name, description, url, image, inLanguage: language,
    mainEntityOfPage: reference(pageId),
  } : undefined;
  return {
    url: found ? url : undefined, title, description, language, image, imageAlt: post?.coverAlt,
    type: post ? 'article' : 'website', robots: !found || post?.draft || previewOnly
      ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    published: post?.published, updated: post?.updated, section: post?.topic,
    author: post ? authorUrl : undefined,
    alternate: bilingual ? [
      { hreflang: 'zh-CN', href: origin + path },
      { hreflang: 'en', href: origin + languagePath(path, 'en') },
      { hreflang: 'x-default', href: origin + path },
    ] : [],
    feed: found && publicPosts.length ? origin + '/feed.xml' : undefined,
    structured: found ? {
      '@context': 'https://schema.org', '@graph': [page, author, website, entity, crumbs].filter(Boolean),
    } : undefined,
  };
}

export type PageInfo = ReturnType<typeof pageMetadata>;
