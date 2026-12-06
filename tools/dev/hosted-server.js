#!/usr/bin/env node
/* Test only: runs the online admin the way the host does. Serves dist/ (node tools/dist.js) and answers /api/ with
   the functions in functions/api/, given settings as environment variables (see edge/session.js). Use it with
   tools/dev/mock-github.js (GITHUB_API and GITHUB_WEB pointing at it) to test sign-in and publishing.
   Usage: node tools/dev/hosted-server.js [port] */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '../..'), DIST = path.join(ROOT, 'dist');
const port = +(process.argv[2] || 8793);
const TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.txt': 'text/plain'};
const routes = [
  ['/api/mode', 'functions/api/mode.js'], ['/api/auth/login', 'functions/api/auth/login.js'],
  ['/api/auth/callback', 'functions/api/auth/callback.js'], ['/api/auth/logout', 'functions/api/auth/logout.js'],
  ['/api/inquiry', 'functions/api/inquiry.js'], ['/api/weather', 'functions/api/weather.js']
];
const load = rel => import(path.join(ROOT, rel));
// A stand-in for the host's INQUIRIES storage (Cloudflare KV): values with metadata, expiry, and listing by prefix.
// Set NO_INQUIRIES=1 to test the admin before the storage is added.
function memoryKV() {
  const m = new Map(), live = k => { const e = m.get(k); if (e && e.exp && e.exp < Date.now()) { m.delete(k); return null; } return e; };
  return {
    async get(k) { return live(k)?.value ?? null; },
    async put(k, value, o = {}) { m.set(k, {value: String(value), metadata: o.metadata, exp: o.expirationTtl ? Date.now() + o.expirationTtl * 1000 : 0}); },
    async delete(k) { m.delete(k); },
    async list({prefix = '', cursor, limit = 1000} = {}) {
      const keys = [...m.keys()].filter(k => k.startsWith(prefix) && live(k)).sort(), from = +(cursor || 0), page = keys.slice(from, from + limit);
      return {keys: page.map(name => ({name, metadata: m.get(name).metadata})), list_complete: from + limit >= keys.length, cursor: String(from + limit)};
    }
  };
}
const env = {...process.env, ...(process.env.NO_INQUIRIES ? {} : {INQUIRIES: memoryKV()})};
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const request = new Request(url, {method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)});
      let mod, params = {};
      const hit = routes.find(([p]) => p === url.pathname);
      if (hit) mod = await load(hit[1]);
      else if (url.pathname.startsWith('/api/gh/')) { mod = await load('functions/api/gh/[[path]].js'); params.path = url.pathname.slice(8).split('/'); }
      else if (/^\/api\/inquiries(\/|$)/.test(url.pathname)) { mod = await load('functions/api/inquiries/[[path]].js'); params.path = url.pathname.slice(15).split('/').filter(Boolean); }
      const fn = mod && (mod[`onRequest${req.method[0]}${req.method.slice(1).toLowerCase()}`] || mod.onRequest);
      if (!fn) { res.writeHead(404); return res.end(); }
      const waits = [], r = await fn({request, env, params, waitUntil: p => waits.push(p)});
      Promise.allSettled(waits);
      const headers = {}; r.headers.forEach((v, k) => { if (k !== 'set-cookie') headers[k] = v; });
      const cookies = r.headers.getSetCookie(); if (cookies.length) headers['set-cookie'] = cookies;
      res.writeHead(r.status, headers); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    let rel = decodeURIComponent(url.pathname); if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream'}); fs.createReadStream(file).pipe(res);
  } catch (e) { res.writeHead(500, {'Content-Type': 'text/plain'}); res.end(e.stack); }
}).listen(port, '127.0.0.1', () => console.log(`online admin (test) on http://localhost:${port}/admin/`));
