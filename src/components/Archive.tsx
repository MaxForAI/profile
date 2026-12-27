import { ArrowUpRight, ChevronDown } from 'lucide-react';
import Link from './SiteLink';
import { useLanguage } from '../context/LanguageContext';
import { projectPages } from '../data/pageMetadata';
import { assetPath } from '../utils/assetPath';

export default function Archive() {
  const { language } = useLanguage();
  return (
    <details id="archive" className="wrap block-section">
      <summary>
        {language === 'zh' ? '更多作品' : 'More work'}
        <span>({Object.keys(projectPages).length})</span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <ul className="archive-grid">
        {Object.entries(projectPages).map(([url, project]) => (
          <li key={url}>
            <Link to={url} className="archive-card">
              <div className={project.archiveCover ? 'archive-cover' : 'archive-cover original'}>
                <img src={assetPath(project.archiveCover
                  ? 'images/archive/' + project.archiveCover
                  : 'images/projects/project' + project.projectNumber + '.webp')} loading="lazy" alt="" />
              </div>
              <h3>{project.title[language].split(' - ')[0]}<ArrowUpRight className="out-arrow" size={19} aria-hidden="true" /></h3>
              <p>{project.caption[language]}</p>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
