#!/usr/bin/env node
/* Test only: a stand-in for GitHub, so the online admin can be tested without real accounts. It answers the GitHub
   REST requests the admin and the sign-in functions make, backed by a real (bare) git repository, plus the sign-in
   steps (authorize, token). Tokens are "tok-<login>"; the next person to "sign in" is set with
   POST /__mock/next-login {"login": "..."}; only OWNER can change the repository.
   Usage: node tools/dev/mock-github.js <bare repo> <port> <owner login> <owner/repo> <client id> <client secret> */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const [repoDir, port = '8794', OWNER = 'owner', REPO = 'owner/site', CLIENT_ID = 'test-client', CLIENT_SECRET = 'test-secret'] = process.argv.slice(2);
let nextLogin = OWNER;
const env = {...process.env, GIT_AUTHOR_NAME: 'edventure admin', GIT_AUTHOR_EMAIL: 'admin@example.invalid', GIT_COMMITTER_NAME: 'edventure admin', GIT_COMMITTER_EMAIL: 'admin@example.invalid'};
const git = (args, opts = {}) => execFileSync('git', ['--git-dir', repoDir, ...args], {encoding: opts.buffer ? null : 'utf8', env: {...env, ...(opts.env || {})}, input: opts.input, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe']});
const tryGit = (args, opts) => { try { return git(args, opts); } catch { return null; } };
const isAncestor = (a, b) => { try { git(['merge-base', '--is-ancestor', a, b]); return true; } catch { return false; } };
const send = (res, code, obj) => { res.writeHead(code, {'Content-Type': 'application/json'}); res.end(obj === null ? '' : JSON.stringify(obj)); };
const body = req => new Promise(r => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });
function commitJson(sha) {
  const raw = git(['cat-file', '-p', sha]), [headers, ...msg] = raw.split('\n\n');
  const lines = headers.split('\n'), tree = lines.find(l => l.startsWith('tree ')).slice(5);
  const parents = lines.filter(l => l.startsWith('parent ')).map(l => ({sha: l.slice(7)}));
  const a = lines.find(l => l.startsWith('author ')).match(/^author (.*) <(.*)> (\d+) [+-]\d+$/);
  return {sha, tree: {sha: tree}, parents, message: msg.join('\n\n').replace(/\n$/, ''), author: {name: a[1], email: a[2], date: new Date(+a[3] * 1000).toISOString()}};
}
http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`), p = url.pathname, m = req.method;
  // Sign-in steps
  if (p === '/__mock/next-login' && m === 'POST') { nextLogin = JSON.parse(await body(req)).login; return send(res, 200, {nextLogin}); }
  if (p === '/login/oauth/authorize') {
    if (url.searchParams.get('client_id') !== CLIENT_ID) return send(res, 400, {message: 'bad client'});
    const to = new URL(url.searchParams.get('redirect_uri')); to.searchParams.set('code', 'code-' + nextLogin); to.searchParams.set('state', url.searchParams.get('state'));
    res.writeHead(302, {Location: to.toString()}); return res.end();
  }
  if (p === '/login/oauth/access_token' && m === 'POST') {
    const b = JSON.parse(await body(req));
    if (b.client_id !== CLIENT_ID || b.client_secret !== CLIENT_SECRET || !/^code-/.test(b.code || '')) return send(res, 200, {error: 'bad_verification_code'});
    return send(res, 200, {access_token: 'tok-' + b.code.slice(5), token_type: 'bearer', expires_in: 28800});
  }
  const login = ((req.headers.authorization || '').match(/^Bearer tok-(.+)$/) || [])[1];
  if (!login) return send(res, 401, {message: 'Requires authentication'});
  if (p === '/user') return send(res, 200, {login});
  if (p === `/repos/${REPO}`) return send(res, 200, {full_name: REPO, permissions: {push: login === OWNER, pull: true}});
  const pre = `/repos/${REPO}/`;
  if (!p.startsWith(pre)) return send(res, 404, {message: 'Not Found'});
  if (m !== 'GET' && login !== OWNER) return send(res, 403, {message: 'Resource not accessible'});
  const r = p.slice(pre.length);
  let mm;
  try {
    if (m === 'GET' && (mm = r.match(/^git\/ref\/heads\/(.+)$/))) { const sha = tryGit(['rev-parse', '--verify', `refs/heads/${mm[1]}`]); return sha ? send(res, 200, {ref: `refs/heads/${mm[1]}`, object: {sha: sha.trim(), type: 'commit'}}) : send(res, 404, {message: 'Not Found'}); }
    if (m === 'POST' && r === 'git/refs') { const b = JSON.parse(await body(req)); if (tryGit(['rev-parse', '--verify', b.ref])) return send(res, 422, {message: 'Reference already exists'}); git(['update-ref', b.ref, b.sha]); return send(res, 201, {ref: b.ref, object: {sha: b.sha}}); }
    if (m === 'PATCH' && (mm = r.match(/^git\/refs\/heads\/(.+)$/))) {
      const b = JSON.parse(await body(req)), old = (tryGit(['rev-parse', '--verify', `refs/heads/${mm[1]}`]) || '').trim();
      if (!b.force && old && !isAncestor(old, b.sha)) return send(res, 422, {message: 'Update is not a fast forward'});
      git(['update-ref', `refs/heads/${mm[1]}`, b.sha]); return send(res, 200, {ref: `refs/heads/${mm[1]}`, object: {sha: b.sha}});
    }
    if (m === 'GET' && (mm = r.match(/^git\/commits\/([0-9a-f]{7,40})$/))) return send(res, 200, commitJson(mm[1]));
    if (m === 'POST' && r === 'git/commits') {
      const b = JSON.parse(await body(req));
      const sha = git(['commit-tree', b.tree, ...b.parents.flatMap(x => ['-p', x]), '-F', '-'], {input: b.message}).trim();
      return send(res, 201, commitJson(sha));
    }
    if (m === 'GET' && (mm = r.match(/^git\/trees\/([0-9a-f]{40})$/))) {
      const rows = git(['ls-tree', '-r', '-t', '-l', mm[1]]).split('\n').filter(Boolean).map(l => { const [meta, file] = l.split('\t'); const [mode, type, sha, size] = meta.split(/\s+/); return {path: file, mode, type, sha, ...(type === 'blob' ? {size: +size} : {})}; });
      return send(res, 200, {sha: mm[1], tree: rows, truncated: false});
    }
    if (m === 'POST' && r === 'git/trees') {
      const b = JSON.parse(await body(req)), index = path.join(os.tmpdir(), `mockgh-index-${process.pid}-${Date.now()}`);
      const e = {env: {GIT_INDEX_FILE: index}};
      if (b.base_tree) git(['read-tree', b.base_tree], e); else git(['read-tree', '--empty'], e);
      for (const t of b.tree) {
        if (t.sha === null) git(['update-index', '--force-remove', '--', t.path], e);
        else git(['update-index', '--add', '--cacheinfo', `${t.mode},${t.sha},${t.path}`], e);
      }
      const sha = git(['write-tree'], e).trim(); fs.rmSync(index, {force: true});
      return send(res, 201, {sha, tree: []});
    }
    if (m === 'GET' && (mm = r.match(/^git\/blobs\/([0-9a-f]{40})$/))) { const buf = git(['cat-file', 'blob', mm[1]], {buffer: true}); return send(res, 200, {sha: mm[1], size: buf.length, encoding: 'base64', content: buf.toString('base64')}); }
    if (m === 'POST' && r === 'git/blobs') { const b = JSON.parse(await body(req)); const data = b.encoding === 'base64' ? Buffer.from(b.content, 'base64') : Buffer.from(b.content, 'utf8'); return send(res, 201, {sha: git(['hash-object', '-w', '--stdin'], {input: data}).trim()}); }
    if (m === 'GET' && (mm = r.match(/^compare\/([0-9a-f]{40})\.\.\.([0-9a-f]{40})$/))) {
      const [a, b] = [mm[1], mm[2]];
      return send(res, 200, {status: a === b ? 'identical' : isAncestor(a, b) ? 'ahead' : isAncestor(b, a) ? 'behind' : 'diverged'});
    }
    if (m === 'GET' && r === 'commits') {
      const n = url.searchParams.get('per_page') || '30', ref = url.searchParams.get('sha') || 'main', file = url.searchParams.get('path');
      const out = git(['log', '-n', n, '--format=%H%x1f%an%x1f%aI%x1f%B%x1e', ref, ...(file ? ['--', file] : [])]).split('\x1e').map(x => x.trim()).filter(Boolean);
      return send(res, 200, out.map(l => { const [sha, name, date, msg] = l.split('\x1f'); return {sha, commit: {author: {name, date}, message: msg}}; }));
    }
  } catch (e) { return send(res, 422, {message: e.message.split('\n')[0]}); }
  send(res, 404, {message: 'Not Found'});
}).listen(+port, '127.0.0.1', () => console.log(`mock GitHub on http://localhost:${port} (repo ${REPO}, owner ${OWNER})`));
