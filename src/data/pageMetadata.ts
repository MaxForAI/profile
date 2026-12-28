import posts, { previewOnly } from 'virtual:posts';
import { projectContents, type ProjectContent } from './projectContent';
import { profile, research } from './profile';
import { featuredWork } from './work';
import { calculatorName, calculatorPath, calculatorSummary, guide } from './calculator';
import { relatedProject } from './writing';
import { basePath, languagePath, pathLanguage, translatedArticles } from '../utils/languagePath';

export const origin = 'https://maxforai.com';
export const projectPages: Record<string, ProjectContent> = {
  '/project-one/': projectContents.projectOne,
  '/project-two/': projectContents.projectTwo,
  '/project-three/': projectContents.projectThree,
  '/project-four/': projectContents.projectFour,
};
export const sitePaths = ['/', ...featuredWork.map(work => work.path), ...Object.keys(projectPages), '/blog/',
  ...(guide ? [calculatorPath] : [])];
export const bilingualPaths = [...sitePaths, ...translatedArticles];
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
  if (blog) items.push({ name: blog === origin + '/blog/' ? '博客' : 'Blog', item: blog });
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
  const post = posts.find(item => item.path === (zh ? '' : '/en') + path);
  const blogUrl = home + 'blog/';
  const visible = publicPosts.filter(item => item.language === locale);
  const subject = relatedProject(post?.related);
  const homePage = path === '/';
  const blog = path === '/blog/';
  const calculator = guide && path === calculatorPath;
  const bilingual = bilingualPaths.includes(path);
  const found = Boolean(bilingual || post);
  const image = origin + (post?.cover ?? (calculator ? '/images/frames/tokenless.webp'
    : project ? '/images/projects/project' + project.projectNumber + '.jpg'
    : work ? '/images/frames/' + work.slug + '.webp' : '/images/work-index.png'));
  const name = homePage ? 'Max Liu'
    : calculator ? calculatorName[locale]
    : blog ? (zh ? '博客' : 'Blog')
    : work?.title ?? project?.title[locale] ?? post?.title ?? '404';
  const title = homePage
    ? (zh ? 'Max Liu（MaxForAI）· Mac 本地推理与 AI 编程开源工具' : 'Max Liu (MaxForAI) · Open-source tools for local AI and coding')
    : blog ? (zh ? 'AI 编程实测与 Mac 本地推理 | Max Liu 的博客 · 01Founder' : 'AI coding tests and local models on Mac | Max Liu · 01Founder')
    : work ? work.detail.pageTitle[locale] + ' | MaxForAI'
    : post?.channel ? name + ' | ' + post.channel + ' · Max Liu' : name + ' | Max Liu';
  const description = homePage
    ? (zh ? 'Max Liu（MaxForAI）的开源工具和实测文章。用 MicaRun 在 Mac 上共享本地模型，用 Tokenless 精简 Claude Code 上下文，用 Open3DAssets 查找带动画的 GLB 模型。'
      : 'Max Liu’s open-source tools and experiments. Share MLX models on Mac, reduce Claude Code token usage and find animated GLB models for Three.js.')
    : blog ? (zh ? 'Claude Code 怎么省 Token？两个 Mac 应用怎么共享本地模型？Max Liu 在这里分享实测数据、Three.js 播放 GLB 动画的代码和验收 AI 生成代码的提示词。'
      : 'Hands-on guides by Max Liu. Reduce Claude Code token usage, share an MLX model on Mac, play GLB animations in Three.js and test AI-generated code.')
    : calculator ? calculatorSummary[locale]
    : work?.detail.purpose[locale] ?? project?.description[locale] ?? post?.summary ?? (zh ? '页面不存在' : 'Page not found');
  const crumbs = homePage ? undefined : breadcrumb(url, name, home, post || calculator ? blogUrl : undefined);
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
    '@type': 'BlogPosting', '@id': url + '#main', headline: name, description, url, inLanguage: language,
    ...(bilingual && (zh ? { workTranslation: reference(origin + '/en' + path + '#main') }
      : { translationOfWork: reference(origin + path + '#main') })),
    author: { ...reference(authorId), '@type': 'Person', name: author.name, url: author.url },
    mainEntityOfPage: reference(pageId),
    isPartOf: post.channel ? [
      reference(blogUrl + '#main'),
      { '@type': 'CreativeWorkSeries', '@id': blogUrl + '#channel-' + encodeURIComponent(post.channel),
        name: post.channel, author: reference(authorId) },
    ] : reference(blogUrl + '#main'),
    articleSection: post.topic, datePublished: post.published, dateModified: post.updated,
    about: subject && 'path' in subject ? {
      '@type': 'SoftwareSourceCode', '@id': origin + languagePath(subject.path, locale) + '#main',
      name: subject.title, url: origin + languagePath(subject.path, locale), codeRepository: subject.repo,
    } : undefined,
    mentions: subject && !('path' in subject)
      ? { '@type': 'CreativeWork', name: subject.title, url: subject.href } : undefined,
    citation: post.citations.length ? post.citations : undefined,
    image: post.cover ? image : undefined,
    isBasedOn: post.syndication ? { '@type': 'CreativeWork', url: post.syndication, name: post.title,
      isPartOf: { '@type': 'WebSite', name: post.sourceName } } : undefined,
    sameAs: post.original,
  } : calculator ? {
    '@type': 'WebApplication', '@id': url + '#main', name, description, url, inLanguage: language,
    ...(zh ? { workTranslation: reference(origin + '/en' + path + '#main') }
      : { translationOfWork: reference(origin + path + '#main') }),
    applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', isAccessibleForFree: true,
    author: reference(authorId), mainEntityOfPage: reference(pageId),
  } : blog ? {
    '@type': 'Blog', '@id': url + '#main', name: title, url, description, author: reference(authorId), inLanguage: language,
    ...(visible.length && { blogPost: visible.map(item => reference(origin + item.path + '#main')) }),
  } : work ? {
    '@type': 'SoftwareSourceCode', '@id': url + '#main', name, description, url, codeRepository: work.repo,
    image, inLanguage: language, mainEntityOfPage: reference(pageId), contributor: reference(authorId),
    citation: work.detail.evidence.map(source => work.repo + '/blob/main/' + source.href),
  } : project ? {
    '@type': 'CreativeWork', '@id': url + '#main', name, description, url, image, inLanguage: language,
    mainEntityOfPage: reference(pageId), dateModified: project.updated,
    ...(project.sections.some(section => section.source) &&
      { citation: project.sections.flatMap(section => section.source ? [section.source.href[locale]] : []) }),
  } : undefined;
  return {
    url: found ? url : undefined, title, description, language, image, imageAlt: calculator ? name : post?.coverAlt ?? project?.imageAlt[locale]
      ?? (work ? work.title + ' · ' + work.detail.category[locale] : 'MaxForAI · MicaRun, Tokenless, Open3DAssets'),
    type: post ? 'article' : 'website', robots: !found || post?.draft || previewOnly
      ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    published: post?.published, updated: post?.updated, section: post?.topic,
    author: post ? authorUrl : undefined,
    alternate: bilingual ? [
      { hreflang: 'zh-CN', href: origin + path },
      { hreflang: 'en', href: origin + languagePath(path, 'en') },
      { hreflang: 'x-default', href: origin + path },
    ] : [],
    feed: found && visible.length ? home + 'feed.xml' : undefined,
    structured: found ? {
      '@context': 'https://schema.org', '@graph': [page, author, website, entity, crumbs].filter(Boolean),
    } : undefined,
  };
}

export type PageInfo = ReturnType<typeof pageMetadata>;
