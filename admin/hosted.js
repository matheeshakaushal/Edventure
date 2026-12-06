/* edventure admin, online (v1.18): the hosted adapter
   When the admin is served by the website's host, it keeps the content in the GitHub repository instead of on a
   computer. It talks to GitHub only through the site's own /api/gh/ (functions/api/gh), which adds the owner's
   sign-in and allows nothing outside this one repository.
     Drafts     every save is a commit on the drafts branch (content-drafts), with index.html rebuilt by
                tools/site-build.js, so the host's preview of that branch shows the drafts.
     Publish    one commit on the live branch (main): its files plus the drafts' content and new photos, with
                index.html rebuilt from them. The drafts branch then starts again from it.
     History    the live branch's commits that changed content/; putting one back makes a draft.
   EdvHosted answers the same requests, with the same results, as tools/admin-server.js does on a computer. */
(function (root) {
  'use strict';
  const R = root.EdvRules, B = root.EdvSiteBuild;
  let M = null;                       // {repo, branch, drafts, previewUrl, user}
  const blobs = new Map(), commits = new Map(), trees = new Map();
  const localUrls = {};               // photos uploaded in this visit, shown before the preview catches up
  let mainAssets = new Set();
  const today = () => new Date().toISOString().slice(0, 10);
  const err = (status, error, data = {}) => Object.assign(new Error(error), {status, data: {error, ...data}});

  async function gh(method, path, body) {
    let res;
    try {
      res = await fetch(`/api/gh/repos/${M.repo}/${path}`, {method, headers: {'X-Edv-Admin': '1', ...(body ? {'Content-Type': 'application/json'} : {})}, body: body ? JSON.stringify(body) : undefined});
    } catch { throw err(0, 'The admin cannot reach the website’s server. Check your connection and try again.'); }
    if (res.status === 204) return {};
    let data = {};
    try { data = await res.json(); } catch {}
    if (res.status === 401) throw err(401, 'Your sign-in has expired. Sign in with GitHub again.', {signedOut: true});
    if (!res.ok) throw err(res.status, data.error || data.message || `GitHub answered ${res.status}.`);
    return data;
  }
  const utf8 = new TextEncoder(), unutf8 = new TextDecoder();
  function toBase64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  const fromBase64 = b64 => Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0));

  /* ---------- Reading ---------- */
  async function head(branch) {
    try { return (await gh('GET', `git/ref/heads/${branch}`)).object.sha; }
    catch (e) { if (e.status === 404) return null; throw e; }
  }
  async function commitOf(sha) {
    if (!commits.has(sha)) commits.set(sha, await gh('GET', `git/commits/${sha}`));
    return commits.get(sha);
  }
  // Every file in a commit: path -> blob sha.
  async function filesOf(sha) {
    const tree = (await commitOf(sha)).tree.sha;
    if (!trees.has(tree)) {
      const t = await gh('GET', `git/trees/${tree}?recursive=1`);
      if (t.truncated) throw err(500, 'The repository is too large to read in one go.');
      trees.set(tree, Object.fromEntries(t.tree.filter(e => e.type === 'blob').map(e => [e.path, e.sha])));
    }
    return trees.get(tree);
  }
  async function text(sha) {
    if (!blobs.has(sha)) { const b = await gh('GET', `git/blobs/${sha}`); blobs.set(sha, unutf8.decode(fromBase64(b.content))); }
    return blobs.get(sha);
  }
  const json = async sha => JSON.parse(await text(sha));
  async function contentOf(files) {
    const get = p => files[p] ? json(files[p]) : Promise.reject(err(500, `${p} is missing from the repository.`));
    const keys = Object.keys(files).filter(p => /^content\/destinations\/[a-z]{2,12}\.json$/.test(p)).sort();
    const [schema, site, faq, tools, stories, ...destinations] = await Promise.all([get('content/schema.json'), get('content/site.json'), get('content/faq.json'), get('content/tools.json'), get('content/stories.json'), ...keys.map(get)]);
    const hashes = {site: files['content/site.json'], faq: files['content/faq.json'], tools: files['content/tools.json'], stories: files['content/stories.json']};
    for (const p of keys) hashes['destinations/' + p.slice(21, -5)] = files[p];
    return {content: {schema, site, faq, tools, stories, destinations}, hashes};
  }

  /* ---------- Writing ---------- */
  // One commit on a branch. Each change is {path, text} or {path, blob} (new file contents), {path, sha} (an
  // existing file) or {path, remove: true}.
  async function commit(branch, parent, changes, message, {tree: baseTree, force = false} = {}) {
    const entries = [];
    for (const c of changes) {
      if (c.remove) { entries.push({path: c.path, mode: '100644', type: 'blob', sha: null}); continue; }
      let sha = c.sha;
      if (!sha) {
        const bytes = c.blob ? new Uint8Array(await c.blob.arrayBuffer()) : utf8.encode(c.text);
        sha = (await gh('POST', 'git/blobs', {content: toBase64(bytes), encoding: 'base64'})).sha;
        if (c.text != null) blobs.set(sha, c.text);
      }
      entries.push({path: c.path, mode: '100644', type: 'blob', sha});
    }
    const tree = await gh('POST', 'git/trees', {base_tree: baseTree || (await commitOf(parent)).tree.sha, tree: entries});
    const made = await gh('POST', 'git/commits', {message, tree: tree.sha, parents: [parent]});
    try { await gh('PATCH', `git/refs/heads/${branch}`, {sha: made.sha, force}); }
    catch (e) { if (e.status === 422) throw err(409, 'The site changed somewhere else while you were saving. Your view has been refreshed; try again.', {moved: true}); throw e; }
    return made.sha;
  }
  // The generated files (index.html, guides.json, privacy.html, robots.txt, sitemap.xml) for some content, built on a given index.html.
  async function generated(files, content) {
    const issues = R.validate(content, {today: today(), fileExists: f => !!files[f]});
    if (issues.some(i => i.level === 'fatal')) return [];
    const out = B.outputs(await text(files['index.html']), content), changes = [];
    for (const [name, body] of Object.entries(out)) {
      if (body == null) { if (files[name]) changes.push({path: name, remove: true}); continue; }
      if (!files[name] || await text(files[name]) !== body) changes.push({path: name, text: body});
    }
    return changes;
  }
  // The drafts branch, started from the live branch when there is none, and brought up to date with it when the
  // live branch has moved on (new site code): the live files, plus the drafts' content and photos.
  async function drafts() {
    const main = await head(M.branch);
    let d = await head(M.drafts);
    if (!d) { await gh('POST', 'git/refs', {ref: `refs/heads/${M.drafts}`, sha: main}); return main; }
    if (d === main) return d;
    const cmp = await gh('GET', `compare/${main}...${d}`);
    if (cmp.status === 'ahead' || cmp.status === 'identical') return d;
    const [mf, df] = await Promise.all([filesOf(main), filesOf(d)]);
    const changes = merged(mf, df);
    const {content} = await contentOf(applied(mf, changes));
    changes.push(...await generated(mf, content));
    return commit(M.drafts, main, changes, 'Draft: brought up to date with the live site', {force: true});
  }
  // A file list with changes applied (for reading the content a commit would have).
  function applied(files, changes) {
    const out = {...files};
    for (const c of changes) { if (c.remove) delete out[c.path]; else if (c.sha) out[c.path] = c.sha; }
    return out;
  }
  // Changes that put the drafts' content (all of content/) and any new or changed photos onto another set of files.
  function merged(base, from) {
    const out = [];
    for (const [p, sha] of Object.entries(from)) if ((p.startsWith('content/') || p.startsWith('assets/')) && base[p] !== sha) out.push({path: p, sha});
    for (const p of Object.keys(base)) if (p.startsWith('content/') && !from[p]) out.push({path: p, remove: true});
    return out;
  }

  /* ---------- What the admin asks for (the same answers as tools/admin-server.js) ---------- */
  async function state() {
    const d = await drafts(), main = await head(M.branch);
    const [df, mf] = await Promise.all([filesOf(d), filesOf(main)]);
    const [{content, hashes}, pub] = await Promise.all([contentOf(df), contentOf(mf)]);
    const assets = Object.keys(df).filter(p => p.startsWith('assets/'));
    mainAssets = new Set(Object.keys(mf).filter(p => p.startsWith('assets/')));
    const set = new Set(assets);
    const issues = R.validate(content, {today: today(), fileExists: f => set.has(f)});
    const unpublished = [...new Set([...Object.keys(df), ...Object.keys(mf)])].filter(p => /^(content\/|assets\/|index\.html$|guides\.json$|privacy\.html$|robots\.txt$|sitemap\.xml$)/.test(p) && df[p] !== mf[p]);
    return {content, hashes, issues, assets, today: today(), git: true, hosted: true, lastPublish: await lastPublish(), unpublished, changes: R.describeChanges(pub.content, content)};
  }
  async function lastPublish() {
    const list = await gh('GET', `commits?sha=${M.branch}&path=content&per_page=1`);
    return list[0] ? {hash: list[0].sha.slice(0, 7), date: list[0].commit.author.date, subject: list[0].commit.message.split('\n')[0]} : null;
  }
  async function saveFile(name, data, base, force) {
    if (!/^(site|faq|tools|stories|destinations\/[a-z]{2,12})$/.test(name)) throw err(400, 'Unknown content file.');
    const d = await drafts(), files = await filesOf(d), path = `content/${name}.json`, cur = files[path];
    if (cur && !force && base !== cur) throw err(409, 'This was changed somewhere else after you opened it.', {current: await json(cur), hash: cur});
    if (!cur && base) throw err(409, 'This destination was removed after you opened it.');
    if (name.startsWith('destinations/') && data.key !== name.slice(13)) throw err(400, 'The web address name does not match the file.');
    const {content} = await contentOf(files);
    const problems = [];
    R.checkSchema(data, content.schema.files[name.startsWith('destinations/') ? 'destination' : name], content.schema.defs, '', problems);
    if (problems.length) throw err(400, 'Some fields are not filled in correctly.', {problems: problems.map(([p, m]) => ({field: p.replace(/^\./, ''), message: `${p.replace(/^\./, '') || 'The file'} ${m}`}))});
    const body = JSON.stringify(data, null, 2) + '\n';
    if (name.startsWith('destinations/')) { const i = content.destinations.findIndex(x => x.key === data.key); if (i >= 0) content.destinations[i] = data; else content.destinations.push(data); }
    else content[name] = data;
    const label = name.startsWith('destinations/') ? data.name : {site: 'home page and settings', faq: 'FAQ', tools: 'planning tools', stories: 'student stories'}[name];
    await commit(M.drafts, d, [{path, text: body}, ...await generated(files, content)], `Draft: ${label}`);
    const s = await state();
    return {hash: s.hashes[name], ...s};
  }
  async function removeFile(name, confirmName) {
    const d = await drafts(), files = await filesOf(d), path = `content/${name}.json`;
    if (!/^destinations\/[a-z]{2,12}$/.test(name) || !files[path]) throw err(400, 'Unknown destination.');
    const dest = await json(files[path]);
    if (dest.key === 'europe') throw err(400, 'Europe holds the European countries and its hero scene, so it cannot be removed. Pause it instead.');
    if (dest.status === 'live') throw err(400, 'Pause this destination before removing it.');
    if (confirmName !== dest.name) throw err(400, 'Type the destination’s name to confirm.');
    const {content} = await contentOf(files);
    content.destinations = content.destinations.filter(x => x.key !== dest.key);
    await commit(M.drafts, d, [{path, remove: true}, ...await generated(files, content)], `Draft: removed ${dest.name}`);
    return state();
  }
  async function upload(kind, key, n, replace, file) {
    const d = await drafts(), files = await filesOf(d);
    const {meta, files: out} = await root.EdvImages.process(kind, file, key, n, {replace, exists: p => !!files[p]}).catch(e => { throw err(400, e.message); });
    await commit(M.drafts, d, out.map(f => ({path: f.path, blob: f.blob})), `Draft: photo for ${key} (${kind}${n ? ' ' + n : ''})`);
    for (const f of out) { if (localUrls[f.path]) URL.revokeObjectURL(localUrls[f.path]); localUrls[f.path] = URL.createObjectURL(f.blob); }
    const now = await filesOf(await head(M.drafts));
    return {...meta, assets: Object.keys(now).filter(p => p.startsWith('assets/'))};
  }
  async function history() {
    const list = await gh('GET', `commits?sha=${M.branch}&path=content&per_page=40`);
    return {versions: list.map(c => ({hash: c.sha, date: c.commit.author.date, author: c.commit.author.name, subject: c.commit.message.split('\n')[0]}))};
  }
  async function publish(summary) {
    const s = await state();
    const blocking = s.issues.filter(i => i.level !== 'warning');
    if (blocking.length) throw err(400, `Fix ${blocking.length} problem${blocking.length > 1 ? 's' : ''} before publishing.`, {issues: blocking});
    const main = await head(M.branch), d = await head(M.drafts);
    const [mf, df] = await Promise.all([filesOf(main), filesOf(d)]);
    const changes = merged(mf, df);
    changes.push(...await generated(mf, s.content));
    if (!changes.length) throw err(400, 'There is nothing new to publish.');
    const title = String(summary || s.changes[0] || 'Content update').replace(/\s+/g, ' ').slice(0, 72);
    const made = await commit(M.branch, main, changes, `Content: ${title}\n\n${s.changes.map(c => '- ' + c).join('\n')}\n\nPublished from the edventure admin by ${M.user}.\n`);
    await gh('PATCH', `git/refs/heads/${M.drafts}`, {sha: made, force: true});
    const after = await state();
    return {published: after.lastPublish, ...after};
  }
  async function restore(hash) {
    if (!/^[0-9a-f]{7,40}$/.test(hash || '')) throw err(400, 'Unknown version.');
    const d = await drafts(), [df, vf] = await Promise.all([filesOf(d), filesOf(hash)]);
    const changes = [];
    for (const [p, sha] of Object.entries(vf)) if (p.startsWith('content/') && df[p] !== sha) changes.push({path: p, sha});
    for (const p of Object.keys(df)) if (p.startsWith('content/') && !vf[p]) changes.push({path: p, remove: true});
    const {content} = await contentOf(vf);
    changes.push(...await generated(df, content));
    if (changes.length) await commit(M.drafts, d, changes, `Draft: put back the version of ${hash.slice(0, 7)}`);
    return state();
  }
  async function discard() {
    await gh('PATCH', `git/refs/heads/${M.drafts}`, {sha: await head(M.branch), force: true});
    return state();
  }

  // The admin's requests, routed like tools/admin-server.js routes them.
  async function request(method, url, body, raw) {
    const u = new URL(url, location.href), q = k => u.searchParams.get(k) || '';
    const route = `${method} ${u.pathname}`;
    if (route === 'GET /api/state') return state();
    if (route === 'PUT /api/file') return saveFile(q('name'), body.data, body.base, body.force);
    if (route === 'DELETE /api/file') return removeFile(q('name'), q('confirm'));
    if (route === 'POST /api/upload') return upload(q('kind'), q('key'), q('n'), q('replace') === '1', raw);
    if (route === 'GET /api/history') return history();
    if (route === 'POST /api/publish') return publish(body.summary);
    if (route === 'POST /api/restore') return restore(body.hash);
    if (route === 'POST /api/discard') return discard();
    // Inquiries and the Google Business Profile link live on the host (Cloudflare KV), not in the repository: ask the
    // host's functions directly.
    if (/^\/api\/(inquiries|google)(\/|$)/.test(u.pathname)) {
      const res = await fetch(u.pathname + u.search, {method, credentials: 'same-origin', headers: {'X-Edv-Admin': '1', ...(body !== undefined ? {'Content-Type': 'application/json'} : {})}, body: body !== undefined ? JSON.stringify(body) : undefined});
      if (u.pathname === '/api/inquiries/export' && res.ok) return {csv: await res.text()};
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw err(res.status, data.error || 'Something went wrong.', data);
      return data;
    }
    throw err(404, 'Unknown request.');
  }
  // Where the admin shows a photo from: uploaded in this visit, live, or on the drafts preview.
  function assetUrl(p) {
    if (localUrls[p]) return localUrls[p];
    if (mainAssets.has(p) || !M.previewUrl) return '../' + p;
    return M.previewUrl.replace(/\/$/, '') + '/' + p;
  }
  root.EdvHosted = {init(mode) { M = {drafts: 'content-drafts', branch: 'main', ...mode}; }, request, assetUrl, get mode() { return M; }};
})(self);
