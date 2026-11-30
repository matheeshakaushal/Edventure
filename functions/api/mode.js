// GET /api/mode: tells the admin it is online, whether the owner is signed in, and where the drafts preview is.
import {config, missing, session, json} from '../../edge/session.js';
export async function onRequestGet({request, env}) {
  const c = config(env), need = missing(c);
  if (need.length) return json({mode: 'github', setup: need}, 503);
  const s = await session(request, env);
  if (!s) return json({mode: 'github', signedIn: false}, 401);
  return json({mode: 'github', signedIn: true, user: s.l, repo: c.repo, branch: c.branch, drafts: 'content-drafts', previewUrl: c.previewUrl, until: s.e});
}
