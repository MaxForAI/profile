import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from './SiteLink';
import { useLanguage } from '../context/LanguageContext';
import type { ProjectContent } from '../data/projectContent';
import { projectPages } from '../data/pageMetadata';
import { assetPath } from '../utils/assetPath';

interface ProjectLayoutProps extends Pick<ProjectContent, 'title' | 'description' | 'projectNumber' | 'imageAlt'> {
  children: ReactNode;
}

const dimensions = [804, 717, 2162, 1600];

export default function ProjectLayout({ children, title, description, projectNumber, imageAlt }: ProjectLayoutProps) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const archive = Object.entries(projectPages);
  const [nextPath, next] = archive[projectNumber % archive.length];

  return (
    <main id="content" className="wrap case">
      <Link className="text-link case-back" to="/#archive"><ArrowLeft size={18} aria-hidden="true" />{zh ? '更多作品' : 'More work'}</Link>
      <h1>{title[language]}</h1>
      <p className="case-description">{description[language]}</p>
      <a className="case-cover" href={assetPath('images/projects/project' + projectNumber + '.jpg')} rel="noopener noreferrer" target="_blank">
        <img src={assetPath('images/projects/project' + projectNumber + '.webp')} width="1200" height={dimensions[projectNumber - 1]}
          alt={(zh ? '查看原图 · ' : 'View full image · ') + imageAlt[language]} />
      </a>
      <div className="case-content">{children}</div>
      <nav className="case-links" aria-label={zh ? '浏览其他项目' : 'Browse other projects'}>
        <Link className="text-link" to="/#archive"><ArrowLeft size={18} aria-hidden="true" />{zh ? '全部项目' : 'All projects'}</Link>
        <Link className="text-link" to={nextPath}>{next.title[language].split(' - ')[0]}<ArrowRight size={18} aria-hidden="true" /></Link>
      </nav>
    </main>
  );
}
