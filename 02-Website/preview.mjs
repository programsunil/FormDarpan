// Shows dist/ in the browser of this computer only, with the same security headers the live site will send.
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersFor, SPECULATION_TYPE } from './src/lib/headers.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

export function previewServer({ dir = join(ROOT, 'dist'), port = 4701 } = {}) {
  const site = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
  const headers = (url) => {
    const h = headersFor(site, url);
    delete h['Strict-Transport-Security'];
    h['Content-Security-Policy'] = h['Content-Security-Policy'].replace('; upgrade-insecure-requests', '');
    return h;
  };
  const base = resolve(dir);
  return createServer((req, res) => {
    try {
      return serve(req, res);
    } catch {
      if (!res.headersSent) res.writeHead(400);
      res.end();
    }
  }).listen(port, '127.0.0.1');
  function serve(req, res) {
    const send = (code, body, type) => {
      res.writeHead(code, { ...headers(req.url), 'Content-Type': type, 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host)) return send(421, 'wrong host', 'text/plain');
    if (!['GET', 'HEAD'].includes(req.method)) return send(405, 'method not allowed', 'text/plain');
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      return send(400, 'bad address', 'text/plain');
    }
    let f = resolve(base, '.' + p);
    if (p.includes('\0') || (f !== base && !f.startsWith(base + sep))) return send(403, 'forbidden', 'text/plain');
    if (existsSync(f) && statSync(f).isDirectory()) {
      if (!p.endsWith('/')) {
        res.writeHead(301, { Location: ('/' + relative(base, f).split(sep).map(encodeURIComponent).join('/') + '/').replace(/^\/+/, '/') });
        return res.end();
      }
      f = join(f, 'index.html');
    }
    if (!existsSync(f))
      return send(404, existsSync(join(base, '404.html')) ? readFileSync(join(base, '404.html')) : 'not found', MIME['.html']);
    send(200, readFileSync(f), p === '/speculation.json' ? SPECULATION_TYPE : MIME[extname(f)] || 'application/octet-stream');
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  previewServer()
    .on('listening', () => console.log('See the site here: http://127.0.0.1:4701  (Ctrl+C to close)'))
    .on('error', () => console.log('The site is already running (the admin panel is open): http://127.0.0.1:4701'));
}
