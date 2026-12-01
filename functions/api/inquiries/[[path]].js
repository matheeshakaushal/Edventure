// /api/inquiries/...: the admin's Inquiries screen. Signed-in owner only; changes only from the admin page.
//   GET    /api/inquiries                 the inbox (newest first)          GET  /api/inquiries/export     every request as CSV
//   GET    /api/inquiries/<id>            one request                       GET  /api/inquiries/settings   where requests go (secrets hidden)
//   PATCH  /api/inquiries/<id>            status and notes                  PUT  /api/inquiries/settings   save where requests go
//   DELETE /api/inquiries/<id>            delete for good                   POST /api/inquiries/test       send a test lead to one place
//   POST   /api/inquiries/<id>/forward    send one request again to one place
import Leads from '../../../tools/leads.js';
import {session, json, fromAdmin} from '../../../edge/session.js';
import * as store from '../../../edge/inquiries.js';
const SETUP = 'The host needs a place to keep inquiries: add the INQUIRIES storage to the site’s functions (docs/hosting-setup.md, step 3b), then deploy again.';
export async function onRequest({request, env, params}) {
  if (!await session(request, env)) return json({error: 'Sign in with GitHub to continue.'}, 401);
  const m = request.method;
  if (m !== 'GET' && !fromAdmin(request)) return json({error: 'Changes can only be made from the admin.'}, 403);
  const kv = env.INQUIRIES, secret = env.SESSION_SECRET, [a, b] = [].concat(params.path || []);
  if (!kv) return m === 'GET' && !a ? json({ready: false, setup: SETUP, items: []}) : json({error: SETUP}, 503);
  const body = m === 'GET' || m === 'DELETE' ? {} : await request.json().catch(() => ({}));
  if (!a && m === 'GET') return json({ready: true, items: await store.list(kv)});
  if (a === 'export' && m === 'GET') {
    const items = (await Promise.all((await store.list(kv)).map(x => store.get(kv, x.id)))).filter(Boolean);
    return new Response(Leads.csv(items), {headers: {'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="edventure-inquiries.csv"', 'Cache-Control': 'no-store'}});
  }
  if (a === 'settings') {
    const s = await store.settings(kv, secret);
    if (m === 'GET') return json({...Leads.mask(s), problems: Leads.problems(s)});
    if (m === 'PUT') { const next = Leads.merge(s, body); await store.saveSettings(kv, secret, next); return json({...Leads.mask(next), problems: Leads.problems(next)}); }
  }
  if (a === 'test' && m === 'POST') {
    const s = await store.settings(kv, secret), ch = s.channels?.[body.channel];
    if (!ch) return json({error: 'Save this connection first.'}, 400);
    const r = {...await Leads.send(body.channel, Leads.testInquiry(), ch), at: new Date().toISOString()};
    ch.last = r; await store.saveSettings(kv, secret, s);
    return json(r);
  }
  if (!store.validId(a)) return json({error: 'Unknown request.'}, 404);
  const q = await store.get(kv, a);
  if (!q) return json({error: 'This inquiry was deleted.'}, 404);
  if (!b && m === 'GET') return json(q);
  if (!b && m === 'PATCH') {
    if (body.status && Leads.STATUSES.some(([s]) => s === body.status)) q.status = body.status;
    if (typeof body.notes === 'string') q.notes = body.notes.slice(0, 4000);
    await store.put(kv, q); return json(q);
  }
  if (!b && m === 'DELETE') { await store.remove(kv, a); return json({deleted: true}); }
  if (b === 'forward' && m === 'POST') {
    const s = await store.settings(kv, secret), ch = s.channels?.[body.channel];
    if (!ch) return json({error: 'Set up this connection first.'}, 400);
    const r = {channel: body.channel, name: (Leads.CONNECTORS.find(c => c.id === body.channel) || {}).name, ...await Leads.send(body.channel, q, ch), at: new Date().toISOString()};
    q.forwards = [...(q.forwards || []).filter(f => f.channel !== body.channel), r]; await store.put(kv, q);
    return json(q);
  }
  return json({error: 'Unknown request.'}, 404);
}
