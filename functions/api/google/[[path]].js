// /api/google/...: Google Business Profile for the admin's Business details screen (decision 51). Owner only; changes
// only from the admin page. The Google sign-in (scope business.manage, nothing else) is sealed with SESSION_SECRET and
// kept in the host's INQUIRIES storage under "google"; the browser never sees a Google token.
//   GET  /api/google              status: set up?, connected?, the chosen location, the last sync
//   GET  /api/google/connect      goes to Google to allow access (a page the owner opens, not a fetch)
//   GET  /api/google/callback     Google comes back here
//   GET  /api/google/locations    the owner's Business Profile locations
//   PUT  /api/google/location     choose one {name, title}
//   POST /api/google/push         send phones, hours, holidays and the web address {business, website}
//   GET  /api/google/pull         the location's phones, hours, holidays and address, as business details
//   POST /api/google/disconnect   forget the sign-in
// Settings on the host: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET* (docs/hosting-setup.md, step 3c).
import Rules from '../../../tools/content-rules.js';
import {session, json, fromAdmin, config, cookies, seal, unseal, setCookie, b64u} from '../../../edge/session.js';
const STATE = '__Host-edv-gstate', SCOPE = 'https://www.googleapis.com/auth/business.manage';
const ACCOUNTS = 'https://mybusinessaccountmanagement.googleapis.com/v1', INFO = 'https://mybusinessbusinessinformation.googleapis.com/v1';
const LOCATION = /^locations\/\d{1,30}$/, ACCOUNT = /^accounts\/\d{1,30}$/;
const SETUP = 'Google Business Profile is not set up on the host yet: add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (docs/hosting-setup.md, step 3c), and the INQUIRIES storage.';

export async function onRequest({request, env, params}) {
  const [a] = [].concat(params.path || []), m = request.method, url = new URL(request.url);
  const g = {id: env.GOOGLE_CLIENT_ID || '', secret: env.GOOGLE_CLIENT_SECRET || '', auth: env.GOOGLE_AUTH || 'https://accounts.google.com/o/oauth2/v2/auth',
    token: env.GOOGLE_TOKEN || 'https://oauth2.googleapis.com/token', accounts: env.GOOGLE_ACCOUNTS || ACCOUNTS, info: env.GOOGLE_INFO || INFO};
  const kv = env.INQUIRIES, key = env.SESSION_SECRET, ready = !!(g.id && g.secret && kv && key && key.length >= 32);
  const back = new URL('/api/google/callback', url).toString();

  // Google comes back with a cross-site redirect, so the Strict session cookie is not sent: the Lax state cookie,
  // sealed when the signed-in owner started, proves who started it.
  if (a === 'callback' && m === 'GET') {
    const done = why => new Response(null, {status: 302, headers: {Location: new URL(`/admin/${why ? '?google=' + why : ''}#business`, url).toString(), 'Set-Cookie': setCookie(STATE, '', 0, 'Lax'), 'Cache-Control': 'no-store'}});
    const st = await unseal(cookies(request)[STATE] || '', key || '');
    if (!ready || !st || st.e < Date.now() || st.s !== url.searchParams.get('state') || (st.l || '').toLowerCase() !== config(env).owner) return done('expired');
    const tok = await form(g.token, {code: url.searchParams.get('code') || '', client_id: g.id, client_secret: g.secret, redirect_uri: back, grant_type: 'authorization_code'});
    if (!tok.refresh_token) return done('refused');
    const saved = await load(kv, key);
    await store(kv, key, {...saved, refresh: tok.refresh_token, connectedAt: new Date().toISOString()});
    return done('connected');
  }

  const s = await session(request, env);
  if (!s) return json({error: 'Sign in with GitHub to continue.'}, 401);
  if (a === 'connect' && m === 'GET') {
    if (!ready) return json({error: SETUP}, 503);
    const state = b64u(crypto.getRandomValues(new Uint8Array(24)));
    const to = `${g.auth}?${new URLSearchParams({client_id: g.id, redirect_uri: back, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent', state})}`;
    return new Response(null, {status: 302, headers: {Location: to, 'Set-Cookie': setCookie(STATE, await seal({s: state, l: s.l, e: Date.now() + 600000}, key), 600, 'Lax'), 'Cache-Control': 'no-store'}});
  }
  if (m !== 'GET' && !fromAdmin(request)) return json({error: 'Changes can only be made from the admin.'}, 403);
  if (!ready) return json(a ? {error: SETUP} : {ready: false, setup: SETUP}, a ? 503 : 200);
  const saved = await load(kv, key);
  if (!a && m === 'GET') return json({ready: true, connected: !!saved.refresh, location: saved.location || null, lastSync: saved.lastSync || null});
  if (a === 'disconnect' && m === 'POST') {
    if (saved.refresh) await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(saved.refresh)}`, {method: 'POST'}).catch(() => {});
    await store(kv, key, {});
    return json({connected: false});
  }
  if (!saved.refresh) return json({error: 'Connect your Google account first.'}, 400);
  const tok = await form(g.token, {refresh_token: saved.refresh, client_id: g.id, client_secret: g.secret, grant_type: 'refresh_token'});
  if (!tok.access_token) return json({error: 'Google did not accept the saved sign-in. Connect your Google account again.'}, 401);
  const api = (u, init = {}) => fetch(u, {...init, headers: {Authorization: `Bearer ${tok.access_token}`, 'Content-Type': 'application/json'}})
    .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error((d.error && d.error.message) || `Google answered ${r.status}.`), {status: r.status}); return d; });
  try {
    if (a === 'locations' && m === 'GET') {
      const accts = ((await api(`${g.accounts}/accounts`)).accounts || []).filter(x => ACCOUNT.test(x.name || ''));
      const out = [];
      for (const ac of accts.slice(0, 10)) for (const l of (await api(`${g.info}/${ac.name}/locations?readMask=name,title,storefrontAddress&pageSize=100`)).locations || [])
        if (LOCATION.test(l.name || '')) out.push({name: l.name, title: String(l.title || '').slice(0, 120), address: ((l.storefrontAddress && l.storefrontAddress.addressLines) || []).join(', ').slice(0, 200)});
      return json({locations: out});
    }
    if (a === 'location' && m === 'PUT') {
      const b = await request.json().catch(() => ({}));
      if (!LOCATION.test(b.name || '')) return json({error: 'Choose one of your locations.'}, 400);
      await store(kv, key, {...saved, location: {name: b.name, title: String(b.title || '').slice(0, 120)}});
      return json({location: {name: b.name, title: String(b.title || '').slice(0, 120)}});
    }
    if (!saved.location) return json({error: 'Choose which of your Google locations is this business.'}, 400);
    if (a === 'push' && m === 'POST') {
      const b = await request.json().catch(() => ({}));
      const website = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/?$/i.test(b.website || '') ? b.website : '';
      const {body, mask} = Rules.business.toGoogle(clean(b.business), website);
      await api(`${g.info}/${saved.location.name}?updateMask=${mask}`, {method: 'PATCH', body: JSON.stringify(body)});
      const lastSync = {at: new Date().toISOString(), what: 'sent'};
      await store(kv, key, {...saved, lastSync});
      return json({ok: true, lastSync});
    }
    if (a === 'pull' && m === 'GET') {
      const loc = await api(`${g.info}/${saved.location.name}?readMask=phoneNumbers,regularHours,specialHours,storefrontAddress`);
      return json({business: Rules.business.fromGoogle(loc)});
    }
  } catch (e) { return json({error: `Google: ${e.message}`}, e.status === 401 || e.status === 403 ? 403 : 502); }
  return json({error: 'Unknown request.'}, 404);
}
// Only the fields Google gets, as plain strings, whatever was sent.
function clean(b) {
  const str = (v, n) => String(v == null ? '' : v).slice(0, n), x = b && typeof b === 'object' ? b : {}, hours = {};
  for (const [k] of Rules.business.DAYS) hours[k] = {open: str(x.hours && x.hours[k] && x.hours[k].open, 5), close: str(x.hours && x.hours[k] && x.hours[k].close, 5)};
  return {phones: [].concat(x.phones || []).slice(0, 2).map(p => str(p, 30)), hours,
    holidays: [].concat(x.holidays || []).slice(0, 40).map(h => ({date: str(h && h.date, 10), name: str(h && h.name, 60), open: str(h && h.open, 5), close: str(h && h.close, 5)}))};
}
async function form(u, fields) {
  const r = await fetch(u, {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json'}, body: new URLSearchParams(fields).toString()}).catch(() => null);
  return r ? r.json().catch(() => ({})) : {};
}
async function load(kv, key) { const raw = await kv.get('google'); return (raw && await unseal(raw, key)) || {}; }
async function store(kv, key, v) { await kv.put('google', await seal(v, key)); }
