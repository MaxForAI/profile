import { ArrowDown } from 'lucide-react';
import Link from './SiteLink';
import { useLanguage } from '../context/LanguageContext';
import { assetPath } from '../utils/assetPath';
import Socials from './Socials';

export default function Hero() {
  const zh = useLanguage().language === 'zh';
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-art" aria-hidden="true">
        <img src={assetPath('images/noir/event-horizon.webp')} alt="" width="1774" height="887" />
      </div>
      <div className="wrap hero-copy">
        <p className="eyebrow" lang="en">AI Builder &amp; Writer</p>
        <h1 id="hero-title">Max Liu</h1>
        <p className="hero-description">
          {zh
            ? <>我做 AI 产品和开源工具，也写文章。<br />最近在研究 Mac 本地推理和 AI 编程。</>
            : <>I build and write about open-source AI tools. <br />My focus is local AI on Mac and coding agents.</>}
        </p>
        <div className="hero-actions">
          <Link className="pill pill-primary" to="/#projects">
            {zh ? '查看作品' : 'My work'}<ArrowDown size={17} strokeWidth={1.7} aria-hidden="true" />
          </Link>
          <Socials />
        </div>
      </div>
    </section>
  );
}
