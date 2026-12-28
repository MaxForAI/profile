import { useEffect } from 'react';
import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import Link from './components/SiteLink';
import Home from './pages/Home';
import Blog from './pages/Blog';
import Article from './pages/Article';
import Work from './pages/Work';
import CostCalculator from 'virtual:calculator-page';
import { calculatorPath, guide } from './data/calculator';
import { featuredWork } from './data/work';
import posts from 'virtual:posts';
import PageMetadata from './components/PageMetadata';
import NavBar from './components/NavBar';
import ProjectOne from './pages/ProjectOne';
import ProjectTwo from './pages/ProjectTwo';
import ProjectThree from './pages/ProjectThree';
import ProjectFour from './pages/ProjectFour';
import { LanguageProvider, useLanguage } from './context/LanguageContext';

function Site() {
  const { pathname, hash, key } = useLocation();
  const navigation = useNavigationType();
  const zh = useLanguage().language === 'zh';

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target instanceof HTMLDetailsElement) target.open = true;
      const smooth = navigation !== 'POP' && (hash === '#projects' || hash === '#home')
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const align = () => target?.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
      // A browser can restore the old scroll offset after hydration on a resized page.
      if (navigation === 'POP') {
        let frame: number;
        const afterRestore = () => { frame = requestAnimationFrame(align); };
        if (document.readyState === 'complete') afterRestore();
        else window.addEventListener('pageshow', afterRestore, { once: true });
        return () => {
          cancelAnimationFrame(frame);
          window.removeEventListener('pageshow', afterRestore);
        };
      }
      align();
    } else if (navigation !== 'POP') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [hash, pathname, navigation, key]);

  return (
    <>
      <PageMetadata />
      <a className="skip" href={pathname + '#content'}>{zh ? '跳到正文' : 'Skip to content'}</a>
      <NavBar />
      <Routes>
        {['', '/en'].map(prefix => (
          <Route key={prefix} path={prefix + '/'}>
            <Route index element={<Home />} />
            {guide && <Route path={calculatorPath.slice(1)} element={<CostCalculator />} />}
            <Route path="blog" element={<Blog />}>
              {posts.filter(post => post.path.startsWith(prefix + '/blog/')).map(post => (
                <Route key={post.path} path={post.path.slice((prefix + '/blog/').length)} element={<Article post={post} />} />
              ))}
            </Route>
            {featuredWork.map(work => (
              <Route key={work.slug} path={'work/' + work.slug} element={<Work project={work} />} />
            ))}
            <Route path="project-one" element={<ProjectOne />} />
            <Route path="project-two" element={<ProjectTwo />} />
            <Route path="project-three" element={<ProjectThree />} />
            <Route path="project-four" element={<ProjectFour />} />
          </Route>
        ))}
        <Route path="*" element={
          <main id="content" className="wrap case">
            <h1>404</h1>
            <Link to="/" className="text-link">{zh ? '返回首页' : 'Back home'}</Link>
          </main>
        } />
      </Routes>
    </>
  );
}

export default function App() {
  return <LanguageProvider><Site /></LanguageProvider>;
}
