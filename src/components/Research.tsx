import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { research } from '../data/profile';
import { SectionTitle } from './Marks';
import { entriesByLanguage } from '../data/writing';
import Link from './SiteLink';

function Interaction() {
  return (
    <svg viewBox="0 0 120 88" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      {Array.from({ length: 6 }, (_, n) => (
        <rect key={n} x={10 + n * 4} y={10 + n * 3} width="67" height="43"
          rx="4" opacity={.13 + n * .15} />
      ))}
      <path d="M30 35h67M36 30h2m3 0h2m3 0h2" />
      <circle cx="67" cy="48" r="9" opacity=".55" />
      <circle cx="67" cy="48" r="15" strokeDasharray="2 4" opacity=".65" />
      <path d="m67 48 11 30 5-12 13-4Z" fill="var(--surface)" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function FeedbackLoop() {
  return (
    <svg viewBox="0 0 120 88" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
      {Array.from({ length: 16 }, (_, n) => (
        <ellipse key={n} cx="60" cy="44" rx={46 - n * .65} ry={14 + n * .7}
          transform={'rotate(' + (n * 4 - 30) + ' 60 44)'} opacity={.35 + n / 26} />
      ))}
    </svg>
  );
}

function Diffusion() {
  return (
    <svg viewBox="0 0 120 88" fill="currentColor" aria-hidden="true">
      {Array.from({ length: 117 }, (_, n) => {
        const col = n % 13;
        const spread = Math.max(0, 9 - col);
        const x = 12 + col * 8 + spread * Math.sin(n * 18);
        const y = 12 + Math.floor(n / 13) * 8 + spread * Math.cos(n * 23);
        return <circle key={n} cx={+x.toFixed(2)} cy={+y.toFixed(2)} r={.75 + col * .103} opacity={.28 + col * .056} />;
      })}
    </svg>
  );
}

function ResearchReading({ slug }: { slug: string }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const reading = entriesByLanguage[language].filter(item => item.related === slug);
  if (!reading.length) return null;
  const [first] = reading;
  const single = reading.length === 1 && 'path' in first;
  return (
    <Link to={single ? first.path : '/blog/?project=' + slug} title={single ? first.title : undefined}>
      {single ? (zh ? '相关文章' : first.language === 'en' ? 'Case study' : 'Essay (中文)') : (zh ? '相关文章' : 'Reading') + ' (' + reading.length + ')'}
      <ArrowRight className="forward-arrow" size={14} aria-hidden="true" />
    </Link>
  );
}

export default function Research() {
  const { language } = useLanguage();
  return (
    <section className="wrap block-section" id="research" aria-labelledby="research-heading">
      <div className="section-heading">
        <SectionTitle id="research-heading" zh="学术" en="Research" />
      </div>
      <div className="research-grid">
        {research.map(item => (
          <article id={item.slug} className="research-item" key={item.title}>
            <div className="research-sketch">
              {{ interaction: <Interaction />, loop: <FeedbackLoop />, diffusion: <Diffusion /> }[item.diagram]}
            </div>
            <div className="research-copy">
              <h3>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.title}<ArrowUpRight className="out-arrow" size={21} aria-hidden="true" />
                </a>
              </h3>
              <p>{item.description[language]}</p>
              <div className="reading-links">
                {item.reading.map(link => (
                  <a key={link.en} href={'href' in link ? link.href : item.href + '#' + link.section[language]}
                    target="_blank" rel="noopener noreferrer">
                    {link[language]}<ArrowUpRight className="out-arrow" size={14} aria-hidden="true" />
                  </a>
                ))}
                <ResearchReading slug={item.slug} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
