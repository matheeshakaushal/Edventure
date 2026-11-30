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
    mem = null; memFiles.clear();
    try { localStorage.removeItem(KEY); } catch {}
    const d = await db();
    if (d) await new Promise(ok => { try { const t = d.transaction('files', 'readwrite'); t.objectStore('files').clear(); t.oncomplete = ok; t.onerror = ok; } catch { ok(); } });
  }
  root.EdvDemoStore = {load, save, putFile, allFiles, clear};
})(self);
