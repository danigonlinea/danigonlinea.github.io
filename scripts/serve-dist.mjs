import { createHash } from 'node:crypto';
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const PORT = Number(process.env.PORT ?? 4321);
const HOST = process.env.HOST ?? '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
};

const COMPRESSIBLE = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.xml', '.txt']);

// Mirrors the production split: hashed build assets and fonts are immutable,
// HTML and feeds are revalidated on every request.
const IMMUTABLE_PREFIXES = ['/_astro/', '/fonts/'];

async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  const candidates = [
    path.join(DIST_DIR, safePath),
    path.join(DIST_DIR, safePath, 'index.html'),
    path.join(DIST_DIR, `${safePath}.html`),
  ];

  for (const candidate of candidates) {
    if (!candidate.startsWith(DIST_DIR)) continue;
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      // try next candidate
    }
  }
  return null;
}

function cacheControlFor(urlPath) {
  const pathname = new URL(urlPath, 'http://localhost').pathname;
  return IMMUTABLE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
    ? 'public, max-age=31536000, immutable'
    : 'no-cache';
}

function send(req, res, status, body, urlPath, ext) {
  const compress = /\bgzip\b/.test(req.headers['accept-encoding'] ?? '') && COMPRESSIBLE.has(ext);
  const payload = compress ? gzipSync(body) : body;
  const etag = `"${createHash('sha256').update(body).digest('base64url').slice(0, 16)}"`;
  const cacheControl = cacheControlFor(urlPath);

  if (status === 200 && req.headers['if-none-match'] === etag) {
    res.writeHead(304, { ETag: etag, 'Cache-Control': cacheControl });
    res.end();
    return;
  }

  const headers = {
    'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
    'Cache-Control': cacheControl,
    ETag: etag,
    Vary: 'Accept-Encoding',
    'Content-Length': payload.byteLength,
  };
  if (compress) headers['Content-Encoding'] = 'gzip';
  res.writeHead(status, headers);
  res.end(payload);
}

const server = http.createServer(async (req, res) => {
  const urlPath = req.url ?? '/';
  const filePath = await resolveFile(urlPath);
  if (filePath) {
    const body = await readFile(filePath);
    send(req, res, 200, body, urlPath, path.extname(filePath));
    return;
  }

  try {
    const notFound = await readFile(path.join(DIST_DIR, '404.html'));
    send(req, res, 404, notFound, '/404.html', '.html');
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Static preview serving dist/ at http://${HOST}:${PORT}`);
});
