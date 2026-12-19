import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { createHash, timingSafeEqual } from 'node:crypto';
import { handleOpenBotApi } from './vite-plugin-openbot.ts';
import { closeOpenBotDb } from './src/data/openbotSource.node.ts';

try {
  process.loadEnvFile?.();
} catch {
  // .env is optional (container runtimes inject env vars directly)
}

function parsePort(raw: string | undefined, fallback = 3000): number {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 65535 ? n : fallback;
}

const PORT = parsePort(process.env.PORT, 3000);
const HOST = process.env.HOST?.trim() || '0.0.0.0';

const here = import.meta.dirname ?? process.cwd();
const DIST_DIR = existsSync(resolve(here, 'dist'))
  ? resolve(here, 'dist')
  : resolve(here, '..', 'dist');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function sendText(res: ServerResponse, status: number, body: string, contentType = 'text/plain; charset=utf-8'): void {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function serveFile(res: ServerResponse, filePath: string, method: string, cacheControl: string): void {
  const stat = statSync(filePath);
  const ext = extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
  });
  if (method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(filePath).pipe(res);
}

function handleStatic(req: IncomingMessage, res: ServerResponse): void {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendText(res, 405, 'Method not allowed');
    return;
  }

  let pathname: string;
  try {
    pathname = decodeURIComponent((req.url ?? '/').split('?')[0]);
  } catch {
    sendText(res, 400, 'Bad request');
    return;
  }

  if (pathname === '/healthz') {
    sendText(res, 200, '{"ok":true}', 'application/json; charset=utf-8');
    return;
  }

  if (pathname.startsWith('/api/')) {
    sendText(res, 404, '{"error":"Not found"}', 'application/json; charset=utf-8');
    return;
  }

  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const candidate = resolve(DIST_DIR, rel);
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + sep)) {
    sendText(res, 403, 'Forbidden');
    return;
  }

  try {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      const cache =
        pathname.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : extname(candidate) === '.html'
            ? 'no-cache'
            : 'public, max-age=3600';
      serveFile(res, candidate, method, cache);
      return;
    }
  } catch {
    /* fall through to SPA index or 404 */
  }

  const indexFile = resolve(DIST_DIR, 'index.html');
  if (!extname(pathname) && existsSync(indexFile)) {
    serveFile(res, indexFile, method, 'no-cache');
    return;
  }

  sendText(res, 404, 'Not found');
}

// Optional HTTP Basic auth for a public deployment (e.g. a VPS): set
// OFFICE_BASIC_AUTH=user:password. `/healthz` stays open for the container
// health check and `/api/sync` stays open because it has its own bearer token.
const BASIC_AUTH = process.env.OFFICE_BASIC_AUTH?.trim() || '';
const BASIC_AUTH_DIGEST = BASIC_AUTH ? createHash('sha256').update(BASIC_AUTH).digest() : null;
const AUTH_EXEMPT = new Set(['/healthz', '/api/sync']);

function passesBasicAuth(req: IncomingMessage): boolean {
  if (!BASIC_AUTH_DIGEST) return true;
  const pathname = (req.url ?? '/').split('?')[0];
  if (AUTH_EXEMPT.has(pathname)) return true;
  const match = /^Basic\s+(.+)$/i.exec(req.headers.authorization?.trim() ?? '');
  if (!match) return false;
  let decoded: string;
  try {
    decoded = Buffer.from(match[1], 'base64').toString('utf8');
  } catch {
    return false;
  }
  return timingSafeEqual(createHash('sha256').update(decoded).digest(), BASIC_AUTH_DIGEST);
}

if (BASIC_AUTH && !BASIC_AUTH.includes(':')) {
  console.warn('OFFICE_BASIC_AUTH must look like user:password; every request will be refused.');
}

const server = createServer((req, res) => {
  if (!passesBasicAuth(req)) {
    res.writeHead(401, {
      'WWW-Authenticate': 'Basic realm="OpenBot Virtual Office", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end('Authentication required');
    return;
  }
  if (handleOpenBotApi(req, res)) return;
  handleStatic(req, res);
});

server.listen(PORT, HOST, () => {
  console.log(`OpenBot Virtual Office listening on http://${HOST}:${PORT}`);
});

const shutdown = () => {
  server.close(() => {
    closeOpenBotDb();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
