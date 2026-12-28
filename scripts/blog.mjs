import { createReadStream, existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import MarkdownIt from 'markdown-it';
import { parse } from 'yaml';

// Only the build process reads Markdown. Raw HTML stays disabled.
const markdown = new MarkdownIt({ html: false, linkify: true });
const renderFence = markdown.renderer.rules.fence;
markdown.renderer.rules.fence = (tokens, index, ...rest) => {
  const code = renderFence(tokens, index, ...rest);
  const language = tokens[index].info.trim().split(/\s+/)[0];
  const label = markdown.utils.escapeHtml(language);
  return '<div class="code-sample"><div class="code-tools">' + label + '</div>' + code + '</div>\n';
};
const publicFolder = 'posts';
const englishFolder = join(publicFolder, 'en');
const publishedFolders = [publicFolder, englishFolder];
const draftFolder = 'drafts.local';
const englishDrafts = join(draftFolder, 'en');
const archive = '01founder.local';
const localFolders = [...publishedFolders, draftFolder, englishDrafts, join(archive, 'posts')];
const mediaPrefix = '/images/01founder/';
const mediaTypes = { jpg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp' };

function https(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password;
}

function readArchiveJSON(root, file, fallback) {
  const path = join(root, archive, file);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
}

const nonEmpty = value => typeof value === 'string' && value.trim().length > 0;
const validNote = note => nonEmpty(note?.summary)
  && (note.related === undefined || nonEmpty(note.related));

// Notes annotate existing X links only in the local preview.
export function readXNotes(includeDrafts = false, root = 'content') {
  if (!includeDrafts) return {};
  const notes = readArchiveJSON(root, 'x-notes.json', {});
  return Object.fromEntries(Object.entries(notes).map(([url, note]) => {
    if (!https(url) || !validNote(note)) throw new Error('Invalid X reading note');
    return [url, { summary: note.summary, related: note.related }];
  }));
}

export function readArchiveLinks(includeDrafts = false, root = 'content') {
  if (!includeDrafts) return [];
  const links = readArchiveJSON(root, 'links.json', []);
  const urls = new Set();
  for (const link of links) {
    if (!https(link.syndication) || urls.has(link.syndication)
      || !/^\d{4}(-\d{2}-\d{2})?$/.test(link.date)
      || ![link.title, link.channel, link.topic, link.sourceName].every(nonEmpty)
      || ((link.summary !== undefined || link.related !== undefined) && !validNote(link))) {
      throw new Error('Invalid archive reference');
    }
    urls.add(link.syndication);
  }
  return links;
}

// Only files listed in the local manifest can be embedded, copied or served.
export function archiveImages(root = 'content') {
  const images = new Map();
  for (const [name, size] of Object.entries(readArchiveJSON(root, 'images.json', {}))) {
    const path = join(root, archive, 'images', name);
    if (!/^[a-f0-9]{20}\.(jpg|png|gif|webp)$/.test(name) || !existsSync(path)
      || !Array.isArray(size) || size.length !== 2 || !size.every(n => Number.isInteger(n) && n > 0)) {
      throw new Error('Invalid archive image: ' + name);
    }
    images.set(mediaPrefix + name, { path, size, mime: mediaTypes[name.split('.')[1]] });
  }
  return images;
}

// Serve only covers explicitly referenced by local drafts, at their eventual
// public URLs. Never expose the directory or replace a published asset.
export function previewImages(root = 'content', posts = readPosts(true, root)) {
  const images = archiveImages(root);
  for (const { draft, cover } of posts) {
    if (!draft || !cover?.startsWith('/images/blog/') || existsSync(join('public', cover))) continue;
    const name = cover.slice('/images/blog/'.length);
    const path = join(root, draftFolder, 'images', name);
    if (!/^[\w-]+\.(?:png|jpg|webp)$/.test(name) || !existsSync(path)) {
      throw new Error('Missing draft cover: ' + cover);
    }
    images.set(cover, { path, mime: mediaTypes[name.split('.')[1]] });
  }
  return images;
}

export function parsePost(filename, source, draft, images, language = 'zh') {
  const match = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/.exec(filename);
  const fail = message => { throw new Error(filename + ': ' + message); };
  if (!match) fail('Use YYYY-MM-DD-slug.md');
  const [, date, slug] = match;
  const day = new Date(date);
  if (Number.isNaN(+day) || day.toISOString().slice(0, 10) !== date) fail('Invalid date');

  const text = source.replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trim();
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const fields = front ? parse(front[1]) : {};
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) fail('Invalid front matter');
  for (const [key, value] of Object.entries(fields)) {
    const allowed = ['topic', 'summary', 'subtitle', 'original', 'channel', 'sourceName', 'syndication', 'coverage',
      'dateLabel', 'published', 'updated', 'cover', 'coverAlt', 'related', 'jump', 'tool'];
    if (!allowed.includes(key) || typeof value !== 'string') {
      fail('Unknown or invalid field ' + key);
    }
  }
  if (fields.tool && fields.tool !== 'claude-code-cost') fail('Unknown companion tool');
  if ((fields.original && !https(fields.original)) || (fields.syndication && !https(fields.syndication))) {
    fail('Source links must be HTTPS URLs');
  }
  if (!!fields.syndication !== !!fields.sourceName || (fields.dateLabel && fields.dateLabel !== 'original')
    || (fields.coverage && !['complete', 'partial', 'text'].includes(fields.coverage))) {
    fail('Invalid reprint metadata');
  }
  // A reprint date is evidence for that edition only. Never infer the first
  // publication from it, the time of a build or the file modification date.
  const published = fields.published || (fields.dateLabel === 'original' || (!fields.syndication && !draft) ? date : undefined);
  for (const stamp of [published, fields.updated]) {
    if (stamp !== undefined && (!/^\d{4}-\d{2}-\d{2}$/.test(stamp) || Number.isNaN(Date.parse(stamp))
      || new Date(stamp).toISOString().slice(0, 10) !== stamp)) fail('Invalid publication or update date');
  }
  if (fields.updated && published && fields.updated < published) fail('Update predates publication');
  if (fields.published && fields.published > date) fail('Publication is later than the listed edition');
  if (fields.dateLabel === 'original' && published !== date) fail('Conflicting original dates');
  if (fields.cover && (!/^\/images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif)$/i.test(fields.cover)
    || (!draft && fields.cover.startsWith(mediaPrefix)))) fail('Use a local public article image');

  const content = text.slice(front?.[0].length ?? 0).trim();
  const heading = /^# +(.+)\n/.exec(content);
  if (!heading) fail('Start the post with # Title');
  const title = heading[1].trim();
  const body = content.slice(heading[0].length).trim();
  if (!body || !title) fail('Empty article');
  const path = (language === 'en' ? '/en' : '') + '/blog/' + slug + '/';
  const tokens = markdown.parse(body, {});
  const headings = [];
  const citations = new Set();
  let firstParagraph = '';
  for (const [index, token] of tokens.entries()) {
    if (token.type === 'heading_open' && token.tag === 'h1') fail('Use ## for section headings');
    if (token.type === 'heading_open' && token.tag === 'h2') {
      const id = 'section-' + (headings.length + 1);
      token.attrSet('id', id);
      const label = tokens[index + 1].children.map(child => child.content).join('').trim();
      headings.push({ id, title: label });
    }
    if (token.type === 'paragraph_open' && !firstParagraph) {
      firstParagraph = tokens[index + 1].children.filter(child => child.type === 'text' || child.type === 'code_inline')
        .map(child => child.content).join('');
    }
    for (const child of token.children ?? []) {
      if (child.type === 'image') {
        const src = child.attrGet('src');
        const image = images?.get(src);
        if (images && !image) fail('Unlisted archive image: ' + src);
        if (image) {
          child.attrSet('width', String(image.size[0]));
          child.attrSet('height', String(image.size[1]));
        }
        child.attrSet('loading', 'lazy');
        child.attrSet('decoding', 'async');
      }
      const href = child.attrGet('href');
      // The <base> element points to the site root, including on article pages.
      if (href?.startsWith('#')) child.attrSet('href', path + href);
      if (href?.startsWith('https://') || href?.startsWith('http://')) {
        // Only cite explicit, visible links. Auto-linked prose and code examples are not references.
        if (!draft && child.type === 'link_open' && !child.markup && https(href)) citations.add(href);
        child.attrSet('target', '_blank');
        child.attrSet('rel', 'noopener noreferrer');
      }
    }
  }

  // The index links to a real section, using the same text as the article's contents.
  const jump = headings.find(heading => heading.id === fields.jump);
  if (fields.jump !== undefined && !jump?.title) fail('Unknown jump section: ' + fields.jump);
  const summary = fields.summary || fields.subtitle ||
    (firstParagraph.length > 100 ? firstParagraph.slice(0, 100) + '…' : firstParagraph || title);
  const words = tokens.filter(t => t.type === 'inline').flatMap(t => t.children)
    .filter(t => t.type === 'text' || t.type === 'code_inline')
    .flatMap(t => t.content.match(/[\p{Script=Han}]|[\p{Script=Latin}\d]+/gu) ?? []);
  const minutes = Math.max(1, Math.ceil(words.length / (language === 'en' ? 220 : 400)));
  const html = markdown.renderer.render(tokens, markdown.options, {});
  const first = tokens[0]?.type === 'paragraph_open' && tokens[1]?.children?.[0];
  const firstImage = first?.type === 'image' ? first.attrGet('src') : undefined;
  const cover = fields.cover || (images?.has(firstImage) ? firstImage : undefined);
  const listedDate = fields.syndication ? date : published ?? date;
  return { ...fields, language, title, summary, date: listedDate, published, cover, path, draft, minutes, headings, jump,
    citations: [...citations], html };
}

export function readPosts(includeDrafts = false, contentRoot = 'content') {
  const posts = [];
  for (const folder of includeDrafts ? localFolders : publishedFolders) {
    const directory = join(contentRoot, folder);
    if (!existsSync(directory)) continue;
    const images = folder === join(archive, 'posts') ? archiveImages(contentRoot) : undefined;
    for (const name of readdirSync(directory).filter(file => file.endsWith('.md'))) {
      const post = parsePost(name, readFileSync(join(directory, name), 'utf8'), !publishedFolders.includes(folder),
        images, folder === englishFolder || folder === englishDrafts ? 'en' : 'zh');
      if (images && (!post.syndication || !post.channel)) throw new Error('Missing attribution: ' + name);
      if (posts.some(other => other.path === post.path)) throw new Error('Duplicate blog URL: ' + post.path);
      posts.push(post);
    }
  }
  // Only publish paired editions. Section numbers double as bookmarks on language switches.
  for (const edition of posts.filter(item => item.language === 'en')) {
    const original = posts.find(item => item.draft === edition.draft && '/en' + item.path === edition.path);
    if (!original || original.tool !== edition.tool || original.related !== edition.related || original.headings.length !== edition.headings.length
      || original.jump?.id !== edition.jump?.id) throw new Error('Mismatched translation: ' + edition.path);
  }
  const pair = posts.filter(item => item.tool === 'claude-code-cost');
  if (pair.length && (pair.length !== 2 || pair[0].language === pair[1].language)) {
    throw new Error('The calculator needs one guide in each language');
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path));
}

export function blogPlugin(includeDrafts) {
  const id = '\0virtual:posts';
  const toolId = '\0virtual:calculator-page';
  const bodies = new Map();
  let cachedPosts;
  const entriesForBuild = () => cachedPosts ??= readPosts(includeDrafts);
  const companion = () => entriesForBuild().find(p => p.language === 'zh' && p.tool === 'claude-code-cost');
  // Build once per content change. A reader only requests this file to search the archive.
  let searchJSON;
  const searchPath = 'blog/search.json';
  function searchIndex() {
    if (searchJSON) return searchJSON;
    const posts = entriesForBuild();
    if (posts.length === 0) return;
    const plain = html => html.replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    searchJSON = JSON.stringify(Object.fromEntries(posts.map(post => [
      post.path, [post.subtitle, plain(post.html)].filter(Boolean).join(' '),
    ])));
    return searchJSON;
  }
  return {
    name: 'markdown-blog',
    generateBundle() {
      const source = searchIndex();
      if (source) this.emitFile({ type: 'asset', fileName: searchPath, source });
    },
    resolveId(source) {
      if (source === 'virtual:posts') return id;
      if (source === 'virtual:calculator-page') return toolId;
      if (bodies.has('\0' + source)) return '\0' + source;
    },
    load(source, options) {
      // A draft tool's examples and UI must not ship in the public JS or CSS.
      if (source === toolId) return companion()
        ? 'export { default } from "/src/pages/CostCalculator.tsx";'
        : 'export default () => null;';
      if (bodies.has(source)) return 'export default ' + JSON.stringify(bodies.get(source));
      if (source !== id) return;
      const posts = entriesForBuild();
      const guide = companion();
      const links = 'export const previewOnly = ' + JSON.stringify(includeDrafts) + ';\n'
        + 'export const costGuide = ' + JSON.stringify(guide && { draft: guide.draft }) + ';\n'
        + 'export const xNotes = ' + JSON.stringify(readXNotes(includeDrafts)) + ';\n'
        + 'export const archiveLinks = ' + JSON.stringify(readArchiveLinks(includeDrafts)) + ';\n';
      // Static HTML includes the whole article. The browser only loads a body
      // when its route is visited, so the homepage stays small as the blog grows.
      if (options?.ssr) return links + 'export default ' + JSON.stringify(posts);
      bodies.clear();
      const entries = posts.map(({ html, ...meta }) => {
        const name = 'virtual:post-' + meta.language + '-' + meta.path.split('/').at(-2);
        bodies.set('\0' + name, html);
        return '{ ...' + JSON.stringify(meta) + ', load: () => import(' + JSON.stringify(name) + ') }';
      });
      return links + 'export default [' + entries.join(',') + ']';
    },
    configureServer(server) {
      const folders = (includeDrafts ? [publicFolder, draftFolder, archive] : [publicFolder])
        .map(folder => resolve('content', folder));
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/' + searchPath) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(searchIndex() ?? '{}');
      });
      let images;
      if (includeDrafts) {
        server.middlewares.use((req, res, next) => {
          if (!req.url?.startsWith(mediaPrefix) && !req.url?.startsWith('/images/blog/')) return next();
          images ??= previewImages('content', entriesForBuild());
          const image = images.get(req.url.split('?')[0]);
          if (!image && !req.url.startsWith(mediaPrefix)) return next();
          if (!image) { res.writeHead(404).end(); return; }
          res.setHeader('Content-Type', image.mime);
          createReadStream(image.path).on('error', next).pipe(res);
        });
      }
      server.watcher.on('all', (_, file) => {
        if (!/\.(md|json|png|jpg|webp)$/.test(file) || !folders.some(folder => file.startsWith(folder + '/'))) return;
        images = undefined;
        cachedPosts = undefined;
        searchJSON = undefined;
        for (const key of [id, toolId, ...bodies.keys()]) {
          const module = server.moduleGraph.getModuleById(key);
          if (module) server.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
