import { createReadStream, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Match the static host: directory pages have a trailing slash and missing
// articles must not silently return the homepage with HTTP 200.
export function staticPreview() {
  return {
    name: 'static-preview',
    configurePreviewServer({ config, middlewares }) {
      const dir = resolve(config.root, config.build.outDir);
      const fallback = join(dir, '404.html');
      if (!existsSync(fallback)) throw new Error('Build the static pages before previewing ' + dir);
      // Vite resolves existing directories to /index.html before this hook.
      return () => middlewares.use((req, res, next) => {
        if (!['GET', 'HEAD'].includes(req.method)) return next();
        const [path] = req.url.split('?');
        if (/^\/(?:[\w-]+\/)*[\w-]+\.html$/.test(path) && existsSync(join(dir, path))) return next();
        if (/^\/[\w-]+(?:\/[\w-]+)*$/.test(path) && existsSync(join(dir, path, 'index.html'))) {
          res.writeHead(301, { Location: path + '/' + req.url.slice(path.length) });
          return res.end();
        }
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        createReadStream(fallback).on('error', next).pipe(res);
      });
    },
  };
}
