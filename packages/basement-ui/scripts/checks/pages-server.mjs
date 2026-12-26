// Static server that mimics GitHub Pages for this repository:
// files live under /gwenzhir-basement/, missing paths return the repo-root
// 404.html with status 404, and there is no single-page fallback.
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, relative, sep } from 'node:path';
import { pagesPrefix, repoRoot } from './paths.mjs';

const TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function send(res, status, file) {
  res.writeHead(status, {
    'content-type': TYPES[extname(file)] || 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(file).pipe(res);
}

async function existingFile(urlPath) {
  if (urlPath !== pagesPrefix && !urlPath.startsWith(`${pagesPrefix}/`)) return null;
  let rel = decodeURIComponent(urlPath.slice(pagesPrefix.length) || '/');
  if (rel.endsWith('/')) rel += 'index.html';
  const abs = normalize(join(repoRoot, rel));
  const fromRoot = relative(repoRoot, abs);
  if (fromRoot.startsWith('..') || fromRoot.startsWith(`..${sep}`)) return null;
  try {
    const info = await stat(abs);
    if (info.isDirectory()) {
      const index = join(abs, 'index.html');
      await stat(index);
      return index;
    }
    return info.isFile() ? abs : null;
  } catch {
    return null;
  }
}

export function startPagesServer() {
  const notFound = join(repoRoot, '404.html');
  const server = createServer(async (req, res) => {
    const urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname;
    const file = await existingFile(urlPath);
    if (file) send(res, 200, file);
    else send(res, 404, notFound);
  });

  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        origin: `http://127.0.0.1:${port}`,
        close: () => new Promise((done, fail) => server.close(err => (err ? fail(err) : done()))),
      });
    });
    server.on('error', reject);
  });
}
