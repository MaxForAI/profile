import { ArrowUp, ArrowUpRight } from 'lucide-react';
import Link from './SiteLink';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import CopyButton from './CopyButton';
import Socials from './Socials';

export default function Contact() {
  const zh = useLanguage().language === 'zh';
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="contact-inner">
          <div>
            <h2>{zh ? '联系我' : 'Get in touch'}</h2>
            <div className="email-row">
              <a href={'mailto:' + profile.email}>{profile.email}<ArrowUpRight aria-hidden="true" size={22} /></a>
              <CopyButton value={profile.email} label={zh ? '复制邮箱' : 'Copy email address'} />
            </div>
          </div>
          <Socials extended />
        </div>
        <div className="footnote">
          <span>© {new Date().getFullYear()} Max Liu</span>
          <Link to="/#home" className="text-link">{zh ? '回到顶部' : 'Back to top'}<ArrowUp size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </footer>
  );
}
