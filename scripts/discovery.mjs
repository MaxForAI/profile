// Indexes are built from public content only, including in the private preview.
export function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function sitemap({ origin, paths, posts, work = [], projects = [], collections = {} }) {
  const dates = new Map([...work, ...projects].map(item => [item.path, item.updated]));
  const entries = [...paths.map(path => ({ path, updated: dates.get(path.replace(/^\/en\//, '/')) ?? collections[path] })), ...posts];
  if (new Set(entries.map(entry => entry.path)).size !== entries.length) throw new Error('Duplicate sitemap URL');
  const urls = entries.map(({ path, updated, published, original, syndication }) => {
    // A new on-site article has a known starting date. Reprints may have been edited since publication.
    const changed = updated ?? (original || syndication ? undefined : published);
    const modified = changed ? '<lastmod>' + changed + '</lastmod>' : '';
    return '  <url><loc>' + escapeXml(origin + path) + '</loc>' + modified + '</url>';
  });
  return xmlHeader + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n';
}

export function rss({ origin, posts }, language = 'zh') {
  const editions = posts.filter(post => (post.language ?? 'zh') === language);
  if (!editions.length) return;
  const en = language === 'en';
  const root = en ? origin + '/en' : origin;
  const rows = editions.map(post => {
    const link = escapeXml(origin + post.path);
    const content = [
      '<title>' + escapeXml(post.title) + '</title>',
      '<link>' + link + '</link>',
      '<guid isPermaLink="true">' + link + '</guid>',
      '<description>' + escapeXml(post.summary) + '</description>',
    ];
    if (post.topic) content.push('<category>' + escapeXml(post.topic) + '</category>');
    if (post.published) content.push('<pubDate>' + new Date(post.published).toUTCString() + '</pubDate>');
    return '    <item>\n      ' + content.join('\n      ') + '\n    </item>';
  });
  return xmlHeader + [
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>Max Liu · MaxForAI</title>',
    '    <link>' + root + '/blog/</link>',
    '    <description>' + (en ? 'AI coding and local inference experiments by Max Liu' : 'Max Liu 的 AI 产品实测、开源项目与研究文章') + '</description>',
    '    <language>' + (en ? 'en' : 'zh-CN') + '</language>',
    '    <atom:link href="' + root + '/feed.xml" rel="self" type="application/rss+xml" />',
    ...rows, '  </channel>', '</rss>', '',
  ].join('\n');
}

// An optional short reading list for people and tools that consume Markdown.
export function readingList({ origin, posts, work, research, projects = [] }) {
  const plain = value => value.replace(/\s+/g, ' ').replace(/([\\[\]])/g, '\\$1');
  const editions = lang => {
    const en = lang === 'en';
    const items = posts.filter(item => (item.language ?? 'zh') === lang).slice(0, 20);
    return items.length ? ['', en ? '## Guides in English' : '## 中文实测', '',
      '- [RSS](' + origin + (en ? '/en' : '') + '/feed.xml)',
      ...items.map(item => '- [' + plain(item.title) + '](' + origin + item.path + ') · ' + plain(item.summary))] : [];
  };
  return [
    '# Max Liu (MaxForAI)', '',
    '> I build open-source AI tools and write about local inference and coding agents. My WeChat publication is 01Founder.', '',
    '## Profile', '',
    '- [中文主页](' + origin + '/)',
    '- [English profile](' + origin + '/en/)',
    '- [中文博客](' + origin + '/blog/)',
    '- [Blog in English](' + origin + '/en/blog/)', '',
    '## Projects', '',
    ...work.map(item => '- [' + item.title + '](' + origin + '/en' + item.path + ') · ' + item.description),
    '', '## Research', '',
    ...research.map(item => '- [' + item.title + '](' + item.href + ') · ' + item.description),
    ...editions('zh'), ...editions('en'),
    ...(projects.length ? ['', '## Earlier projects', '',
      ...projects.map(item => '- [' + plain(item.title.en) + '](' + origin + '/en' + item.path + ') · [中文](' + origin + item.path + ')')] : []),
    '',
  ].join('\n');
}
