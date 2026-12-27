import { ArrowUpRight } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import { useLanguage } from '../context/LanguageContext';
import { featuredWork } from '../data/work';
import Link from './SiteLink';
import { assetPath } from '../utils/assetPath';

export default function Projects() {
  const { language } = useLanguage();
  const zh = language === 'zh';

  return (
    <section id="projects" aria-label={zh ? '作品' : 'Work'}>
      <ul className="work-list">
        {featuredWork.map(project => (
          <li className={'work-item ' + project.slug} key={project.slug}>
            <div className="work-frame" aria-hidden="true">
              <img src={assetPath('images/frames/' + project.slug + '.webp')} alt="" width="1080" height="608" />
            </div>
            <div className="wrap">
              <div className="work-copy">
                <h2><Link to={project.path}>{project.title}</Link></h2>
                <p>{project.description[language].split('\n').map(phrase => <span key={phrase}>{phrase}</span>)}</p>
                <div className="work-links">
                  <a className="work-action" href={project.href[language]} target="_blank" rel="noopener noreferrer">
                    <span className="sr-only">{project.title} </span>
                    {project.action[language]}<ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                  <a className="source" href={project.repo} target="_blank" rel="noopener noreferrer"
                    aria-label={project.title + ' · GitHub'}>
                    <SiGithub size={16} aria-hidden="true" />GitHub
                  </a>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
