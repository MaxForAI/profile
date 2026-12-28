import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from './SiteLink';
import ProjectLayout from './ProjectLayout';
import { useLanguage } from '../context/LanguageContext';
import { useLocation } from 'react-router-dom';
import { basePath } from '../utils/languagePath';
import type { ProjectContent } from '../data/projectContent';

export default function ProjectPage({ content }: { content: ProjectContent }) {
  const { language } = useLanguage();
  const { sections, reading } = content;
  const path = basePath(useLocation().pathname);
  return (
    <ProjectLayout {...content}>
      {sections.map(({ id, title, text, steps, source }) => (
        <section key={id} aria-labelledby={id}>
          <h2 id={id}><Link to={path + '#' + id}>{title[language]}</Link></h2>
          <p>{text[language]}</p>
          {steps && <ol className="case-steps">
            {steps.map(step => <li key={step.title.en}>
              <h3>{step.title[language]}</h3>
              <p>{step.text[language]}</p>
            </li>)}
          </ol>}
          {source && <a className="text-link" href={source.href[language]} target="_blank" rel="noopener noreferrer">
            {source.label[language]}<ArrowUpRight size={15} aria-hidden="true" />
          </a>}
        </section>
      ))}
      <Link className="next-article" to={reading.path}>
        <span>{language === 'zh' ? '延伸阅读' : 'Further reading'}</span>
        <span>{reading.label[language]}<ArrowRight size={21} className="forward-arrow" aria-hidden="true" /></span>
      </Link>
    </ProjectLayout>
  );
}
