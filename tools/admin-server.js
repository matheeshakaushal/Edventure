#!/usr/bin/env node
/* edventure admin, local adapter (v1.18). No npm packages; Node 20 or later, git, and Python 3 with Pillow for photos.
   Serves the site and the admin from this working copy and gives the admin a small API:
     GET    /api/state            content, checks, photo files, unpublished changes and the last publish
     PUT    /api/file?name=...    save one content file as a draft, then rebuild the site
     DELETE /api/file?name=...    remove a destination for good (only once it is paused or a draft)
     POST   /api/upload?kind=...  check a photo and write the files the site serves (tools/images.py)
     GET    /api/history          the published versions (git log of content/)
     POST   /api/publish          run every check, then commit the drafts (never pushes)
     POST   /api/restore          make a draft that puts an earlier version back
     POST   /api/discard          throw away unpublished drafts
     POST   /api/inquiry          the site's booking form (from this computer's preview), when collection is on
     .../api/inquiries/...        the Inquiries screen: the inbox, forwarding settings, test leads (as online)
   Inquiries and forwarding settings are kept in data/ (never committed: people's details stay off git).
   It listens on 127.0.0.1 only. The hosted adapter (sign-in, drafts branch, merge to main) comes in phase 4.
   Usage: node tools/admin-server.js [port]   then open http://localhost:8790/admin/ */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync, execFile} = require('node:child_process');
const {build, readContent} = require('./build.js');
const rules = require('./content-rules.js');
const Leads = require('./leads.js');

const ROOT = path.resolve(process.env.EDV_ROOT || path.join(__dirname, '..'));
const PORT = Number(process.argv[2] || process.env.EDV_ADMIN_PORT || 8790);
const TYPES = {'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.md': 'text/plain; charset=utf-8'};
const FILES = /^(site|faq|tools|stories|destinations\/[a-z]{2,12})$/;

const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const today = () => new Date().toISOString().slice(0, 10);
function git(args, opts = {}) { return execFileSync('git', args, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts}); }
function hasGit() { try { git(['rev-parse', '--is-inside-work-tree']); return true; } catch { return false; } }
const fileOf = name => path.join(ROOT, 'content', name + '.json');

function readAll() {
  const content = readContent(ROOT), hashes = {};
  for (const n of ['site', 'faq', 'tools', 'stories']) hashes[n] = sha(fs.readFileSync(fileOf(n), 'utf8'));
  for (const d of content.destinations) hashes['destinations/' + d.key] = sha(fs.readFileSync(fileOf('destinations/' + d.key), 'utf8'));
  return {content, hashes};
}
// The last published content (HEAD), for "what changed".
function publishedContent() {
  if (!hasGit()) return null;
  const show = f => { try { return JSON.parse(git(['show', `HEAD:content/${f}`])); } catch { return null; } };
  let names = [];
  try { names = git(['ls-tree', '--name-only', 'HEAD', 'content/destinations/']).split('\n').filter(f => f.endsWith('.json')); } catch {}
  return {site: show('site.json') || {}, faq: show('faq.json') || [], tools: show('tools.json') || {}, stories: show('stories.json') || {},
    destinations: names.map(f => show('destinations/' + path.basename(f))).filter(Boolean)};
}
function assetList() {
  const out = [];
  const walk = dir => { for (const e of fs.readdirSync(dir, {withFileTypes: true})) { const p = path.join(dir, e.name); if (e.isDirectory()) walk(p); else out.push(path.relative(ROOT, p).split(path.sep).join('/')); } };
  walk(path.join(ROOT, 'assets'));
  return out;
}
function lastPublish() {
  if (!hasGit()) return null;
  try { const [hash, date, subject] = git(['log', '-1', '--format=%h%x1f%aI%x1f%s', '--', 'content']).trim().split('\x1f'); return hash ? {hash, date, subject} : null; } catch { return null; }
}
function unpublished() {
  if (!hasGit()) return [];
  try { return git(['status', '--porcelain', '--', 'content', 'assets', 'index.html', 'guides.json', 'robots.txt', 'sitemap.xml']).split('\n').filter(Boolean).map(l => l.slice(3)); } catch { return []; }
}
function state() {
  const {content, hashes} = readAll();
  const assets = assetList(), set = new Set(assets);
  const issues = rules.validate(content, {today: today(), fileExists: f => set.has(f)});
  const before = publishedContent();
  return {content, hashes, issues, assets, today: today(), git: hasGit(), lastPublish: lastPublish(), unpublished: unpublished(),
    changes: before ? rules.describeChanges(before, content) : []};
}

/* ---------- HTTP ---------- */
function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, {'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin'});
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('This file is larger than 25 MB.'), {code: 413})); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
const json = async req => { try { return JSON.parse((await readBody(req, 2e6)).toString('utf8') || '{}'); } catch { throw Object.assign(new Error('The request could not be read.'), {code: 400}); } };

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.resolve(ROOT, '.' + rel);
  if (!file.startsWith(ROOT + path.sep) || rel.split('/').some(p => p.startsWith('.'))) return send(res, 404, 'Not found', 'text/plain');
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found', 'text/plain');
    const headers = {'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff'};
    if (rel.startsWith('/admin/')) Object.assign(headers, {'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'SAMEORIGIN',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-src 'self'; frame-ancestors 'self'"});
    res.writeHead(200, headers);
    fs.createReadStream(file).pipe(res);
  });
}

/* ---------- Inquiries on this computer ---------- */
const DATA = path.join(ROOT, 'data'), INQ = path.join(DATA, 'inquiries.json'), LEADS = path.join(DATA, 'leads-settings.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJson = (f, v) => { fs.mkdirSync(DATA, {recursive: true}); fs.writeFileSync(f, JSON.stringify(v, null, 2) + '\n'); };
const allInq = () => readJson(INQ, []);
const saveInq = q => { const list = allInq().filter(x => x.id !== q.id); list.push(q); list.sort((a, b) => a.id.localeCompare(b.id)); writeJson(INQ, list); };
const brief = q => ({id: q.id, name: q.name, phone: q.phone, email: q.email, destinationName: q.destinationName, level: q.level, start: q.start, parent: q.parent, status: q.status, receivedAt: q.receivedAt,
  forwardOk: q.forwards.filter(f => f.ok).length, forwardFailed: q.forwards.filter(f => f.ok === false).length});
async function publicInquiry(req, res) {
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) return send(res, 403, {error: 'Requests come from this site’s own form.'});
  const r = Leads.normalize(await json(req));
  if (r.spam) return send(res, 200, {ok: true});
  if (r.error) return send(res, 400, {error: r.error, field: r.field});
  const q = r.inquiry, now = Date.now();
  q.id = `${String(1e13 - now).padStart(13, '0')}-${crypto.randomBytes(3).toString('hex')}`;
  saveInq(q);
  send(res, 200, {ok: true});
  const results = await Leads.forward(q, readJson(LEADS, {channels: {}}));
  if (results.length) { q.forwards = results; saveInq(q); }
}
async function inquiries(req, res, url) {
  const [a, b] = url.pathname.split('/').slice(3), m = req.method;
  const body = m === 'GET' || m === 'DELETE' ? {} : await json(req);
  if (!a && m === 'GET') return send(res, 200, {ready: true, local: true, items: allInq().map(brief)});
  if (a === 'export' && m === 'GET') return send(res, 200, {csv: Leads.csv(allInq())});
  if (a === 'settings') {
    const s = readJson(LEADS, {channels: {}});
    if (m === 'GET') return send(res, 200, {...Leads.mask(s), problems: Leads.problems(s)});
    if (m === 'PUT') { const next = Leads.merge(s, body); writeJson(LEADS, next); return send(res, 200, {...Leads.mask(next), problems: Leads.problems(next)}); }
  }
  if (a === 'test' && m === 'POST') {
    const s = readJson(LEADS, {channels: {}}), ch = s.channels?.[body.channel];
    if (!ch) return send(res, 400, {error: 'Save this connection first.'});
    const r = {...await Leads.send(body.channel, Leads.testInquiry(), ch), at: new Date().toISOString()};
    ch.last = r; writeJson(LEADS, s);
    return send(res, 200, r);
  }
  const q = allInq().find(x => x.id === a);
  if (!q) return send(res, 404, {error: 'This inquiry was deleted.'});
  if (!b && m === 'GET') return send(res, 200, q);
  if (!b && m === 'PATCH') {
    if (body.status && Leads.STATUSES.some(([st]) => st === body.status)) q.status = body.status;
    if (typeof body.notes === 'string') q.notes = body.notes.slice(0, 4000);
    saveInq(q); return send(res, 200, q);
  }
  if (!b && m === 'DELETE') { writeJson(INQ, allInq().filter(x => x.id !== a)); return send(res, 200, {deleted: true}); }
  if (b === 'forward' && m === 'POST') {
    const s = readJson(LEADS, {channels: {}}), ch = s.channels?.[body.channel];
    if (!ch) return send(res, 400, {error: 'Set up this connection first.'});
    const r = {channel: body.channel, name: (Leads.CONNECTORS.find(c => c.id === body.channel) || {}).name, ...await Leads.send(body.channel, q, ch), at: new Date().toISOString()};
    q.forwards = [...q.forwards.filter(f => f.channel !== body.channel), r]; saveInq(q);
    return send(res, 200, q);
  }
  return send(res, 404, {error: 'Unknown request.'});
}

async function api(req, res, url) {
  // The booking form on this computer's preview of the site (anyone who can open the preview may send one).
  if (req.method === 'POST' && url.pathname === '/api/inquiry') return publicInquiry(req, res);
  // Only the admin page on this computer may change anything: a custom header (which other sites cannot send
  // without a preflight this server never answers) and a matching Origin when the browser sends one.
  if (req.method !== 'GET') {
    const origin = req.headers.origin;
    if (req.headers['x-edv-admin'] !== '1' || (origin && new URL(origin).host !== req.headers.host)) return send(res, 403, {error: 'Changes can only be made from the admin.'});
  }
  const route = `${req.method} ${url.pathname}`;
  if (route === 'GET /api/mode') return send(res, 200, {mode: 'local'});
  if (route === 'GET /api/state') return send(res, 200, state());
  if (url.pathname === '/api/inquiries' || url.pathname.startsWith('/api/inquiries/')) return inquiries(req, res, url);

  if (route === 'PUT /api/file') {
    const name = url.searchParams.get('name') || '';
    if (!FILES.test(name)) return send(res, 400, {error: 'Unknown content file.'});
    const {data, base, force} = await json(req);
    const file = fileOf(name);
    const exists = fs.existsSync(file);
    if (exists && !force && base !== sha(fs.readFileSync(file, 'utf8'))) {
      return send(res, 409, {error: 'This was changed somewhere else after you opened it.', current: JSON.parse(fs.readFileSync(file, 'utf8')), hash: sha(fs.readFileSync(file, 'utf8'))});
    }
    if (!exists && base) return send(res, 409, {error: 'This destination was removed after you opened it.'});
    if (name.startsWith('destinations/') && data.key !== name.slice(13)) return send(res, 400, {error: 'The web address name does not match the file.'});
    // Check this file's shape before writing it, so a broken file never reaches the build.
    const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/schema.json'), 'utf8'));
    const problems = [];
    rules.checkSchema(data, schema.files[name.startsWith('destinations/') ? 'destination' : name], schema.defs, '', problems);
    if (problems.length) return send(res, 400, {error: 'Some fields are not filled in correctly.', problems: problems.map(([p, m]) => ({field: p.replace(/^\./, ''), message: `${p.replace(/^\./, '') || 'The file'} ${m}`}))});
    const text = JSON.stringify(data, null, 2) + '\n';
    fs.writeFileSync(file, text);
    const r = build({root: ROOT, today: today()});
    return send(res, 200, {hash: sha(text), built: r.changed, ...state()});
  }

  if (route === 'DELETE /api/file') {
    const name = url.searchParams.get('name') || '';
    if (!/^destinations\/[a-z]{2,12}$/.test(name) || !fs.existsSync(fileOf(name))) return send(res, 400, {error: 'Unknown destination.'});
    const d = JSON.parse(fs.readFileSync(fileOf(name), 'utf8'));
    if (d.key === 'europe') return send(res, 400, {error: 'Europe holds the European countries and its hero scene, so it cannot be removed. Pause it instead.'});
    if (d.status === 'live') return send(res, 400, {error: 'Pause this destination before removing it.'});
    if (url.searchParams.get('confirm') !== d.name) return send(res, 400, {error: 'Type the destination’s name to confirm.'});
    fs.unlinkSync(fileOf(name));
    build({root: ROOT, today: today()});
    return send(res, 200, state());
  }

  if (route === 'POST /api/upload') {
    const kind = url.searchParams.get('kind') || '', key = url.searchParams.get('key') || '', n = url.searchParams.get('n') || '';
    if (!/^[a-z-]+$/.test(kind) || !/^[a-z]{2,12}$/.test(key) || !/^[a-z0-9-]{0,40}$/.test(n)) return send(res, 400, {error: 'Unknown photo slot.'});
    const body = await readBody(req, 25 * 1024 * 1024);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'edv-upload-')), tmp = path.join(dir, 'upload');
    fs.writeFileSync(tmp, body);
    const args = ['-I', path.join(ROOT, 'tools/images.py'), kind, tmp, key, ...(n ? [n] : []), ...(url.searchParams.get('replace') === '1' ? ['--replace'] : [])];
    return execFile('python3', args, {cwd: ROOT, encoding: 'utf8', timeout: 120000}, (err, stdout) => {
      fs.rmSync(dir, {recursive: true, force: true});
      let out; try { out = JSON.parse(stdout.trim().split('\n').pop()); } catch { out = {ok: false, error: 'The photo could not be processed. Is Python 3 with Pillow installed?'}; }
      send(res, out.ok ? 200 : 400, out.ok ? {...out, assets: assetList()} : {error: out.error});
    });
  }

  if (route === 'GET /api/history') {
    if (!hasGit()) return send(res, 200, {versions: [], note: 'Version history needs git.'});
    const lines = git(['log', '-n', '40', '--format=%h%x1f%aI%x1f%an%x1f%s', '--', 'content']).trim().split('\n').filter(Boolean);
    return send(res, 200, {versions: lines.map(l => { const [hash, date, author, subject] = l.split('\x1f'); return {hash, date, author, subject}; })});
  }

  if (route === 'POST /api/publish') {
    if (!hasGit()) return send(res, 400, {error: 'Publishing needs git.'});
    const {summary} = await json(req);
    const s = state();
    const blocking = s.issues.filter(i => i.level !== 'warning');
    if (blocking.length) return send(res, 400, {error: `Fix ${blocking.length} problem${blocking.length > 1 ? 's' : ''} before publishing.`, issues: blocking});
    build({root: ROOT, today: today()});
    const files = ['content', 'assets', 'index.html', 'guides.json', 'robots.txt', 'sitemap.xml'].filter(f => fs.existsSync(path.join(ROOT, f)));
    git(['add', '-A', '--', ...files]);
    let staged = '';
    try { staged = git(['diff', '--cached', '--name-only']).trim(); } catch {}
    if (!staged) return send(res, 400, {error: 'There is nothing new to publish.'});
    const title = String(summary || s.changes[0] || 'Content update').replace(/\s+/g, ' ').slice(0, 72);
    git(['commit', '-q', '-F', '-'], {input: `Content: ${title}\n\n${s.changes.map(c => '- ' + c).join('\n')}\n\nPublished from the edventure admin.\n`, stdio: ['pipe', 'pipe', 'pipe']});
    return send(res, 200, {published: lastPublish(), ...state()});
  }

  if (route === 'POST /api/restore') {
    const {hash} = await json(req);
    if (!hasGit() || !/^[0-9a-f]{7,40}$/.test(hash || '')) return send(res, 400, {error: 'Unknown version.'});
    // Make content/ exactly that version: its files back, and files added since then removed.
    const keep = new Set(git(['ls-tree', '-r', '--name-only', hash, '--', 'content']).split('\n').filter(Boolean));
    git(['checkout', hash, '--', 'content']);
    const walk = dir => fs.readdirSync(dir, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
    for (const f of walk(path.join(ROOT, 'content'))) if (!keep.has(path.relative(ROOT, f).split(path.sep).join('/'))) fs.unlinkSync(f);
    build({root: ROOT, today: today()});
    return send(res, 200, state());
  }

  if (route === 'POST /api/discard') {
    if (!hasGit()) return send(res, 400, {error: 'Discarding needs git.'});
    git(['checkout', 'HEAD', '--', 'content']);
    git(['clean', '-fq', '--', 'content']);
    build({root: ROOT, today: today()});
    return send(res, 200, state());
  }
  return send(res, 404, {error: 'Unknown request.'});
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (url.pathname.startsWith('/api/')) return await api(req, res, url);
    if (url.pathname === '/admin') { res.writeHead(301, {Location: '/admin/'}); return res.end(); }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed', 'text/plain');
    return serveStatic(req, res, url);
  } catch (e) {
    send(res, e.code === 413 ? 413 : e.code === 400 ? 400 : 500, {error: e.code ? e.message : 'Something went wrong on this computer: ' + e.message});
  }
});
if (require.main === module) {
  server.listen(PORT, '127.0.0.1', () => console.log(`edventure admin: http://localhost:${PORT}/admin/  (site preview: http://localhost:${PORT}/)`));
}
module.exports = {server, state};
