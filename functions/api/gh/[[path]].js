// /api/gh/<path>: the admin's only way to GitHub. Signed-in owner only; this one repository only; changes only from
// the admin page. The token is added here and never reaches the browser.
import {config, session, json, fromAdmin, githubHeaders} from '../../../edge/session.js';
const METHODS = new Set(['GET', 'POST', 'PATCH', 'PUT', 'DELETE']);
export async function onRequest({request, env, params}) {
  const c = config(env), s = await session(request, env);
  if (!s) return json({error: 'Sign in with GitHub to continue.'}, 401);
  if (!METHODS.has(request.method)) return json({error: 'Not allowed.'}, 405);
  if (request.method !== 'GET' && !fromAdmin(request)) return json({error: 'Changes can only be made from the admin.'}, 403);
  const parts = [].concat(params.path || []);
  const path = parts.join('/'), prefix = `repos/${c.repo}/`.toLowerCase();
  if (parts.some(p => p === '..' || p === '.' || p === '') || !path.toLowerCase().startsWith(prefix)) return json({error: 'Only the site’s own repository can be reached.'}, 403);
  const url = new URL(request.url);
  const upstream = await fetch(`${c.api}/${path}${url.search}`, {
    method: request.method,
    headers: {...githubHeaders(s.t), ...(request.method === 'GET' ? {} : {'Content-Type': 'application/json'})},
    body: request.method === 'GET' ? undefined : await request.text()
  });
  return new Response(upstream.status === 204 ? null : await upstream.text(), {status: upstream.status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}});
}
