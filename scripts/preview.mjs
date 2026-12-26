/**
 * 本地 HTTP 预览服务（支持干净 URL、尾斜杠兼容、/go/<id> HTTP 302、严禁暴露 /server/*）
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveGoRedirect } from '../server/go-handler.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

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
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.ico': 'image/x-icon',
};

async function loadGoTargets() {
  try {
    const raw = await fs.readFile(path.join(ROOT, 'server/go-targets.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed.targets === 'object' ? parsed.targets : {};
  } catch {
    return {};
  }
}

function safeJoinDist(reqPath) {
  const normalized = path.posix.normalize(decodeURIComponent(reqPath)).replace(/^\/+/, '');
  if (normalized.includes('..')) return null;
  return path.join(DIST, normalized);
}

export async function createPreviewServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || '127.0.0.1';
      const url = new URL(req.url || '/', `http://${host}`);
      const pathname = url.pathname;

      // 严格拦截 /server/* 防止私有映射外泄
      if (pathname === '/server' || pathname.startsWith('/server/')) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end('Not Found');
        return;
      }

      // 拦截 /go/<id> 无感 302 跳转
      if (pathname.startsWith('/go/')) {
        const goId = pathname.slice('/go/'.length).replace(/\/+$/, '');
        const targets = await loadGoTargets();
        const result = resolveGoRedirect(goId, targets, url.origin);
        res.writeHead(result.status, result.headers);
        res.end(result.body);
        return;
      }

      // 映射静态文件（兼容带/不带尾斜杠目录路由）
      let candidate = safeJoinDist(pathname);
      if (!candidate) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request');
        return;
      }

      let stat;
      try {
        stat = await fs.stat(candidate);
        if (stat.isDirectory()) {
          candidate = path.join(candidate, 'index.html');
          stat = await fs.stat(candidate);
        }
      } catch {
        // 尝试补全 index.html
        if (!path.extname(candidate)) {
          try {
            const indexCandidate = path.join(candidate, 'index.html');
            stat = await fs.stat(indexCandidate);
            candidate = indexCandidate;
          } catch {
            stat = null;
          }
        } else {
          stat = null;
        }
      }

      if (!stat || !stat.isFile()) {
        const notFoundFile = path.join(DIST, '404.html');
        try {
          const html = await fs.readFile(notFoundFile);
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(html);
        } catch {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('404 Not Found');
        }
        return;
      }

      const ext = path.extname(candidate).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const data = await fs.readFile(candidate);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(data);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(`Server Error: ${err.message}`);
    }
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4173);
  const server = await createPreviewServer();
  server.listen(port, '127.0.0.1', () => {
    console.log(`[preview] 机场测一测预览服务已启动：http://127.0.0.1:${port}/`);
  });
}
