import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import Link from '../components/SiteLink';
import CopyButton from '../components/CopyButton';
import type { Post } from 'virtual:posts';
import { ArticleDate } from '../components/Writing';
import { useLanguage } from '../context/LanguageContext';
import { useHydrated } from '../utils/useHydrated';
import { postsByLanguage, relatedProject } from '../data/writing';
import { calculatorName, calculatorPath, guide } from '../data/calculator';

// On direct entry, reuse the pre-rendered article. Reloading its JS chunk would
// unnecessarily delay hydration and could disrupt a deep link to a heading.
function initialArticle() {
  if (typeof document === 'undefined') return;
  const body = document.querySelector<HTMLElement>('#content .prose[data-post]');
  if (body) return { path: body.dataset.post, html: body.innerHTML };
}
const initial = initialArticle();

function ArticleBody({ post }: { post: Post }) {
  const zh = useLanguage().language === 'zh';
  const [html, setHtml] = useState(post.html ?? (initial?.path === post.path ? initial.html : undefined));
  const [failed, setFailed] = useState(false);
  const [examples, setExamples] = useState<HTMLElement[]>([]);
  const findExamples = useCallback((body: HTMLDivElement | null) => {
    const tools = body?.querySelectorAll<HTMLElement>('.code-sample > .code-tools');
    if (tools?.length) setExamples(Array.from(tools));
  }, []);
  useEffect(() => {
    if (html !== undefined || !post.load) return;
    let active = true;
    post.load().then(
      module => { if (active) setHtml(module.default); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [html, post]);

  useEffect(() => {
    // In the authoring server the page can have a hash before the body arrives.
    if (html === undefined || initial?.path === post.path || !location.hash.startsWith('#section-')) return;
    const target = document.getElementById(location.hash.slice(1));
    const frame = requestAnimationFrame(() => target?.scrollIntoView({ behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, [html, post.path]);

  if (failed) return <a className="text-link" href={post.path}>{zh ? '重新打开文章' : 'Reload article'}</a>;
  if (html === undefined) return <p className="prose" role="status">{zh ? '正在加载正文…' : 'Loading…'}</p>;
  // The build renders Markdown with raw HTML input disabled.
  return <>
    <div ref={findExamples} className="prose" data-post={post.path} lang={post.language === 'en' ? 'en' : 'zh-CN'} dangerouslySetInnerHTML={{ __html: html }} />
    {examples.map((target, i) => {
      const code = target.nextElementSibling?.querySelector('code');
      const label = code?.classList.contains('language-prompt')
        ? (zh ? '复制提示词' : 'Copy prompt') : (zh ? '复制代码' : 'Copy code');
      return createPortal(<CopyButton label={label} value={code?.textContent?.trimEnd() ?? ''} />, target, String(i));
    })}
  </>;
}

export default function Article({ post }: { post: Post }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const { state } = useLocation();
  const back = '/blog/' + (useHydrated() ? state?.blogSearch ?? '' : '');
  const originalDate = post.dateLabel === 'original';
  const lang = post.language === 'en' ? 'en' : 'zh-CN';
  const posts = postsByLanguage[language];
  const next = posts.length > 1 ? posts[(posts.indexOf(post) + 1) % posts.length] : undefined;
  const related = relatedProject(post.related);
  return (
    <main id="content" className="wrap reader">
      <div className="reading-progress" aria-hidden="true" />
      <Link className="text-link reader-back" to={back}>
        <ArrowLeft size={17} aria-hidden="true" />{zh ? '全部文章' : 'All articles'}
      </Link>
      <article key={post.path}>
        <header>
          <h1 lang={lang}>{post.title}</h1>
          {post.subtitle && <p className="subtitle" lang={lang}>{post.subtitle}</p>}
          <div className="byline">
            <Link className="byline-author" to="/#about" rel="author">Max Liu</Link>
            {post.channel && <span>{post.channel}</span>}
            {post.syndication ? (
              <span className="edition-date">
                {originalDate ? (zh ? '原文标注' : 'Original date') : (zh ? '转载于' : 'Reprinted')}
                <ArticleDate date={post.date} reprint originalDate={originalDate} />
              </span>
            ) : <ArticleDate date={post.date} draft={post.draft} />}
            {post.syndication && post.published && !originalDate && (
              <span className="edition-date">{zh ? '首发' : 'Published'}<ArticleDate date={post.published} originalDate /></span>
            )}
            {post.updated && <span className="edition-date">{zh ? '更新' : 'Updated'}<ArticleDate date={post.updated} /></span>}
            <span>{post.minutes}{zh ? ' 分钟阅读' : post.language === 'en' ? ' min read' : ' min read · 中文'}</span>
          </div>
          {(post.original || post.syndication) && <div className="reader-sources">
            {post.syndication && (
              <a href={post.syndication} target="_blank" rel="noopener noreferrer">
                {post.sourceName}{zh ? ' 转载页' : ' edition'}<ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            {post.original && (
              <a href={post.original} target="_blank" rel="noopener noreferrer">
                {post.original.startsWith('https://mp.weixin.qq.com/')
                  ? (zh ? '微信原文' : 'WeChat original') : (zh ? '原文' : 'Original')}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
            {post.coverage === 'text' && <span>{zh ? (post.draft ? '本地文字版' : '文字版') : 'Text-only edition'}</span>}
            {post.coverage === 'partial' && <span>{zh ? '部分配图见转载页' : 'Some images only on the source page'}</span>}
          </div>}
        </header>
        {post.jump && <Link className="answer-link" state={state} lang={lang} to={post.path + '#' + post.jump.id}>
          <ArrowDownRight size={17} aria-hidden="true" />{post.jump.title}
        </Link>}
        {post.headings.length > 1 && (
          <details className="post-toc">
            <summary>{zh ? '文章目录' : 'Contents'}<ChevronDown size={16} aria-hidden="true" /></summary>
            <nav aria-label={zh ? '文章目录' : 'Contents'}>
              {post.headings.map(heading => (
                <Link key={heading.id} to={post.path + '#' + heading.id} state={state} lang={lang}>{heading.title}</Link>
              ))}
            </nav>
          </details>
        )}
        <ArticleBody post={post} />
      </article>
      <nav className="reader-end" aria-label={zh ? '文章导航' : 'Article navigation'}>
        {guide && post.related === 'tokenless' && !post.syndication && (
          <Link className="next-article" to={calculatorPath}>
            <span>{zh ? '在线工具' : 'Tool'}</span>
            <span>{calculatorName[language]}<ArrowRight size={21} className="forward-arrow" aria-hidden="true" /></span>
          </Link>
        )}
        {related && (
          <Link className="next-article" to={'path' in related ? related.path : '/#' + related.slug}>
            <span>{'path' in related ? (zh ? '相关作品' : 'Related work') : (zh ? '相关研究' : 'Related research')}</span>
            <span>{related.title}{'detail' in related && ' · ' + related.detail.category[language]}
              <ArrowRight size={21} className="forward-arrow" aria-hidden="true" />
            </span>
          </Link>
        )}
        {next && (
          <Link className="next-article" to={next.path} state={state}>
            <span>{zh ? '继续阅读' : 'Read next'}</span>
            <span lang={next.language === 'en' ? 'en' : 'zh-CN'}>{next.title}<ArrowRight size={21} className="forward-arrow" aria-hidden="true" /></span>
          </Link>
        )}
        <div className="footnote">
          <Link className="text-link" to={back}><ArrowLeft size={16} aria-hidden="true" />{zh ? '全部文章' : 'All articles'}</Link>
          <Link className="text-link" to={post.path + '#content'} state={state}>{zh ? '回到顶部' : 'Back to top'}<ArrowUp size={16} aria-hidden="true" /></Link>
        </div>
      </nav>
    </main>
  );
}
