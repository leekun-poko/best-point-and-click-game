// serve.ts — a tiny local server for trying the game in a browser.
//   node serve.ts   then open http://localhost:8080
// It serves game/ as static files with the right types for ES modules and
// changes nothing; the game itself needs no server and no network.

import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const path = (req.url ?? '/').split('?')[0];
  const query = (req.url ?? '').includes('?') ? `?${(req.url ?? '').split('?')[1]}` : '';
  void query;
  let file = join(root, path === '/' ? 'index.html' : path);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found');
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(8080, () => console.log('serving game/ at http://localhost:8080'));
