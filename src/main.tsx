import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './blog.css';
import './work.css';

// Resolve the relative base once, before a history navigation changes the document URL.
const base = document.querySelector('base');
if (base) base.href = document.baseURI;
const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter basename={new URL(document.baseURI).pathname}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// A static host can serve the same fallback document for any unknown path.
// Its links and language are based on /404.html, not on the requested URL.
if (root.hasChildNodes() && document.head.querySelector('link[rel="canonical"]')) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
