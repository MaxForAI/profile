import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { pageMetadata } from '../data/pageMetadata';
import { headTags } from '../data/headTags';

export default function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pageMetadata(pathname);
    // On direct entry the static HTML already contains the complete head.
    if (page.url && document.head.querySelector<HTMLLinkElement>('link[data-page][rel="canonical"]')?.href === page.url) return;
    document.title = page.title;
    const fragment = document.createDocumentFragment();
    for (const { tag, attrs, text } of headTags(page)) {
      const element = document.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) element.setAttribute(name, value);
      if (text) element.textContent = text;
      element.setAttribute('data-page', '');
      fragment.append(element);
    }
    document.head.querySelectorAll('[data-page]').forEach(tag => tag.remove());
    document.head.append(fragment);
  }, [pathname]);
  return null;
}
