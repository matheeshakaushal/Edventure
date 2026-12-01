// POST /api/inquiry: the booking form sends a consultation request here (when collection is switched on in the admin).
// Anyone may send one; it is checked, kept for the admin's Inquiries screen, and forwarded where the owner chose.
import Leads from '../../tools/leads.js';
import {json} from '../../edge/session.js';
import * as store from '../../edge/inquiries.js';
export async function onRequestPost(context) {
  const {request, env} = context;
  const kv = env.INQUIRIES;
  if (!kv) return json({error: 'Online booking is not set up on this site yet.'}, 503);
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({error: 'Requests come from this site’s own form.'}, 403);
  const text = await request.text();
  if (text.length > 8000) return json({error: 'The request is too large.'}, 413);
  let body; try { body = JSON.parse(text); } catch { return json({error: 'The request could not be read.'}, 400); }
  if (await store.limited(kv, request)) return json({error: 'Too many requests from here. Try again in a few minutes.'}, 429);
  const r = Leads.normalize(body);
  if (r.spam) return json({ok: true});
  if (r.error) return json({error: r.error, field: r.field}, 400);
  const q = r.inquiry; q.id = store.newId(Date.now());
  await store.put(kv, q);
  // Forward after answering the visitor; the results are kept with the request.
  const work = (async () => {
    const settings = env.SESSION_SECRET ? await store.settings(kv, env.SESSION_SECRET) : {channels: {}};
    const results = await Leads.forward(q, settings);
    if (results.length) { q.forwards = results; await store.put(kv, q); }
  })().catch(() => {});
  if (context.waitUntil) context.waitUntil(work); else await work;
  return json({ok: true});
}
