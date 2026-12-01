/* edventure admin demo (v1.19): the whole admin, working in this browser only.
   Answers the same requests as tools/admin-server.js, with the same checks (tools/content-rules.js), photos made by
   admin/images.js and the site rebuilt by tools/site-build.js. Nothing reaches GitHub or the real website:
   "published" versions live in this browser too. preview.html shows the website with the drafts. */
(function (root) {
  'use strict';
  const R = root.EdvRules, Store = root.EdvDemoStore, BASE = root.EDV_DEMO;
  const clone = x => JSON.parse(JSON.stringify(x));
  const today = () => new Date().toISOString().slice(0, 10);
  const err = (status, error, data = {}) => Object.assign(new Error(error), {status, data: {error, ...data}});
  const hashOf = text => { let h = 0x811c9dc5; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const plain = c => ({site: c.site, faq: c.faq, tools: c.tools, stories: c.stories, destinations: c.destinations});
  const full = c => ({schema: BASE.content.schema, ...clone(c)});
  const fileOf = (c, name) => name.startsWith('destinations/') ? c.destinations.find(d => d.key === name.slice(13)) : c[name];
  const textOf = (c, name) => { const v = fileOf(c, name); return v === undefined ? null : JSON.stringify(v, null, 2) + '\n'; };
  const NAMES = c => ['site', 'faq', 'tools', 'stories', ...c.destinations.map(d => 'destinations/' + d.key)];
  const urls = {}, uploaded = new Set();

  function state0() {
    const c = plain(BASE.content);
    return {base: BASE.version, drafts: clone(c), published: clone(c), pending: [],
      versions: [{hash: hashOf('start' + BASE.version), date: new Date().toISOString(), author: 'edventure', subject: 'Content: the website as it is today', content: clone(c)}]};
  }
  let S = null;
  function st() { if (!S) { S = Store.load(); if (!S || S.base !== BASE.version) { S = state0(); Store.save(S); } } return S; }
  const keep = () => Store.save(S);
  const assets = () => [...new Set([...BASE.assets, ...uploaded])];

  async function init() {
    st();
    for (const [p, b] of await Store.allFiles()) { urls[p] = URL.createObjectURL(b); uploaded.add(p); }
  }
  function state() {
    const s = st(), content = full(s.drafts), set = new Set(assets());
    const issues = R.validate(content, {today: today(), fileExists: f => set.has(f)});
    const names = [...new Set([...NAMES(s.drafts), ...NAMES(s.published)])];
    const unpublished = [...names.filter(n => textOf(s.drafts, n) !== textOf(s.published, n)).map(n => `content/${n}.json`), ...s.pending];
    const last = s.versions[0];
    return {content, hashes: Object.fromEntries(NAMES(s.drafts).map(n => [n, hashOf(textOf(s.drafts, n))])), issues, assets: [...set], today: today(),
      git: true, demo: true, lastPublish: {hash: last.hash.slice(0, 7), date: last.date, subject: last.subject}, unpublished, changes: R.describeChanges(full(s.published), content)};
  }
  function saveFile(name, data, base, force) {
    if (!/^(site|faq|tools|stories|destinations\/[a-z]{2,12})$/.test(name)) throw err(400, 'Unknown content file.');
    const s = st(), cur = textOf(s.drafts, name);
    if (cur && !force && base !== hashOf(cur)) throw err(409, 'This was changed somewhere else after you opened it.', {current: JSON.parse(cur), hash: hashOf(cur)});
    if (!cur && base) throw err(409, 'This destination was removed after you opened it.');
    if (name.startsWith('destinations/') && data.key !== name.slice(13)) throw err(400, 'The web address name does not match the file.');
    const problems = [];
    R.checkSchema(data, BASE.content.schema.files[name.startsWith('destinations/') ? 'destination' : name], BASE.content.schema.defs, '', problems);
    if (problems.length) throw err(400, 'Some fields are not filled in correctly.', {problems: problems.map(([p, m]) => ({field: p.replace(/^\./, ''), message: `${p.replace(/^\./, '') || 'The file'} ${m}`}))});
    if (name.startsWith('destinations/')) { const i = s.drafts.destinations.findIndex(d => d.key === data.key); if (i >= 0) s.drafts.destinations[i] = clone(data); else s.drafts.destinations.push(clone(data)); }
    else s.drafts[name] = clone(data);
    keep();
    const out = state();
    return {hash: out.hashes[name], ...out};
  }
  function removeFile(name, confirmName) {
    const s = st(), d = fileOf(s.drafts, name);
    if (!/^destinations\/[a-z]{2,12}$/.test(name) || !d) throw err(400, 'Unknown destination.');
    if (d.key === 'europe') throw err(400, 'Europe holds the European countries and its hero scene, so it cannot be removed. Pause it instead.');
    if (d.status === 'live') throw err(400, 'Pause this destination before removing it.');
    if (confirmName !== d.name) throw err(400, 'Type the destination’s name to confirm.');
    s.drafts.destinations = s.drafts.destinations.filter(x => x.key !== d.key);
    keep();
    return state();
  }
  async function upload(kind, key, n, replace, file) {
    const set = new Set(assets());
    const {meta, files} = await root.EdvImages.process(kind, file, key, n, {replace, exists: p => set.has(p)}).catch(e => { throw err(400, e.message); });
    const s = st();
    for (const f of files) {
      await Store.putFile(f.path, f.blob);
      if (urls[f.path]) URL.revokeObjectURL(urls[f.path]);
      urls[f.path] = URL.createObjectURL(f.blob); uploaded.add(f.path);
      if (!s.pending.includes(f.path)) s.pending.push(f.path);
    }
    keep();
    return {...meta, assets: assets()};
  }
  function history() {
    return {versions: st().versions.map(({hash, date, author, subject}) => ({hash, date, author, subject}))};
  }
  function publish(summary) {
    const s = st(), now = state();
    const blocking = now.issues.filter(i => i.level !== 'warning');
    if (blocking.length) throw err(400, `Fix ${blocking.length} problem${blocking.length > 1 ? 's' : ''} before publishing.`, {issues: blocking});
    if (!now.unpublished.length) throw err(400, 'There is nothing new to publish.');
    const title = String(summary || now.changes[0] || 'Content update').replace(/\s+/g, ' ').slice(0, 72);
    s.versions.unshift({hash: hashOf(JSON.stringify(s.drafts) + Date.now()), date: new Date().toISOString(), author: 'You', subject: `Content: ${title}`, content: clone(s.drafts)});
    s.versions = s.versions.slice(0, 15);
    s.published = clone(s.drafts); s.pending = [];
    keep();
    const after = state();
    return {published: after.lastPublish, ...after};
  }
  function restore(hash) {
    const s = st(), v = s.versions.find(x => x.hash === hash || x.hash.startsWith(hash));
    if (!v) throw err(400, 'Unknown version.');
    s.drafts = clone(v.content); keep();
    return state();
  }
  function discard() { const s = st(); s.drafts = clone(s.published); keep(); return state(); }
  async function reset() { await Store.clear(); for (const u of Object.values(urls)) URL.revokeObjectURL(u); S = null; }

  async function request(method, url, body, raw) {
    const u = new URL(url, location.href), q = k => u.searchParams.get(k) || '';
    const route = `${method} ${u.pathname.replace(/^.*\/api\//, '/api/')}`;
    if (route === 'GET /api/state') return state();
    if (route === 'PUT /api/file') return saveFile(q('name'), body.data, body.base, body.force);
    if (route === 'DELETE /api/file') return removeFile(q('name'), q('confirm'));
    if (route === 'POST /api/upload') return upload(q('kind'), q('key'), q('n'), q('replace') === '1', raw);
    if (route === 'GET /api/history') return history();
    if (route === 'POST /api/publish') return publish(body.summary);
    if (route === 'POST /api/restore') return restore(body.hash);
    if (route === 'POST /api/discard') return discard();
    const path = u.pathname.replace(/^.*\/api\//, '/api/');
    if (path === '/api/inquiries' || path.startsWith('/api/inquiries/')) return inquiries(method, path.split('/').slice(3), body || {});
    throw err(404, 'Unknown request.');
  }
  // Inquiries in the demo: kept in this browser; forwarding and test leads show what would be sent, and send nothing.
  function inquiries(method, [a, b], body) {
    const L = root.EdvLeads, v = Store.inq(), m = method;
    const brief = q => ({id: q.id, name: q.name, phone: q.phone, email: q.email, destinationName: q.destinationName, level: q.level, start: q.start, parent: q.parent, status: q.status, receivedAt: q.receivedAt,
      forwardOk: 0, forwardFailed: 0, forwardDemo: q.forwards.length});
    if (!a && m === 'GET') return {ready: true, demo: true, items: v.items.map(brief)};
    if (a === 'export' && m === 'GET') return {csv: L.csv(v.items)};
    if (a === 'settings') {
      if (m === 'PUT') { v.settings = L.merge(v.settings, body); Store.saveInq(v); }
      return {...L.mask(v.settings), problems: L.problems(v.settings)};
    }
    if (a === 'test' && m === 'POST') {
      const ch = v.settings.channels?.[body.channel];
      if (!ch) throw err(400, 'Save this connection first.');
      const problem = (L.CONNECTORS.find(c => c.id === body.channel) || {check: () => 'Unknown.'}).check(ch);
      const r = problem ? {ok: false, detail: problem, at: new Date().toISOString()} : {ok: null, simulated: true, at: new Date().toISOString(), detail: 'Demo: nothing was sent. Online, the test lead would go:\n' + L.describe(body.channel, L.testInquiry(), ch)};
      ch.last = r; Store.saveInq(v); return r;
    }
    const q = v.items.find(x => x.id === a);
    if (!q) throw err(404, 'This inquiry was deleted.');
    if (!b && m === 'GET') return q;
    if (!b && m === 'PATCH') { if (body.status) q.status = body.status; if (typeof body.notes === 'string') q.notes = body.notes.slice(0, 4000); Store.saveInq(v); return q; }
    if (!b && m === 'DELETE') { v.items = v.items.filter(x => x.id !== a); Store.saveInq(v); return {deleted: true}; }
    if (b === 'forward' && m === 'POST') {
      const ch = v.settings.channels?.[body.channel], c = L.CONNECTORS.find(x => x.id === body.channel);
      if (!ch || !c) throw err(400, 'Set up this connection first.');
      q.forwards = [...q.forwards.filter(f => f.channel !== body.channel), {channel: c.id, name: c.name, ok: null, simulated: true, at: new Date().toISOString(), detail: 'Demo: nothing was sent. Online, this would go:\n' + L.describe(c.id, q, ch)}];
      Store.saveInq(v); return q;
    }
    throw err(404, 'Unknown request.');
  }
  // For the preview page, when it is shown inside the admin: the drafts and this visit's photos.
  const forPreview = published => ({content: full(published ? st().published : st().drafts), urls: {...urls}});
  root.EdvDemo = {init, request, reset, forPreview, assetUrl: p => urls[p] || p};
})(self);
