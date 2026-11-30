// GET /api/auth/callback: GitHub sends the owner back here. Checks the state, gets a token, and lets in only
// ADMIN_GITHUB_LOGIN, and only if that account can change the site's repository. Anyone else is turned away
// without a session.
import {config, missing, cookies, seal, setCookie, githubHeaders, COOKIE, STATE, HOURS} from '../../../edge/session.js';
const back = (request, why, extra = []) => {
  const h = new Headers({Location: new URL(`/admin/${why ? '#signin=' + why : ''}`, request.url).toString(), 'Cache-Control': 'no-store'});
  h.append('Set-Cookie', setCookie(STATE, '', 0, 'Lax'));
  for (const c of extra) h.append('Set-Cookie', c);
  return new Response(null, {status: 302, headers: h});
};
export async function onRequestGet({request, env}) {
  const c = config(env), url = new URL(request.url);
  if (missing(c).length) return back(request, 'setup');
  const state = url.searchParams.get('state'), code = url.searchParams.get('code');
  if (!state || !code || cookies(request)[STATE] !== state) return back(request, 'expired');
  const res = await fetch(`${c.web}/login/oauth/access_token`, {method: 'POST', headers: {Accept: 'application/json', 'Content-Type': 'application/json'},
    body: JSON.stringify({client_id: c.clientId, client_secret: c.clientSecret, code, redirect_uri: new URL('/api/auth/callback', request.url).toString()})});
  const tok = await res.json().catch(() => ({}));
  if (!tok.access_token) return back(request, 'github');
  const user = await (await fetch(`${c.api}/user`, {headers: githubHeaders(tok.access_token)})).json().catch(() => ({}));
  if (!user.login || user.login.toLowerCase() !== c.owner) return back(request, 'not-owner');
  const repo = await fetch(`${c.api}/repos/${c.repo}`, {headers: githubHeaders(tok.access_token)});
  const info = repo.ok ? await repo.json() : {};
  if (!info.permissions || !info.permissions.push) return back(request, 'no-access');
  const life = Math.min(HOURS * 3600, Number(tok.expires_in) || HOURS * 3600);
  const sealed = await seal({t: tok.access_token, l: user.login, e: Date.now() + life * 1000}, c.secret);
  return back(request, '', [setCookie(COOKIE, sealed, life)]);
}
