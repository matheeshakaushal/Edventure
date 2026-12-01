/* edventure inquiries online (v1.20): where the host keeps consultation requests and the forwarding settings.
   Cloudflare KV, bound to the site's functions as INQUIRIES (docs/hosting-setup.md, step 3b).
     q:<id>      one request (its value), with a short summary as metadata for the inbox list
     settings    where requests go (tools/leads.js), sealed with SESSION_SECRET, so API keys are stored encrypted
     rl:<ip>     a count of recent requests from one address, to slow down floods (expires after 10 minutes)
   Ids sort newest first: 13 digits that count down with time, then a random part. */
import {seal, unseal} from './session.js';
export const newId = ms => `${String(1e13 - ms).padStart(13, '0')}-${crypto.getRandomValues(new Uint32Array(1))[0].toString(36)}`;
export const validId = id => /^\d{13}-[a-z0-9]{1,8}$/.test(id || '');
const cut = (v, n) => String(v || '').slice(0, n);
const meta = q => ({n: cut(q.name, 60), ph: cut(q.phone, 24), e: cut(q.email, 80), d: cut(q.destinationName, 40), l: cut(q.level, 40), st: cut(q.start, 30), pa: q.parent ? 1 : 0,
  s: q.status, t: q.receivedAt, ok: (q.forwards || []).filter(f => f.ok).length, bad: (q.forwards || []).filter(f => f.ok === false).length});
const fromMeta = (id, m = {}) => ({id, name: m.n, phone: m.ph, email: m.e, destinationName: m.d, level: m.l, start: m.st, parent: !!m.pa, status: m.s, receivedAt: m.t, forwardOk: m.ok || 0, forwardFailed: m.bad || 0});
export async function put(kv, q) { await kv.put('q:' + q.id, JSON.stringify(q), {metadata: meta(q)}); }
export async function get(kv, id) { const v = await kv.get('q:' + id); return v ? JSON.parse(v) : null; }
export async function remove(kv, id) { await kv.delete('q:' + id); }
export async function list(kv) {
  const items = []; let cursor;
  do { const r = await kv.list({prefix: 'q:', cursor, limit: 1000}); items.push(...r.keys.map(k => fromMeta(k.name.slice(2), k.metadata))); cursor = r.list_complete ? null : r.cursor; } while (cursor && items.length < 5000);
  return items;
}
export async function settings(kv, secret) { const raw = await kv.get('settings'); return (raw && await unseal(raw, secret)) || {channels: {}}; }
export async function saveSettings(kv, secret, s) { await kv.put('settings', await seal(s, secret)); }
// Up to 8 requests per address in 10 minutes.
export async function limited(kv, request) {
  const k = 'rl:' + (request.headers.get('CF-Connecting-IP') || 'unknown'), n = +(await kv.get(k) || 0);
  if (n >= 8) return true;
  await kv.put(k, String(n + 1), {expirationTtl: 600});
  return false;
}
