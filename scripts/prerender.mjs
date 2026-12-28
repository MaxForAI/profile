import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { createServer } from 'vite';
import { archiveImages, blogPlugin } from './blog.mjs';
import { escapeXml, readingList, rss, sitemap } from './discovery.mjs';

const drafts = process.argv.includes('--drafts');
const output = drafts ? 'dist-local' : 'dist';

function renderTag({ tag, attrs, text }) {
  const attributes = Object.entries(attrs).map(([key, value]) => key + '="' + escapeXml(value) + '"').join(' ');
  return '<' + tag + ' ' + attributes + ' data-page>' + (tag === 'script' ? text + '</script>' : '');
}

// Keep the original photography in the repository, and leave the retired
// backgrounds and outdated preview screenshots out of the published site.
await cp('public', output, {
  recursive: true,
  filter: file => {
    const name = relative('public', file).split(sep).join('/');
    return name !== 'images/backgrounds' && !name.startsWith('images/hero-screenshot.');
  },
});

if (drafts) {
  for (const [url, image] of archiveImages()) {
    await cp(image.path, join(output, url));
  }
}

// The in-process Vite loader handles TypeScript without opening a network port.
const server = await createServer({
  configFile: false,
  plugins: [blogPlugin(drafts)],
  ssr: { resolve: { externalConditions: ['node', 'module-sync', 'import'] } },
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
  esbuild: { jsx: 'automatic' },
});
try {
  const { paths, render, catalog } = await server.ssrLoadModule('/src/entry-static.tsx');
  const template = await readFile(join(output, 'index.html'), 'utf8');
  for (const path of [...paths, '/404.html']) {
    const { body, page, tags } = render(path);
    if (!body.includes('<h1')) throw new Error('Missing heading at ' + path);
    const missing = path === '/404.html';
    const base = missing ? '/' : '../'.repeat(path.split('/').filter(Boolean).length) || './';
    const html = template
      .replace('<html lang="zh-CN"', '<html lang="' + page.language + '"')
      .replace(/<base href="[^"]*"/, '<base href="' + base + '"')
      .replace(/<title>.*?<\/title>/, () => '<title>' + escapeXml(page.title) + '</title>\n    ' + tags.map(renderTag).join('\n    '))
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>');
    const directory = missing ? output : join(output, path);
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, missing ? '404.html' : 'index.html'), html);
    console.log('  ' + path + '  ' + page.title);
  }
  await writeFile(join(output, 'sitemap.xml'), sitemap(catalog));
  await writeFile(join(output, 'llms.txt'), readingList(catalog));
  for (const language of ['zh', 'en']) {
    const feed = rss(catalog, language);
    if (feed) await writeFile(join(output, language === 'en' ? 'en' : '', 'feed.xml'), feed);
  }
} finally {
  await server.close();
}
