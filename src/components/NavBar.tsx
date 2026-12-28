import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Globe2, Menu, X } from 'lucide-react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import Link from './SiteLink';
import { basePath } from '../utils/languagePath';
import { useLanguage } from '../context/LanguageContext';
import { sections } from '../data/profile';
import { bilingualPaths } from '../data/pageMetadata';
import { Brand } from './Marks';

function useActiveSection(home: boolean, hash: string) {
  const [active, setActive] = useState<string>('home');
  const [raised, setRaised] = useState(false);
  useEffect(() => {
    if (!home) return;
    const elements = sections.map(({ id }) => document.getElementById(id));
    const update = () => {
      setRaised(window.scrollY > 14);
      const offset = Math.min(185, window.innerHeight * 0.3);
      const current = elements.filter(el => el && el.getBoundingClientRect().top <= offset).pop();
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // Short sections near the footer can share the same final scroll position.
      const target = elements.find(el => el && '#' + el.id === hash);
      const atBottom = target && target.getBoundingClientRect().top >= 0 ? target.id : 'about';
      setActive(end ? atBottom : (current?.id ?? 'home'));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [home, hash]);
  return { active: home ? active : 'projects', raised: !home || raised };
}

export default function NavBar() {
  const { language, alternatePath, toggleLanguage } = useLanguage();
  const zh = language === 'zh';
  const [menu, setMenu] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { pathname: route, hash, state } = useLocation();
  const pathname = basePath(route);
  const { active, raised } = useActiveSection(pathname === '/', hash);
  const current = pathname.startsWith('/blog/') || pathname.startsWith('/tools/') ? 'writing' : active;
  const close = () => setMenu(false);
  const languageLabel = zh ? 'Switch to English' : '切换至中文';
  const languageBadge = (
    <>
      <Globe2 size={17} aria-hidden="true" />
      <span lang={zh ? 'en' : 'zh-CN'}>{zh ? 'EN' : '中文'}</span>
    </>
  );

  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      toggle.current?.focus();
    };
    const desktop = window.matchMedia('(min-width: 801px)');
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    desktop.addEventListener('change', close);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
      desktop.removeEventListener('change', close);
    };
  }, [menu]);

  return (
    <header className={'site-header' + (raised || menu ? ' raised' : '')} ref={header}>
      <div className="wrap header-inner">
        <Link className="home-link" to="/#home" onClick={close} aria-label={zh ? 'MaxForAI 首页' : 'MaxForAI home'}>
          <Brand />
        </Link>
        <div className="header-actions">
          {alternatePath && bilingualPaths.includes(pathname) ? (
            <RouterLink className="language" to={alternatePath} state={state} hrefLang={zh ? 'en' : 'zh-CN'}
              onClick={toggleLanguage} aria-label={languageLabel}>{languageBadge}</RouterLink>
          ) : !alternatePath ? (
            <button type="button" className="language" onClick={toggleLanguage} aria-label={languageLabel}>{languageBadge}</button>
          ) : null}
          <Link to="/#contact" className="pill pill-outline" onClick={close}>
            {zh ? '联系我' : 'Contact'}<ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <button className="icon-button menu-toggle" ref={toggle} aria-expanded={menu} aria-controls="navigation"
            aria-label={menu ? (zh ? '关闭菜单' : 'Close menu') : (zh ? '打开菜单' : 'Open menu')} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="navigation" aria-label={zh ? '主导航' : 'Main navigation'} className={'main-nav' + (menu ? ' is-open' : '')}>
          {sections.map(({ id, ...label }) => (
            <Link key={id} onClick={close} to={id === 'writing' ? '/blog/' : '/#' + id}
              aria-current={id === current ? 'location' : undefined}>
              {label[language]}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
