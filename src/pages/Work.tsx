import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import Link from '../components/SiteLink';
import CopyButton from '../components/CopyButton';
import { useLanguage } from '../context/LanguageContext';
import { featuredWork, type FeaturedWork } from '../data/work';
import { calculatorName, calculatorPath, guide as costGuide } from '../data/calculator';
import { assetPath } from '../utils/assetPath';
import { entriesByLanguage } from '../data/writing';

export default function Work({ project }: { project: FeaturedWork }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const { detail, repo, slug, path, title } = project;
  const next = featuredWork[(featuredWork.indexOf(project) + 1) % featuredWork.length];
  const reading = entriesByLanguage[language].filter(item => item.related === slug);
  const guide = reading.find(item => 'path' in item && item.jump && !item.draft
    && (!detail.guidePath || item.path.endsWith(detail.guidePath)));
  return (
    <main id="content" className={'work-detail ' + slug}>
      <div className="work-lead">
        <div className="work-frame" aria-hidden="true">
          <img src={assetPath('images/frames/' + slug + '.webp')} width="1080" height="608" alt="" />
        </div>
        <div className="wrap">
          <Link className="text-link" to="/#projects"><ArrowLeft size={17} aria-hidden="true" />{zh ? '全部作品' : 'All work'}</Link>
          <p className="work-category">{detail.category[language]}</p>
          <h1>{title}</h1>
          <p className="purpose">{detail.purpose[language]}</p>
          <div className="work-links">
            <a className="text-link" href={project.href[language]} rel="noopener noreferrer" target="_blank">
              {project.action[language]}<ArrowUpRight size={17} aria-hidden="true" />
            </a>
            <a className="source" href={repo} target="_blank" rel="noopener noreferrer">
              <SiGithub size={16} aria-hidden="true" />GitHub
            </a>
          </div>
        </div>
      </div>
      <div className="wrap">
        <dl className="measurement" aria-label={zh ? '项目实测' : 'Project example'}>
          {detail.result.map(row => <div key={row.label.en}><dt>{row.label[language]}</dt><dd>{row.value}</dd></div>)}
        </dl>
        <div className="work-story">
          {detail.sections.map(section => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id}><Link to={path + '#' + section.id}>{section.title[language]}</Link></h2>
              <p>{section.text[language]}</p>
              {costGuide && slug === 'tokenless' && section.id === 'measurement' && (
                <Link className="text-link setup-link" to={calculatorPath}>
                  {calculatorName[language]}<ArrowRight size={16} aria-hidden="true" />
                </Link>
              )}
              {section.id === detail.guideSection && guide && 'path' in guide && guide.jump && (
                <Link className="text-link setup-link" to={guide.path + '#' + guide.jump.id}>
                  {guide.jump.title}<ArrowRight size={15} aria-hidden="true" />
                </Link>
              )}
              {section.command && (
                <>
                  <a className="text-link setup-link" href={repo + detail.setup.href[language]} target="_blank" rel="noopener noreferrer">
                    {detail.setup.label[language]}<ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <div className="code-sample">
                    <div className="code-tools">
                      <span>sh</span>
                      <CopyButton label={zh ? '复制命令' : 'Copy commands'} value={section.command} />
                    </div>
                    <pre><code>{section.command}</code></pre>
                  </div>
                </>
              )}
            </section>
          ))}
          <section className="work-evidence" aria-labelledby="sources">
            <h2 id="sources">{zh ? '资料与验证' : 'Sources and verification'}</h2>
            <div>{detail.evidence.map(source => (
              <a key={source.href} className="text-link" href={repo + '/blob/main/' + source.href} target="_blank" rel="noopener noreferrer">
                {source.label[language]}<ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ))}</div>
          </section>
          {reading.slice(0, 3).map(post => 'path' in post ? (
            <Link className="next-article" to={post.path} key={post.path}>
              <span>{zh ? '延伸阅读' : post.language === 'en' ? 'Further reading' : 'Further reading · 中文'}</span>
              <span lang={post.language === 'en' ? 'en' : 'zh-CN'}>{post.title}<ArrowRight size={21} className="forward-arrow" aria-hidden="true" /></span>
            </Link>
          ) : (
            <a className="next-article" key={'href' in post ? post.href : post.syndication}
              href={'href' in post ? post.href : post.syndication} target="_blank" rel="noopener noreferrer">
              <span>{zh ? '延伸阅读' : 'Further reading'} · {'href' in post ? 'X' : post.sourceName}</span>
              <span lang="zh-CN">{'href' in post ? post.zh : post.title}<ArrowUpRight size={21} className="out-arrow" aria-hidden="true" /></span>
            </a>
          ))}
          {reading.length > 3 && (
            <Link className="text-link" to={'/blog/?project=' + slug}>
              {zh ? '全部相关文章' : 'All related articles'} ({reading.length})<ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
          <nav className="footnote" aria-label={zh ? '浏览其他作品' : 'Explore other work'}>
            <Link className="text-link" to="/#projects"><ArrowLeft size={17} aria-hidden="true" />{zh ? '全部作品' : 'All work'}</Link>
            <Link className="text-link" to={next.path}>{next.title}<ArrowRight size={17} aria-hidden="true" /></Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
