// Serve dist/ the way GitHub Pages does: real files with 200, folders via index.html,
// and every missing path (shallow or nested) gets 404.html with a true 404 status.
// node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const root = join(import.meta.dirname, '..', 'dist');
const port = Number(process.argv[2] || 5190);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};

async function file(p) {
  try {
    const s = await stat(p);
    if (s.isDirectory()) return file(join(p, 'index.html'));
    return p;
  } catch { return null; }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { rel = url.pathname; }
  const target = normalize(join(root, rel));
  const found = target.startsWith(root) ? await file(target) : null;
  const path = found || join(root, '404.html');
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
  res.end(req.method === 'HEAD' ? undefined : await readFile(path));
}).listen(port, '127.0.0.1', () => console.log(`GitHub Pages-style server on http://127.0.0.1:${port}`));
