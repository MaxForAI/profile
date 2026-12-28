import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parsePost, readArchiveLinks, readPosts, readXNotes } from './blog.mjs';
import { escapeXml, readingList, rss, sitemap } from './discovery.mjs';
import { example, readUsage } from '../src/data/claudePricing.ts';
import './claude-pricing.test.mjs';

const home = 'https://maxforai.com/';
const drafts = process.argv.includes('--drafts');
const output = drafts ? 'dist-local' : 'dist';
const posts = readPosts(drafts);
const archiveLinks = readArchiveLinks(drafts);
const xNotes = readXNotes(drafts);
const projects = ['/project-one/', '/project-two/', '/project-three/', '/project-four/'];
const work = ['/work/micarun/', '/work/tokenless/', '/work/open3dassets/'];
const calculator = '/tools/claude-code-cost/';
const costGuide = posts.find(post => post.tool === 'claude-code-cost' && post.language === 'zh');
const core = ['/', ...projects, ...work, '/blog/', ...(costGuide ? [calculator] : [])];
const enPaths = posts.filter(post => post.language === 'en').map(post => post.path);
const bilingual = [...core, ...enPaths.map(path => path.slice(3))];
const routes = [...core, ...core.map(path => '/en' + path), ...posts.map(post => post.path)];
const editions = prefix => posts.filter(post => prefix
  ? post.language === 'en' || !enPaths.includes('/en' + post.path)
  : post.language === 'zh');
const read = path => readFileSync(join(output, path), 'utf8');
const pages = new Map(routes.map(path => [path, read(path + 'index.html')]));

function graphOf(html) {
  const scripts = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const data = JSON.parse(scripts[0][1]);
  assert.equal(data['@context'], 'https://schema.org');
  const graph = data['@graph'];
  assert.equal(new Set(graph.map(item => item['@id'])).size, graph.length);
  return graph;
}

function checkFile(path) {
  const file = join(output, decodeURIComponent(path));
  assert.ok(statSync(file).isFile(), 'Missing asset ' + file);
}

for (const [path, html] of pages) {
  test(path + ' has its own HTML, metadata, reachable links and assets', () => {
    const url = new URL(path, home);
    const base = new URL(html.match(/<base href="([^"]+)"/)[1], url);
    assert.equal(base.href, home);
    const title = html.match(/<title>(.+?)<\/title>/)[1];
    const english = path.startsWith('/en/');
    const basePath = english ? path.slice(3) : path;
    const language = english ? 'en' : 'zh-CN';
    assert.ok(html.includes('<html lang="' + language + '">'));
    assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
    assert.equal((html.match(/<meta name="description" content="[^"]+"/g) ?? []).length, 1);
    assert.equal((html.match(/<meta name="robots"/g) ?? []).length, 1);
    const verification = html.split('</head>')[0].match(/<meta name="google-site-verification" content="[-_a-zA-Z0-9]+"/g);
    assert.equal(verification?.length ?? 0, path === '/' ? 1 : 0);
    assert.equal(html.includes('content="noindex, nofollow"'), drafts);
    const alternates = [...html.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
    const languageSwitch = html.match(/<a [^>]*class="language"[^>]*>/)?.[0];
    if (bilingual.includes(basePath)) {
      assert.ok(languageSwitch?.includes('href="' + (english ? basePath : '/en' + basePath) + '"'));
      assert.equal(alternates.length, 3);
      assert.deepEqual(Object.fromEntries(alternates.map(([,lang,href]) => [lang,href])), {
        'zh-CN': new URL(basePath, home).href, en: new URL('/en' + basePath, home).href,
        'x-default': new URL(basePath, home).href,
      });
    } else {
      assert.equal(alternates.length, 0, 'Untranslated article has an alternate language');
      assert.equal(languageSwitch, undefined);
    }
    const graph = graphOf(html);
    const page = graph.find(node => node['@id'] === url.href + '#page');
    assert.equal(page.url, url.href);
    assert.equal(page.inLanguage, language);
    assert.ok(graph.some(node => node['@id'] === page.mainEntity['@id']));
    const person = graph.find(node => node['@type'] === 'Person');
    assert.equal(person['@id'], home + '#author');
    if (basePath === '/') assert.equal(page['@type'], 'ProfilePage');
    else {
      const crumbs = graph.find(node => node['@type'] === 'BreadcrumbList');
      assert.equal(crumbs.itemListElement.at(-1).item, url.href);
    }
    if (basePath === '/blog/') assert.ok(graph.some(node => node['@type'] === 'Blog'));
    if (work.includes(basePath)) {
      const software = graph.find(node => node['@type'] === 'SoftwareSourceCode');
      assert.equal(software.contributor['@id'], person['@id']);
      assert.ok(title.startsWith(software.name) && title.endsWith(' | MaxForAI'));
      assert.ok(title.includes({ MicaRun: 'Mac', Tokenless: 'Claude Code', Open3DAssets: 'Codex' }[software.name]));
      assert.ok(html.includes('href="' + software.codeRepository + '"'));
      assert.equal(software.citation.length, 3);
      assert.ok(software.citation.every(href => html.includes('href="' + href + '"')));
      assert.equal((html.match(/<dd>/g) ?? []).length, 3);
      assert.ok(pages.get(english ? '/en/' : '/').includes('href="' + path + '"'));
    }
    assert.ok(html.includes('<link rel="canonical" href="' + url.href + '"'));
    assert.ok(html.includes('property="og:url" content="' + url.href + '"'));
    assert.ok(html.includes('property="og:title" content="' + title + '"'));
    const share = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(html.includes('name="twitter:image" content="' + share + '"'));
    assert.equal(new URL(share).origin, url.origin);
    checkFile(new URL(share).pathname);
    assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
    assert.match(html, /<main id="content"/);
    assert.doesNotMatch(html, /maxliu\.dev|hero-screenshot|images\/backgrounds/);
    if (path === '/') {
      for (const project of ['MicaRun', 'Tokenless', 'Open3DAssets', 'iBench', 'Awesome RSI', 'Awesome DLM']) {
        assert.ok(html.includes(project), 'Missing work: ' + project);
      }
    } else if (projects.includes(basePath)) {
      const heading = html.match(/<h1>([^<]+)<\/h1>/)[1];
      assert.ok(title.startsWith(heading));
      assert.match(html, /<h2\b/);
      assert.ok(pages.get(english ? '/en/' : '/').includes('href="' + path + '"'));
    }
    for (const [, source] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const link = new URL(source, base);
      if (link.origin !== url.origin) continue;
      if (pages.has(link.pathname)) {
        if (link.hash) {
          assert.ok(pages.get(link.pathname).includes('id="' + link.hash.slice(1) + '"'), 'Missing section ' + source);
        }
      } else {
        checkFile(link.pathname);
      }
    }
  });
}

test('the bilingual Claude Code series and tool agree on local links, cover images and numbers', () => {
  if (!costGuide) {
    for (const prefix of ['', '/en']) {
      assert.ok(!existsSync(join(output, prefix + calculator)));
      assert.ok(!pages.get(prefix + '/blog/').includes(calculator));
    }
    return;
  }
  for (const prefix of ['', '/en']) {
    const path = prefix + calculator;
    const tool = pages.get(path);
    const app = graphOf(tool).find(item => item['@type'] === 'WebApplication');
    assert.ok(app.isAccessibleForFree);
    assert.equal(app[prefix ? 'translationOfWork' : 'workTranslation']['@id'],
      new URL((prefix ? '' : '/en') + calculator, home).href + '#main');
    assert.ok(tool.includes('$1.5245') && tool.includes('1,000,466') && tool.includes('id="sample"'));
    assert.equal((tool.match(/<tbody>([\s\S]*?)<\/tbody>/)[1].match(/<tr>/g) || []).length, 22);
    assert.ok(tool.includes(prefix ? 'Price response 19' : '复算第 19 条响应'));
    assert.ok(tool.includes('$5.492') && tool.includes('$3.9674'));
    for (const entry of ['/', '/blog/', '/work/tokenless/', '/blog/claude-code-css-tokens/']) {
      assert.ok(pages.get(prefix + entry).includes('href="' + path + '"'), entry);
    }
    for (const slug of ['84-requests', 'compact-vs-clear', 'cache-cost']) {
      const url = prefix + '/blog/claude-code-' + slug + '/';
      const post = posts.find(item => item.path === url);
      assert.equal(post?.draft, costGuide.draft);
      assert.equal(post.related, 'tokenless');
      assert.equal(post.jump.id, 'section-2');
      assert.ok(post.coverAlt && post.html.includes('src="' + post.cover + '"'));
      const file = readFileSync(join(output, post.cover));
      assert.deepEqual([file.readUInt32BE(16), file.readUInt32BE(20)], [1280, 720]);
      assert.ok(pages.get(url).includes('href="' + path + '"'));
      assert.ok(tool.includes('href="' + url + '"'));
      for (const [, href] of post.html.matchAll(/href="(\/[^"]*)"/g)) {
        assert.equal(href.startsWith('/en/'), !!prefix, href);
      }
      if (slug === 'cache-cost') {
        const code = post.html.match(/<code class="language-json">([\s\S]*?)<\/code>/)[1];
        assert.deepEqual(readUsage(code.replaceAll('&quot;', '"')).usage, example);
        assert.ok(post.html.includes('1.52451775') && post.html.includes('5.49195'));
        assert.ok(post.html.includes('href="' + path + '#sample"'));
      } else {
        assert.ok(post.html.includes('language-prompt'));
      }
    }
  }
});

test('CNAME, sitemap, robots, social profiles and app icons match the site', () => {
  assert.equal(read('CNAME').trim(), new URL(home).hostname);
  assert.ok(read('robots.txt').includes(home + 'sitemap.xml'));
  const sites = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const published = routes.filter(path => !(costGuide?.draft && path.endsWith(calculator))
    && !posts.some(post => post.path === path && post.draft));
  assert.deepEqual(sites.sort(), published.map(path => new URL(path, home).href).sort());
  const html = pages.get('/');
  const data = graphOf(html).find(node => node['@type'] === 'Person');
  assert.equal(data.url, home);
  for (const profile of data.sameAs) assert.ok(html.includes('href="' + profile + '"'));
  for (const icon of JSON.parse(read('manifest.json')).icons) checkFile(icon.src);
  checkFile(new URL(data.image).pathname);
});

test('404 and blog discovery files expose only public, canonical pages', () => {
  const error = read('404.html');
  assert.match(error, /content="noindex, nofollow"/);
  assert.doesNotMatch(error, /rel="canonical"|application\/ld\+json|hreflang=/i);
  const list = read('llms.txt');
  const site = read('sitemap.xml');
  assert.doesNotMatch(site, /<loc>[^<]*[?#]|404\.html|localhost|127\.0\.0\.1/);
  for (const path of work) assert.ok(list.includes(home + 'en' + path));
  for (const language of ['zh', 'en']) {
    const visible = posts.filter(post => !post.draft && post.language === language);
    const file = language === 'en' ? 'en/feed.xml' : 'feed.xml';
    assert.equal(existsSync(join(output, file)), visible.length > 0);
    const feed = visible.length ? read(file) : '';
    assert.equal(list.includes('](' + home + file + ')'), !!feed);
    if (feed) {
      assert.ok(feed.includes('<language>' + (language === 'en' ? 'en' : 'zh-CN') + '</language>'));
      assert.ok(feed.includes('<atom:link href="' + home + file + '" rel="self"'));
    }
    for (const [path, html] of pages) {
      assert.equal(html.includes('type="application/rss+xml" title="Max Liu · MaxForAI" href="' + home + file + '"'),
        !!feed && path.startsWith('/en/') === (language === 'en'), path);
    }
    assert.equal((feed.match(/<item>/g) ?? []).length, visible.length);
    assert.equal((feed.match(/<pubDate>/g) ?? []).length, visible.filter(post => post.published).length);
    for (const post of posts) {
      const link = new URL(post.path, home).href;
      assert.equal(site.includes('<loc>' + link + '</loc>'), !post.draft);
      assert.equal(feed.includes('<link>' + link + '</link>'), visible.includes(post));
      if (post.language === language) assert.equal(list.includes('](' + link + ')'), visible.slice(0, 20).includes(post));
    }
  }
});

test('XML escapes editorial text and uses only confirmed dates', () => {
  const catalog = {
    origin: new URL(home).origin, paths: ['/', '/blog/'], work: [], research: [],
    posts: [
      { path: '/blog/example/', title: 'A & B <C>', topic: 'A & B', summary: 'Test "text" <&>', published: '2025-11-01', updated: '2025-11-07' },
      { path: '/blog/edition/', title: '[Edition]', summary: 'Reprint only', date: '2025-11-10' },
    ],
  };
  const feed = rss(catalog);
  assert.ok(feed.includes('<title>A &amp; B &lt;C&gt;</title>'));
  assert.ok(feed.includes('<description>Test &quot;text&quot; &lt;&amp;&gt;</description>'));
  assert.ok(feed.includes('<category>A &amp; B</category>'));
  assert.equal((feed.match(/<pubDate>/g) ?? []).length, 1);
  assert.ok(feed.includes('Sat, 01 Nov 2025 00:00:00 GMT'));
  assert.ok(!feed.includes('2025-11-10'));
  assert.equal(rss({ ...catalog, posts: [] }), undefined);
  assert.ok(readingList(catalog).includes('[\\[Edition\\]]'));
  const site = sitemap(catalog);
  assert.equal((site.match(/<lastmod>/g) ?? []).length, 1);
  assert.ok(site.includes('<lastmod>2025-11-07</lastmod>'));
  const firstEdition = { path: '/blog/new/', published: '2026-11-01' };
  const changed = sitemap({ ...catalog, posts: [firstEdition,
    { ...firstEdition, path: '/blog/copy/', syndication: 'https://example.org/edition' },
    { ...firstEdition, path: '/blog/old/', original: 'https://example.org/old' },
  ] });
  assert.ok(changed.includes('/blog/new/</loc><lastmod>2026-11-01</lastmod>'));
  assert.equal((changed.match(/<lastmod>/g) ?? []).length, 1);
  assert.throws(() => sitemap({ ...catalog, paths: ['/blog/example/'] }), /Duplicate/);
});

test('the eclipse hero leads straight to three full-width projects', () => {
  const html = pages.get('/');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.match(main, /^<main[^>]*><section id="home" class="hero"/);
  assert.match(main, /<\/section><section id="projects"[^>]*><ul class="work-list">/);
  const hero = main.slice(0, main.indexOf('</section>'));
  assert.match(hero, /<h1[^>]*>Max Liu<\/h1>/);
  assert.match(hero, /src="\.\/images\/noir\/event-horizon\.webp"/);
  assert.match(hero, /href="\/#projects"[^>]*>查看作品/);
  assert.equal((html.match(/<header\b/g) ?? []).length, 1);
  assert.equal((html.match(/id="home"/g) ?? []).length, 1);
  const work = main.slice(main.indexOf('<section id="projects"')).split('</section>')[0];
  const covers = [...work.matchAll(/<img [^>]*src="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(covers, ['micarun', 'tokenless', 'open3dassets'].map(slug => './images/frames/' + slug + '.webp'));
  assert.doesNotMatch(work, /Max Liu|mailto:/);
  const repos = [...work.matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)].map(match => match[1]);
  for (const repo of ['MicaHub/MicaRun', 'MaxForAI/Tokenless', 'MaxForAI/Open3DAssets']) {
    const url = 'https://github.com/' + repo;
    assert.ok(repos.includes(url), 'Missing source for ' + repo);
    assert.ok(repos.some(link => link.startsWith(url + '/') || link.startsWith(url + '#')), 'Missing action for ' + repo);
  }
});

test('the archive, research, writing, biography and contact follow the three projects in order', () => {
  const html = pages.get('/');
  const sections = ['projects', 'archive', 'research', 'writing', 'about', 'contact'];
  const starts = sections.map(id => html.indexOf('id="' + id + '"'));
  assert.ok(starts.every((start, i) => start > (starts[i - 1] ?? -1)));
  const [, archive, research, writing, about] = starts.map((start, i) => html.slice(start, starts[i + 1]));
  assert.equal((archive.match(/class="archive-card"/g) ?? []).length, 4);
  const cards = [...archive.matchAll(/<a class="archive-card" href="([^"]+)"[^>]*>.*?<img src="([^"]+)"/g)];
  assert.deepEqual(cards.map(match => match[1]), projects);
  assert.equal(new Set(cards.map(match => match[2])).size, cards.length);
  for (const [index, path] of projects.entries()) {
    assert.ok(pages.get(path).includes('images/projects/project' + (index + 1) + '.webp'));
  }
  assert.match(html, /<details id="archive" class="wrap block-section"><summary>更多作品/);
  assert.doesNotMatch(html, /过往项目|研究笔记/);
  assert.match(research, /id="research-heading">学术/);
  assert.ok(research.indexOf('iBench') < research.indexOf('Awesome RSI'));
  for (const path of ['', 'tasks', 'contributors']) assert.ok(research.includes('href="https://ibench.ai/' + path + '"'));
  assert.equal((research.match(/class="research-sketch"/g) ?? []).length, 3);
  assert.equal((research.match(/href="https:\/\/github\.com\/[^"]+#[^"]+"/g) ?? []).length, 4);
  assert.equal((writing.match(/<time /g) ?? []).length, posts.length ? Math.min(editions('').length, 4) : 4);
  assert.match(writing, /href="\/blog\/"/);
  assert.match(writing, /01Founder/);
  assert.match(about, /<details><summary>/);
  assert.match(about, /images\/profile\.webp/);
  assert.match(html.slice(starts[5]), /href="\/#home"/);
});

test('the bilingual biography keeps projects, research and the available publication linked', () => {
  const hasPublication = [...posts, ...archiveLinks].some(item => item.channel === '01Founder');
  for (const prefix of ['', '/en']) {
    const html = pages.get(prefix + '/');
    const about = html.slice(html.indexOf('id="about"'), html.indexOf('id="contact"'));
    const [intro, history] = about.split('<details>');
    assert.ok(history?.startsWith('<summary>'), 'Experience must be collapsed by default');
    assert.ok(intro.includes(prefix ? 'About me' : '关于我'));
    const lead = intro.match(/<p class="about-lead">(.*?)<\/p>/)?.[1].replace(/<[^>]+>/g, '');
    assert.equal(lead, prefix
      ? 'In 2023, I dropped out of the University of Auckland to work in AI.'
      : '2023 年，我从奥克兰大学退学，去做 AI。');
    assert.match(intro, prefix ? /accounting and business/ : /会计和商业/);
    assert.match(intro, prefix ? /ChatGPT.*finals.*It got it right\./ : /期末考试题.*ChatGPT.*它做对了。/);
    for (const item of [prefix ? 'MiraclePlus' : '奇绩创坛', 'Founder Park', 'ListenHub', 'HackathonWeekly']) {
      assert.ok(history.includes(item) && !intro.includes(item), item + ' belongs in the folded biography');
    }
    assert.match(about, /<img [^>]*profile\.webp[^>]*alt="[^"]+"/);
    assert.ok(intro.includes('href="https://github.com/MaxForAI"'));
    assert.ok(intro.includes('href="' + prefix + '/work/micarun/"'));
    assert.ok(intro.includes('01Founder'));
    assert.equal(intro.includes('href="' + prefix + '/blog/?source=01Founder"'), hasPublication);
    for (const path of ['/project-one/', '/#ibench', '/#awesome-rsi', '/work/tokenless/']) {
      assert.ok(about.includes('href="' + prefix + path + '"'), 'Missing reference to ' + path);
    }
    assert.ok(history.includes('5,000') && !intro.includes('5,000'));
  }
});

test('the blog separates readable posts from the four original X links', () => {
  const index = pages.get('/blog/');
  assert.match(index, /<title>AI 编程实测与 Mac 本地推理 \| Max Liu 的博客 · 01Founder<\/title>/);
  assert.match(pages.get('/en/blog/'), /<title>AI coding tests and local models on Mac \| Max Liu · 01Founder<\/title>/);
  for (const path of ['/blog/', '/en/blog/']) {
    const blog = pages.get(path);
    assert.match(blog, /rel="author"[^>]*href="\/(?:en\/)?#about"/);
    const prefix = path === '/en/blog/' ? '/en' : '';
    assert.equal(blog.includes('href="' + prefix + '/feed.xml"'), !drafts && editions(prefix).length > 0);
    assert.equal((blog.match(/<time /g) ?? []).length, 4 + editions(prefix).length + archiveLinks.length);
  }
  assert.match(index, /公众号/);
  assert.match(index, /01Founder/);
  assert.match(index, /type="search"/);
  assert.equal((index.match(/href="https:\/\/x\.com\/MaxForAI\/status\/\d+"/g) ?? []).length, 4);
  for (const link of archiveLinks) {
    assert.ok(index.includes('href="' + link.syndication.replaceAll('&', '&amp;') + '"'));
    assert.ok(index.includes('dateTime="' + link.date + '"'));
  }
  for (const post of posts) {
    const html = pages.get(post.path);
    const prefix = post.language === 'en' ? '/en' : '';
    assert.ok(pages.get(prefix + '/blog/').includes('href="' + post.path + '"'));
    assert.match(html, /<meta property="og:type" content="article"/);
    assert.equal(html.includes('content="noindex, nofollow"'), drafts || post.draft);
    const entry = graphOf(html).find(node => node['@type'] === 'BlogPosting');
    assert.equal(entry.inLanguage, prefix ? 'en' : 'zh-CN');
    assert.ok(html.includes('data-post="' + post.path + '" lang="' + entry.inLanguage + '"'));
    assert.equal(entry.headline, post.title);
    assert.equal(entry.description, post.summary);
    assert.equal(entry.author['@id'], home + '#author');
    assert.equal(entry.author.url, home);
    assert.equal(entry.datePublished, post.published);
    assert.equal(entry.dateModified, post.updated);
    assert.equal(entry.sameAs, post.original);
    assert.equal(entry.isBasedOn?.url, post.syndication);
    assert.deepEqual(entry.citation ?? [], post.citations);
    assert.ok(post.citations.every(link => post.html.includes('href="' + link.replaceAll('&', '&amp;') + '"')));
    if (post.channel) assert.equal(entry.isPartOf[1].name, post.channel);
    assert.ok(html.includes('rel="author" href="' + prefix + '/#about"'));
    if (post.related) {
      const project = '/work/' + post.related + '/';
      const dest = work.includes(project) ? project : '/#' + post.related;
      assert.ok(html.includes('href="' + prefix + dest + '"'), 'Missing related project');
      if (work.includes(project)) {
        const software = graphOf(pages.get(prefix + project)).find(node => node['@type'] === 'SoftwareSourceCode');
        assert.equal(entry.about['@id'], software['@id']);
        assert.equal(entry.about.codeRepository, software.codeRepository);
      } else {
        assert.ok(pages.get('/').includes('href="' + entry.mentions.url + '"'));
      }
    }
    assert.equal(!!entry.image, !!post.cover);
    if (post.cover) assert.equal(entry.image, new URL(post.cover, home).href);
    if (!post.published) assert.ok(!html.includes('property="article:published_time"'));
    assert.ok(html.includes('href="' + prefix + '/blog/"'));
    assert.ok(html.includes(post.html));
    assert.equal(html.includes('class="draft-label"'), post.draft && !post.syndication);
    if (post.syndication) {
      assert.match(html, post.dateLabel === 'original' ? /原文标注/ : /转载于/);
      assert.ok(html.includes('href="' + post.syndication.replaceAll('&', '&amp;') + '"'));
      if (post.original) assert.ok(html.includes('href="' + post.original.replaceAll('&', '&amp;') + '"'));
      if (post.coverage === 'partial') assert.match(html, /部分配图见转载页/);
      if (post.coverage === 'text') assert.match(html, post.draft ? /本地文字版/ : /文字版/);
      assert.doesNotMatch(post.html, /文章来自于?微信公众|tougao@huxiu|appendQr|STATIC_URL|<script|<iframe/);
      if (post.draft) {
        for (const [img] of post.html.matchAll(/<img [^>]+>/g)) {
          assert.match(img, /src="\/images\/01founder\/[a-f0-9]{20}\.(jpg|png|webp|gif)"/);
          assert.match(img, /width="\d+" height="\d+" loading="lazy"/);
        }
      }
    }
    assert.doesNotMatch(html, /【正文开始】|【正文结束】/);
    for (const { id } of post.headings) assert.ok(html.includes('id="' + id + '"'));
  }
});

test('each summary stays with its own article and project in both blog languages', () => {
  const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
  for (const prefix of ['', '/en']) {
    const metadata = [
      ...editions(prefix).map(post => ({ ...post, url: post.path })),
      ...archiveLinks.map(link => ({ ...link, url: link.syndication })),
      ...Object.entries(xNotes).map(([url, note]) => ({ ...note, url })),
    ];
    const index = pages.get(prefix + '/blog/');
    const rows = index.split('<li>').slice(1).map(row => row.split('</li>')[0]);
    for (const { url, summary, related, jump } of metadata) {
      const row = rows.find(r => r.includes('href="' + escape(url) + '"'));
      assert.ok(row, 'Missing article row for ' + url);
      if (summary) assert.ok(row.includes(escape(summary)), 'Missing summary for ' + url);
      assert.equal(row.includes('class="entry-jump"'), !!jump);
      if (jump) {
        const link = row.match(/<a class="entry-jump"[^>]*>[\s\S]*?<\/a>/)?.[0];
        assert.ok(link?.includes('href="' + url + '#' + jump.id + '"'), 'Incorrect section for ' + url);
        assert.ok(link.includes(escape(jump.title)));
      }
      assert.equal(row.includes('class="entry-related"'), !!related, 'Wrong association for ' + url);
      if (!related) continue;
      const project = '/work/' + related + '/';
      const dest = work.includes(project) ? project : '/#' + related;
      assert.ok(row.includes('href="' + prefix + dest + '"'), 'Missing project link for ' + url);
      const group = metadata.filter(item => item.related === related)
        .sort((a, b) => index.indexOf('href="' + escape(a.url) + '"') - index.indexOf('href="' + escape(b.url) + '"'));
      const source = pages.get(prefix + dest.split('#')[0]);
      if (work.includes(project) ? group.slice(0, 3).some(entry => entry.url === url) : group.length === 1 && url.startsWith('/')) {
        assert.ok(source.includes('href="' + escape(url) + '"'), 'Missing further reading for ' + url);
      } else {
        assert.ok(source.includes('href="' + prefix + '/blog/?project=' + related + '"'), 'Missing reading list for ' + related);
      }
    }
  }
});

test('each practical guide points to an answer and preserves its original publication date', () => {
  const guides = [
    ['claude-code-css-tokens', /Claude Code.*省 Token/, /减少 Token/, 'language-prompt'],
    ['mac-local-model-sharing', /Mac.*本地模型.*重复加载/, /两个终端/, '0 workers'],
    ['codex-animated-glb', /Three\.js.*GLB.*动画/, /完整示例/, 'AnimationMixer'],
    ['verify-ai-coding-devin', /AI.*代码.*验收/, /提示词/, 'language-prompt'],
  ];
  const feed = read('feed.xml');
  const map = read('sitemap.xml');
  for (const [slug, question, answer, example] of guides) {
    const path = '/blog/' + slug + '/';
    const post = posts.find(item => item.path === path);
    assert.ok(post && !post.draft && post.citations.length > 0, path);
    assert.match(post.title, question);
    assert.match(post.jump.title, answer);
    assert.ok(post.html.includes(example));
    assert.equal(post.published, '2026-12-27');
    assert.ok(post.updated > post.published);
    const link = new URL(path, home).href;
    assert.ok(map.includes(link + '</loc><lastmod>' + post.updated + '</lastmod>'));
    const entry = feed.split('<item>').find(item => item.includes('<link>' + link + '</link>')).split('</item>')[0];
    assert.ok(entry.includes('<title>' + escapeXml(post.title) + '</title>'));
    assert.ok(entry.includes('<description>' + escapeXml(post.summary) + '</description>'));
    assert.ok(entry.includes('<pubDate>' + new Date(post.published).toUTCString() + '</pubDate>'));
    assert.ok(pages.get(path).includes('property="article:modified_time" content="' + post.updated + '"'));
  }
});

test('English guides have the matching evidence, language, anchors and independent first-publication dates', () => {
  const cases = [
    ['claude-code-css-tokens', /reduce Claude Code token usage/i, ['1,017,642', '403,995', '473,354', '407,603', '613,647', '53.5%', '60.3%', '10.8%', 'TOKENLESS_MODE=off']],
    ['mac-local-model-sharing', /share.*MLX.*Mac/i, ['1,296.4', '649.9', '49.9%', '0 workers', '23.53', '23.95', 'v0.19.0']],
    ['codex-animated-glb', /GLB animation.*Three\.js/i, ['151,488', 'Swimming_Normal', 'AnimationMixer', 'mixer.update(dt)', 'three@0.170.0']],
    ['verify-ai-coding-devin', /test AI-generated code/i, ['2024', 'PUBLIC_PAGE_URL', 'browser.newContext', 'visitor.close()', 'language-prompt']],
  ];
  for (const [slug, title, facts] of cases) {
    const path = '/blog/' + slug + '/';
    const zh = posts.find(post => post.path === path);
    const en = posts.find(post => post.path === '/en' + path);
    assert.ok(zh && en && !zh.draft && !en.draft);
    assert.match(en.title, title);
    assert.equal(en.published, '2026-12-29');
    assert.ok(en.citations.length > 0);
    assert.doesNotMatch(en.html.replace(/<[^>]+>/g, ''), /[\p{Script=Han}]/u);
    assert.deepEqual(en.headings.map(item => item.id), zh.headings.map(item => item.id));
    for (const post of [zh, en]) {
      const english = post === en;
      const prefix = english ? '/en' : '';
      const root = home + (english ? 'en/' : '');
      const html = pages.get(post.path);
      const entity = graphOf(html).find(item => item['@type'] === 'BlogPosting');
      const counterpart = english ? zh : en;
      const url = new URL(post.path, home).href;
      assert.equal(entity.isPartOf['@id'], root + 'blog/#main');
      assert.equal(entity[english ? 'translationOfWork' : 'workTranslation']['@id'], new URL(counterpart.path, home).href + '#main');
      assert.equal(graphOf(html).find(item => item['@type'] === 'BreadcrumbList').itemListElement[1].item, root + 'blog/');
      assert.ok(html.includes('class="answer-link"') && html.includes('href="' + post.path + '#' + post.jump.id + '"'));
      assert.ok(html.includes('property="og:image:alt" content="' + escapeXml(post.coverAlt) + '"'));
      assert.ok(read('sitemap.xml').includes(url + '</loc><lastmod>' + (post.updated ?? post.published) + '</lastmod>'));
      assert.ok(read(prefix + '/feed.xml').includes('<title>' + escapeXml(post.title) + '</title>'));
      const index = pages.get(prefix + '/blog/');
      const blog = graphOf(index).find(item => item['@type'] === 'Blog');
      assert.ok(blog.blogPost.some(item => item['@id'] === url + '#main'));
      assert.ok(!index.includes('href="' + counterpart.path + '"'));
      for (const token of facts) assert.ok(post.html.includes(token), post.path + ' missing ' + token);
      if (post.related !== 'ibench') {
        const workPage = pages.get(prefix + '/work/' + post.related + '/');
        assert.ok(workPage.includes('href="' + post.path + '#' + post.jump.id + '"'));
      }
      for (const [, href] of post.html.matchAll(/href="(\/[^"]*)"/g)) {
        assert.equal(href.startsWith('/en/'), english, 'Wrong language in ' + href);
      }
    }
  }
});

test('public pages have unique descriptions, titles and a short path from the home page', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const [path, html] of pages) {
    if (posts.some(post => post.draft && post.path === path)) continue;
    const title = html.match(/<title>(.+?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert.ok(!titles.has(title) && !descriptions.has(description), path);
    titles.add(title);
    descriptions.add(description);
    const root = path.startsWith('/en/') ? '/en/' : '/';
    const isPost = posts.some(post => post.path === path);
    const source = pages.get(root + (isPost ? 'blog/' : ''));
    if (path !== root) assert.ok(source.includes('href="' + path + '"'), 'Missing link to ' + path);
    assert.doesNotMatch(html, /(?:content|href)="[^"]*(?:127\.0\.0\.1|localhost):\d+\/[^"]*"/);
  }
});

test('archived projects explain the screenshots and link related pages in the same language', () => {
  for (const prefix of ['', '/en']) {
    for (const path of projects) {
      const html = pages.get(prefix + path);
      assert.match(html, /class="case-cover"[^>]*><img [^>]*alt="[^"]{15,}"/);
      assert.ok(html.includes('class="next-article" href="' + prefix + '/'));
      assert.ok((html.match(/<h2 id=/g) ?? []).length >= 2);
      assert.doesNotMatch(html, /GDPR|App Store Rating|精准分析|革命|Recognition Accuracy/);
    }
    const label = pages.get(prefix + '/project-four/');
    assert.match(label, prefix ? /oolong tea/i : /乌龙茶/);
    assert.match(label, prefix ? /allergen statement/ : /过敏原声明/);
  }
});

test('work pages include bilingual setup links, the same example commands and a dated sitemap entry', () => {
  const map = read('sitemap.xml');
  for (const path of work) {
    const examples = [path, '/en' + path].map(route => {
      const page = pages.get(route);
      assert.match(page, /class="text-link setup-link" href="https:\/\/github\.com\//);
      const command = page.match(/<pre><code>([\s\S]+?)<\/code><\/pre>/)?.[1];
      assert.ok(command?.includes('\n'), route);
      const modified = map.split(new URL(route, home).href + '</loc>')[1]?.split('</url>')[0];
      assert.match(modified, /^<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>$/);
      return { command, modified };
    });
    assert.deepEqual(examples[0], examples[1]);
  }
});

test('full-text search contains exactly the readable articles in this build', () => {
  assert.equal(existsSync(join(output, 'blog/search.json')), posts.length > 0);
  if (!posts.length) return;
  const index = JSON.parse(read('blog/search.json'));
  assert.deepEqual(Object.keys(index).sort(), posts.map(post => post.path).sort());
  for (const post of posts) {
    assert.ok(index[post.path].length > 0);
    if (post.subtitle) assert.ok(index[post.path].includes(post.subtitle));
    if (post.syndication) assert.ok(index[post.path].length > 250);
    assert.doesNotMatch(index[post.path], /<img src=|<p>|\/images\/01founder\//);
  }
});

test('normal builds never bundle draft routes, titles or article text', { skip: drafts }, () => {
  const scripts = readdirSync(join(output, 'assets')).filter(name => name.endsWith('.js'));
  const documents = [...pages.values(), read('404.html'), read('sitemap.xml'), read('llms.txt'), read('en/feed.xml'),
    existsSync(join(output, 'feed.xml')) ? read('feed.xml') : '', ...scripts.map(name => read(join('assets', name))),
    posts.length ? read('blog/search.json') : ''].join('\n');
  assert.ok(!existsSync(join(output, 'images/01founder')));
  assert.equal(archiveLinks.length, 0);
  assert.deepEqual(xNotes, {});
  for (const link of readArchiveLinks(true)) {
    assert.ok(!documents.includes(link.syndication));
    if (link.summary) assert.ok(!documents.includes(link.summary));
  }
  for (const note of Object.values(readXNotes(true))) assert.ok(!documents.includes(note.summary));
  for (const post of readPosts(true).filter(post => post.draft)) {
    if (post.tool) {
      assert.ok(!documents.includes(calculator));
      assert.ok(!documents.includes('Claude Code Token 费用计算器'));
      assert.ok(!documents.includes('ephemeral_1h_input_tokens'));
    }
    if (post.cover && !existsSync(join('public', post.cover))) {
      assert.ok(!existsSync(join(output, post.cover)), post.cover);
    }
    assert.ok(!documents.includes(post.path), 'Unexpected draft path');
    assert.ok(!documents.includes(post.title), 'Unexpected draft title');
    assert.ok(!documents.includes(post.summary), 'Unexpected draft summary');
    assert.ok(!documents.includes(post.html.slice(0, 80)), 'Unexpected draft body');
  }
  assert.doesNotMatch(documents, /drafts\.local\/|01founder\.local\/|\/Users\/mac\/Desktop\//);
});

test('Markdown keeps one title, links original sources and escapes input HTML', () => {
  const sample = [
    '---', 'topic: 随笔', 'original: https://mp.weixin.qq.com/s/example', '---',
    '# 标题', '正文', '', '## 章节', '<script>bad()</script>', '[ref](javascript:bad)', '[link](https://example.org)',
  ].join('\n');
  const post = parsePost('2026-11-30-example.md', sample, false);
  assert.equal(post.title, '标题');
  assert.equal(post.path, '/blog/example/');
  assert.equal(post.summary, '正文');
  assert.equal(post.original, 'https://mp.weixin.qq.com/s/example');
  assert.deepEqual(post.citations, ['https://example.org']);
  assert.equal(post.headings.length, 1);
  assert.equal(post.jump, undefined);
  const withJump = sample.replace('topic: 随笔', 'topic: 随笔\njump: section-1');
  assert.deepEqual(parsePost('2026-11-30-example.md', withJump, false).jump, post.headings[0]);
  assert.throws(() => parsePost('2026-11-30-example.md', withJump.replace('section-1', 'section-2'), false), /Unknown jump section/);
  assert.match(post.html, /<h2 id="section-1">章节<\/h2>/);
  assert.match(post.html, /rel="noopener noreferrer"/);
  assert.doesNotMatch(post.html, /<script|href="javascript:|<h1/);
  assert.throws(() => parsePost('2026-11-31-error.md', sample, false), /Invalid date/);
  assert.throws(() => parsePost('2026-11-30-error.md', sample + '\n# Extra', false), /section headings/);
  assert.throws(() => parsePost('2026-11-30-error.md', sample.replace('https://', 'javascript:'), false), /HTTPS/);
  assert.throws(() => parsePost('2026-11-30-error.md', sample.replace('original:', 'syndication:'), true), /metadata/);
  assert.throws(() => parsePost('2026-11-30-error.md', sample + '\n\n![](https://example.org/image)', true, new Map()), /Unlisted/);
});

test('article sources only include explicit, unique public HTTPS references', () => {
  const body = ['# Article', 'https://auto.example.com', '[in-site](/work/micarun/)',
    '[document](https://docs.example.com/guide) [same](https://docs.example.com/guide)',
    '[other](http://example.com)', '`https://code.example.com`'].join('\n\n');
  assert.deepEqual(parsePost('2026-11-30-links.md', body, false).citations, ['https://docs.example.com/guide']);
  assert.deepEqual(parsePost('2026-11-30-links.md', body, true).citations, []);
});

test('article metadata distinguishes first publication from reprint dates and local drafts', () => {
  const parse = (extra, draft = false) =>
    parsePost('2025-03-01-item.md', '---\ntopic: 研究\n' + extra + '\n---\n# 标题\n正文', draft);
  const reprint = 'sourceName: Outlet\nsyndication: https://example.org/post';
  assert.equal(parse('').published, '2025-03-01');
  assert.equal(parse('', true).published, undefined);
  assert.equal(parse(reprint).published, undefined);
  assert.equal(parse(reprint + '\ndateLabel: original').published, '2025-03-01');
  assert.equal(parse('published: 2025-02-11').date, '2025-02-11');
  const verified = parse(reprint + '\npublished: 2025-02-11\nupdated: 2025-04-18');
  assert.equal(verified.published, '2025-02-11');
  assert.equal(verified.date, '2025-03-01');
  assert.equal(verified.updated, '2025-04-18');
  assert.throws(() => parse('published: 2025-02-29'), /Invalid publication/);
  assert.throws(() => parse('published: 2025-03-02'), /later than/);
  assert.throws(() => parse('updated: 2025-02-28'), /predates/);
  assert.throws(() => parse(reprint + '\ndateLabel: original\npublished: 2025-02-11'), /Conflicting/);
  for (const cover of ['https://example.org/img.jpg', '/images/01founder/private.webp', '/images/../private.webp']) {
    assert.throws(() => parse('cover: ' + cover), /local public article image/);
  }
});
