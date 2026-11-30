// GET /api/auth/login: sends the owner to GitHub to sign in, with a one-time state to check on the way back.
import {config, missing, b64u, setCookie, STATE, json} from '../../../edge/session.js';
export async function onRequestGet({request, env}) {
  const c = config(env);
  if (missing(c).length) return json({error: 'The admin is not set up yet.'}, 503);
  const state = b64u(crypto.getRandomValues(new Uint8Array(24)));
  const back = new URL('/api/auth/callback', request.url).toString();
  const to = `${c.web}/login/oauth/authorize?client_id=${encodeURIComponent(c.clientId)}&redirect_uri=${encodeURIComponent(back)}&state=${state}&allow_signup=false`;
  return new Response(null, {status: 302, headers: {Location: to, 'Set-Cookie': setCookie(STATE, state, 600, 'Lax'), 'Cache-Control': 'no-store'}});
}
