import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SiWechat, SiX } from 'react-icons/si';
import { useLocation } from 'react-router-dom';
import Link from './SiteLink';
import { articles, profile } from '../data/profile';
import { calculatorName, calculatorPath, guide } from '../data/calculator';
import { postsByLanguage, relatedProject, type Entry } from '../data/writing';
import { useLanguage } from '../context/LanguageContext';
import { SectionTitle } from './Marks';
import CopyButton from './CopyButton';

export function Publications() {
  const zh = useLanguage().language === 'zh';
  return (
    <div className="publications">
      <div className="publication">
        <SiWechat size={19} aria-hidden="true" />
        {zh ? '公众号' : 'WeChat'} <strong>{profile.publication}</strong>
        <CopyButton value={profile.publication} label={zh ? '复制公众号名称' : 'Copy publication name'} />
      </div>
      <a href={profile.x} className="text-link" target="_blank" rel="noopener noreferrer">
        <SiX size={15} aria-label="X" />MaxForAI<ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

export function ArticleDate({ date, draft, reprint, topic, originalDate }: {
  date: string; draft?: boolean; reprint?: boolean; topic?: string; originalDate?: boolean;
}) {
  const zh = useLanguage().language === 'zh';
  const hint = originalDate ? (zh ? '原文标注日期' : 'Original date shown in source')
    : reprint ? (zh ? '转载日期' : 'Reprint date') : draft ? (zh ? '本地稿件日期' : 'Local draft date') : undefined;
  return (
    <span className="article-date">
      <time dateTime={date} title={hint}>
        {date.replace(/-/g, '.')}
      </time>
      {topic && <span className="entry-topic">{topic}</span>}
      {draft && !reprint && <span className="draft-label">{zh ? '本地预览' : 'Local preview'}</span>}
    </span>
  );
}

function Match({ text, query }: { text: string; query: string }) {
  const start = query ? text.toLowerCase().indexOf(query) : -1;
  if (start < 0) return <>{text}</>;
  const end = start + query.length;
  return <>{text.slice(0, start)}<mark>{text.slice(start, end)}</mark>{text.slice(end)}</>;
}

export function ArticleList({ items, excerpts = false, snippets = {}, query = '' }: {
  items: Entry[]; excerpts?: boolean; snippets?: Record<string, string>; query?: string;
}) {
  const { search } = useLocation();
  const returnFilter = excerpts && search ? { blogSearch: search } : undefined;
  const { language } = useLanguage();
  const zh = language === 'zh';
  return (
    <ul className={excerpts ? 'article-list essays' : 'article-list'}>
      {items.map(item => {
        const project = excerpts && relatedProject(item.related);
        const related = project && (
          <Link className="entry-related" to={'path' in project ? project.path : '/#' + project.slug}>
            <span>{'path' in project ? (zh ? '相关作品' : 'Related work') : (zh ? '相关研究' : 'Related research')}</span>
            <span><Match text={project.title} query={query} /></span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        );
        const local = 'path' in item;
        const x = 'href' in item;
        const lang = local && item.language === 'en' ? 'en' : 'zh-CN';
        const jump = excerpts && local && item.jump;
        const summary = excerpts && (local ? snippets[item.path] ?? item.summary : item.summary);
        const content = (
          <>
            {x ? (
              <span className="article-date">
                <time dateTime={item.date}>{item.date.replace(/-/g, '.')}</time>
                <SiX size={13} aria-label="X" />
              </span>
            ) : (
              <ArticleDate date={item.date} reprint={!!item.syndication} originalDate={local && item.dateLabel === 'original'}
                draft={local && item.draft} topic={excerpts ? item.topic : undefined} />
            )}
            <span className="article-entry" lang={x ? undefined : lang}>
              <span className="entry-title"><Match text={x ? item[language] : item.title} query={query} /></span>
              {summary && <span className="entry-summary" lang={lang}>
                {x && <span className="entry-source">导读 · </span>}
                {!x && !local && <span className="entry-source">{item.sourceName}转载 · </span>}
                <Match text={summary} query={query} />
              </span>}
              {!local && !x && !summary && <span className="entry-summary" lang={zh ? 'zh-CN' : 'en'}>
                {zh ? '在' + item.sourceName + '阅读转载' : 'Read on ' + item.sourceName}
              </span>}
            </span>
            <span className="article-topic">
              {local ? item.minutes + (zh ? ' 分钟阅读' : item.language === 'en' ? ' min read' : ' min · 中文') : x ? item.topic[language] : (zh ? '外部链接' : 'External')}
            </span>
            {local ? <ArrowRight className="forward-arrow" size={21} aria-hidden="true" />
              : <ArrowUpRight className="out-arrow" size={21} aria-hidden="true" />}
          </>
        );
        const url = local ? item.path : x ? item.href : item.syndication;
        return (
          <li key={url}>
            {local ? <Link to={url} state={returnFilter}>{content}</Link>
              : <a href={url} target="_blank" rel="noopener noreferrer">{content}</a>}
            {(related || jump) && (
              <div className="entry-links">
                {jump && <Link className="entry-jump" to={item.path + '#' + jump.id} state={returnFilter}>
                  <ArrowDownRight size={15} aria-hidden="true" />
                  <span lang={lang}><Match text={jump.title} query={query} /></span>
                </Link>}
                {related}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function Writing() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const posts = postsByLanguage[language];
  return (
    <section className="wrap block-section" id="writing" aria-labelledby="writing-heading">
      <div className="section-heading">
        <SectionTitle id="writing-heading" zh="博客" en="Blog" />
        <Link className="text-link" to="/blog/">
          {zh ? '全部文章' : 'All articles'}<ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <ArticleList items={posts.length ? posts.slice(0, 4) : articles.slice(0, 4)} />
      {guide && <Link className="text-link calc-entry" to={calculatorPath}>
        {calculatorName[language]}<ArrowRight size={16} aria-hidden="true" />
      </Link>}
      <Publications />
    </section>
  );
}
