// Indexes are built from public content only, including in the private preview.
export function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function sitemap({ origin, paths, posts, work = [] }) {
  const workDates = new Map(work.map(item => [item.path, item.updated]));
  const entries = [...paths.map(path => ({ path, updated: workDates.get(path.replace(/^\/en\//, '/')) })), ...posts];
  if (new Set(entries.map(entry => entry.path)).size !== entries.length) throw new Error('Duplicate sitemap URL');
  const urls = entries.map(({ path, updated, published, original, syndication }) => {
    // A new on-site article has a known starting date. Reprints may have been edited since publication.
    const changed = updated ?? (original || syndication ? undefined : published);
    const modified = changed ? '<lastmod>' + changed + '</lastmod>' : '';
    return '  <url><loc>' + escapeXml(origin + path) + '</loc>' + modified + '</url>';
  });
  return xmlHeader + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.join('\n') + '\n</urlset>\n';
}

export function rss({ origin, posts }) {
  if (!posts.length) return;
  const rows = posts.map(post => {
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
    '    <link>' + origin + '/blog/</link>',
    '    <description>Max Liu 的 AI 产品实测、开源项目与研究文章</description>',
    '    <language>zh-CN</language>',
    '    <atom:link href="' + origin + '/feed.xml" rel="self" type="application/rss+xml" />',
    ...rows, '  </channel>', '</rss>', '',
  ].join('\n');
}

// An optional short reading list for people and tools that consume Markdown.
export function readingList({ origin, posts, work, research }) {
  const plain = value => value.replace(/\s+/g, ' ').replace(/([\\[\]])/g, '\\$1');
  return [
    '# Max Liu (MaxForAI)', '',
    '> I build open-source AI tools and write about local inference and coding agents. My WeChat publication is 01Founder.', '',
    '## Profile', '',
    '- [中文主页](' + origin + '/)',
    '- [English profile](' + origin + '/en/)',
    '- [Blog and article sources](' + origin + '/blog/)', '',
    '## Projects', '',
    ...work.map(item => '- [' + item.title + '](' + origin + '/en' + item.path + ') · ' + item.description),
    '', '## Research', '',
    ...research.map(item => '- [' + item.title + '](' + item.href + ') · ' + item.description),
    ...(posts.length ? ['', '## Writing in Chinese', '',
      '- [RSS](' + origin + '/feed.xml)',
      ...posts.slice(0, 20).map(item => '- [' + plain(item.title) + '](' + origin + item.path + ') · ' + plain(item.summary))] : []),
    '',
  ].join('\n');
}
