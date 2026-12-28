import { useEffect, useState, type ReactNode } from 'react';
import { ArrowRight, Calculator, ChevronDown, Search, X } from 'lucide-react';
import { calculatorName, calculatorPath, guide } from '../data/calculator';
import { useOutlet, useSearchParams } from 'react-router-dom';
import { previewOnly } from 'virtual:posts';
import Link from '../components/SiteLink';
import { useLanguage } from '../context/LanguageContext';
import { ArticleList, Publications } from '../components/Writing';
import { profile } from '../data/profile';
import { entriesByLanguage, postsByLanguage, projectsWithReading, relatedProject, type Entry } from '../data/writing';
import { useHydrated } from '../utils/useHydrated';

const sourceOf = (item: Entry) => 'href' in item ? 'x' : item.channel === profile.publication ? 'wechat' : 'onsite';
const sources = new Set(entriesByLanguage.zh.map(sourceOf));
const channels = ['all', 'wechat', 'onsite', 'x'] as const;
type Channel = (typeof channels)[number];
const channelParam = (channel: Channel) => channel === 'wechat' ? profile.publication : channel;

function useSearchIndex(active: boolean) {
  const [index, setIndex] = useState<Record<string, string>>();
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    if (!active || index || unavailable) return;
    const request = new AbortController();
    fetch(new URL('blog/search.json', document.baseURI), { signal: request.signal })
      .then(response => {
        if (!response.ok) throw new Error('Search index unavailable');
        return response.json();
      })
      .then(setIndex)
      .catch(() => { if (!request.signal.aborted) setUnavailable(true); });
    return () => request.abort();
  }, [active, index, unavailable]);
  return { index, unavailable, pending: active && !index && !unavailable };
}

function Selector({ label, options, value, onChange, children }: {
  label: string; options: string[]; value: string; onChange: (value: string) => void; children?: ReactNode;
}) {
  return (
    <label className="blog-select">
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)}>
        <option value="">{label}</option>
        {options.map(option => <option key={option}>{option}</option>)}
        {children}
      </select>
      <ChevronDown size={14} aria-hidden="true" />
    </label>
  );
}

export default function Blog() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const entries = entriesByLanguage[language];
  const posts = postsByLanguage[language];
  const years = [...new Set(entries.map(item => item.date.slice(0, 4)))];
  const topicOf = (item: Entry) => 'href' in item
    ? (item.topic.zh.startsWith('开源') ? (zh ? '开发与开源' : 'Open source') : (zh ? '模型与研究' : 'AI research')) : item.topic;
  const topics = [...new Set(entries.map(topicOf).filter((topic): topic is string => !!topic))];
  const [keyword, setKeyword] = useState('');
  // Static HTML represents the complete list. Apply the URL filter after hydration.
  const hydrated = useHydrated();
  const [params, setParams] = useSearchParams();
  const filter = (hydrated && channels.find(key =>
    key !== 'all' && sources.has(key) && channelParam(key) === params.get('source'))) || 'all';
  const requestedProject = hydrated ? params.get('project') : null;
  const project = requestedProject === 'all' && projectsWithReading.length > 0
    ? 'all' : projectsWithReading.find(item => item.slug === requestedProject)?.slug ?? '';
  const setFilter = (key: Channel, slug: string = project) => {
    const next = new URLSearchParams();
    if (key !== 'all') next.set('source', channelParam(key));
    if (slug) next.set('project', slug);
    setParams(next, { replace: true });
  };
  const [year, setYear] = useState('');
  const [chosenTopic, setTopic] = useState('');
  const topic = topics.includes(chosenTopic) ? chosenTopic : '';
  const selectTopic = (value: string) => {
    const slug = value.startsWith('project:') ? value.slice(8) : '';
    setTopic(slug ? '' : value);
    setFilter(filter, slug);
  };
  // Keep filters when opening an article and returning to the index.
  const article = useOutlet();
  const query = keyword.trim().toLowerCase();
  const { index, unavailable, pending } = useSearchIndex(posts.length > 0 && !!query);
  if (article) return article;
  const snippets: Record<string, string> = {};
  const matches = entries.filter(item => {
    if (!item.date.startsWith(year)) return false;
    if (project === 'all' && !item.related) return false;
    if (project && project !== 'all' && project !== item.related) return false;
    if (!project && topic && topic !== topicOf(item)) return false;
    if (!query) return true;
    const fields = 'href' in item
      ? [item.zh, item.en, item.topic.en, 'X']
      : [item.title, item.channel, item.sourceName];
    const related = relatedProject(item.related);
    if ([...fields, topicOf(item), item.date, item.summary, related?.title, related?.slug]
      .join(' ').toLowerCase().includes(query)) return true;
    if (!('path' in item)) return false;
    const text = index?.[item.path];
    if (!text) return false;
    const match = text.toLowerCase().indexOf(query);
    if (match === -1) return false;
    const start = Math.max(0, match - 15);
    const end = match + query.length + 52;
    snippets[item.path] = (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
    return true;
  });
  const visible = matches.filter(entry => filter === 'all' || sourceOf(entry) === filter);
  const labels = {
    all: zh ? '全部' : 'All',
    wechat: profile.publication,
    onsite: zh ? '站内文章' : 'Essays',
    x: zh ? 'X 文章' : 'On X',
  };
  const clear = () => { setFilter('all', ''); setKeyword(''); setYear(''); setTopic(''); };
  const placeholder = posts.length && !unavailable
    ? (zh ? '搜索标题、正文' : 'Search articles')
    : (zh ? '搜索标题、主题' : 'Title or topic');
  const showArchive = sources.has('wechat');
  const wechat = visible.filter(item => sourceOf(item) === 'wechat');
  const localCount = wechat.filter(item => 'path' in item).length;
  const offsite = wechat.length - localCount;

  return (
    <main id="content" className="wrap blog">
      <div className="blog-heading">
        <h1>{zh ? '博客' : 'Blog'}{zh && <span className="section-en" lang="en" aria-hidden="true">Blog</span>}</h1>
        <Publications />
      </div>
      <div className="blog-intro">
        <p>{zh ? (
          <>我是 <Link to="/#about" rel="author">Max Liu</Link>，在 <a href={profile.github}>GitHub</a> 做开源工具，在公众号 {profile.publication} 写 AI 产品实测。这里可以找到 Claude Code 的用量对照、Mac 本地模型的内存测试，以及能直接运行的 Three.js 示例。</>
        ) : (
          <>I’m <Link to="/#about" rel="author">Max Liu</Link>. I build <a href={profile.github}>open-source tools</a> and write about AI products on {profile.publication}. These guides include my Claude Code token counts, Mac memory tests and a working Three.js example.</>
        )}</p>
        {guide && <Link className="text-link calc-entry" to={calculatorPath}>
          <Calculator size={16} aria-hidden="true" />{calculatorName[language]}<ArrowRight size={16} aria-hidden="true" />
        </Link>}
        {!previewOnly && posts.some(post => post.language === language) && <a className="feed-link" href={zh ? '/feed.xml' : '/en/feed.xml'} type="application/rss+xml">
          {zh ? '订阅 RSS' : 'RSS feed'}
        </a>}
      </div>
      <div className="blog-tools">
        {sources.size > 1 ? (
          <div className="blog-tabs" role="group" aria-label={zh ? '按来源筛选' : 'Filter by source'}>
            {channels.map(key => (key === 'all' || sources.has(key)) && (
              <button type="button" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {labels[key]}<span>{key === 'all' ? matches.length : matches.filter(entry => sourceOf(entry) === key).length}</span>
              </button>
            ))}
          </div>
        ) : <h2>{zh ? 'X 上的文章' : 'Articles on X'}</h2>}
        <div className="blog-controls">
          {(showArchive || projectsWithReading.length > 0) && (
            <>
              <Selector label={zh ? '全部年份' : 'All years'} value={year} options={years} onChange={setYear} />
              <Selector label={zh ? '全部主题' : 'All topics'} value={project ? 'project:' + project : topic}
                options={topics} onChange={selectTopic}>
                {projectsWithReading.length > 0 && (
                  <optgroup label={zh ? '作品与研究' : 'Work and research'}>
                    <option value="project:all">{zh ? '全部关联' : 'All related'}</option>
                    {projectsWithReading.map(item => (
                      <option key={item.slug} value={'project:' + item.slug}>{item.title}</option>
                    ))}
                  </optgroup>
                )}
              </Selector>
            </>
          )}
          <label className="blog-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" aria-label={placeholder} placeholder={placeholder} value={keyword}
              onChange={e => setKeyword(e.target.value)} />
          </label>
        </div>
      </div>
      <div className="blog-index">
        <div className="sr-only" role="status">
          {visible.length}{zh ? ' 篇文章' : visible.length === 1 ? ' article' : ' articles'}
        </div>
        {wechat.length > 0 && (
          <p className="archive-note">
            <span>{zh ? '公众号日期取自署名转载页' : 'WeChat dates follow the credited editions'}</span>
            <span>{localCount}{zh ? ' 篇站内阅读' : ' on site'}{offsite > 0 && (' · ' + offsite + (zh ? ' 篇外链' : ' external'))}</span>
          </p>
        )}
        {unavailable && query && <p className="archive-note" role="status">
          {zh ? '暂时只能搜索标题、主题和摘要。' : 'Only titles, topics and excerpts are searchable right now.'}
        </p>}
        {visible.length ? <ArticleList items={visible} excerpts={posts.length > 0 || showArchive} snippets={snippets} query={query} />
          : pending ? <p className="blog-empty" role="status">{zh ? '正在检索正文…' : 'Searching…'}</p> : (
          <p className="blog-empty">
            {zh ? '没找到匹配的文章。' : 'No matching articles.'}
            <button type="button" className="text-link" onClick={clear}>
              <X size={16} aria-hidden="true" />{zh ? '清除筛选' : 'Clear filters'}
            </button>
          </p>
        )}
      </div>
    </main>
  );
}
