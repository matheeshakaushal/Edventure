/* edventure admin demo: what the demo keeps in this browser. Content (drafts, published, versions) in
   localStorage and photos in IndexedDB, with an in-memory fallback when a browser allows neither. */
(function (root) {
  'use strict';
  const KEY = 'edv-demo-v1';
  let mem = null;
  const memFiles = new Map();
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || mem; } catch { return mem; } }
  function save(state) { mem = state; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise(resolve => {
      try { const r = indexedDB.open('edv-demo', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => resolve(r.result); r.onerror = () => resolve(null); }
      catch { resolve(null); }
    });
    return dbp;
  }
  async function putFile(path, blob) {
    memFiles.set(path, blob);
    const d = await db(); if (!d) return;
    await new Promise(ok => { try { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(blob, path); t.oncomplete = ok; t.onerror = ok; } catch { ok(); } });
  }
  async function allFiles() {
    const out = new Map(memFiles), d = await db();
    if (!d) return out;
    return new Promise(ok => {
      try {
        const req = d.transaction('files').objectStore('files').openCursor();
        req.onsuccess = () => { const c = req.result; if (c) { out.set(c.key, c.value); c.continue(); } else ok(out); };
        req.onerror = () => ok(out);
      } catch { ok(out); }
    });
  }
  async function clear() {
    mem = null; memFiles.clear(); imem = null;
    try { localStorage.removeItem(KEY); localStorage.removeItem(IKEY); } catch {}
    const d = await db();
    if (d) await new Promise(ok => { try { const t = d.transaction('files', 'readwrite'); t.objectStore('files').clear(); t.oncomplete = ok; t.onerror = ok; } catch { ok(); } });
  }
  // Inquiries sent from the demo's preview, and where they would go. Nothing is ever sent from the demo.
  const IKEY = 'edv-demo-inquiries-v1';
  let imem = null;
  function inq() { try { return JSON.parse(localStorage.getItem(IKEY) || 'null') || imem || {items: [], settings: {channels: {}}}; } catch { return imem || {items: [], settings: {channels: {}}}; } }
  function saveInq(v) { imem = v; try { localStorage.setItem(IKEY, JSON.stringify(v)); } catch {} }
  // A request from the preview's booking form: kept, with what each switched-on connection would have been sent.
  function addInquiry(q) {
    const L = root.EdvLeads, v = inq(), now = Date.now();
    q.id = `${String(1e13 - now).padStart(13, '0')}-${Math.random().toString(36).slice(2, 8)}`;
    q.forwards = L.CONNECTORS.filter(c => v.settings.channels?.[c.id]?.on).map(c => ({channel: c.id, name: c.name, ok: null, simulated: true, at: new Date(now).toISOString(),
      detail: 'Demo: nothing was sent. Online, this would go:\n' + L.describe(c.id, q, v.settings.channels[c.id])}));
    v.items.push(q); v.items.sort((a, b) => a.id.localeCompare(b.id)); saveInq(v);
    return q;
  }
  root.EdvDemoStore = {load, save, putFile, allFiles, clear, inq, saveInq, addInquiry};
})(self);
