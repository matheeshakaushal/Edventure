// POST /api/auth/logout: ends the session on this browser.
import {fromAdmin, setCookie, json, COOKIE} from '../../../edge/session.js';
export async function onRequestPost({request}) {
  if (!fromAdmin(request)) return json({error: 'Signing out can only be done from the admin.'}, 403);
  return new Response(null, {status: 204, headers: {'Set-Cookie': setCookie(COOKIE, '', 0), 'Cache-Control': 'no-store'}});
}
