import { origin, type PageInfo } from './pageMetadata';

export interface PageTag {
  tag: 'meta' | 'link' | 'script';
  attrs: Record<string, string>;
  text?: string;
}

// Identical tags in pre-rendered HTML and after client-side navigation.
export function headTags(page: PageInfo): PageTag[] {
  const tags: PageTag[] = [];
  function meta(key: string, value: string | undefined) {
    if (!value) return;
    const attr = /^(og|article):/.test(key) ? 'property' : 'name';
    tags.push({ tag: 'meta', attrs: { [attr]: key, content: value } });
  }
  if (page.url) tags.push({ tag: 'link', attrs: { rel: 'canonical', href: page.url } });
  for (const alternate of page.alternate) tags.push({ tag: 'link', attrs: { rel: 'alternate', ...alternate } });
  if (page.feed) tags.push({ tag: 'link', attrs: {
    rel: 'alternate', type: 'application/rss+xml', title: 'Max Liu · MaxForAI', href: page.feed,
  } });
  meta('description', page.description);
  meta('robots', page.robots);
  // Keep the public ownership tag on the canonical home page for Search Console rechecks.
  if (page.url === origin + '/') meta('google-site-verification', 'Q7ufS9T7G8CsRS3gfJoXwcNLngvJVrREg0xacydAxHA');
  meta('og:site_name', 'MaxForAI');
  meta('og:type', page.type);
  meta('og:url', page.url);
  meta('og:locale', page.language === 'zh-CN' ? 'zh_CN' : 'en_US');
  if (page.alternate.length) meta('og:locale:alternate', page.language === 'zh-CN' ? 'en_US' : 'zh_CN');
  for (const prefix of ['og:', 'twitter:']) {
    meta(prefix + 'title', page.title);
    meta(prefix + 'description', page.description);
    meta(prefix + 'image', page.image);
    meta(prefix + 'image:alt', page.imageAlt);
  }
  meta('article:author', page.author);
  meta('article:published_time', page.published);
  meta('article:modified_time', page.updated);
  meta('article:section', page.section);
  if (page.structured) tags.push({
    tag: 'script', attrs: { type: 'application/ld+json' },
    // A title or excerpt can contain arbitrary text, including a closing script tag.
    text: JSON.stringify(page.structured).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026'),
  });
  return tags;
}
