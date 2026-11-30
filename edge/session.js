/* edventure admin online (v1.18): sign-in session, shared by the functions in functions/api/.
   The owner signs in with GitHub (a GitHub App installed only on the site's repository). The GitHub token never
   reaches the browser: it lives in an encrypted, HttpOnly cookie (AES-GCM, key from SESSION_SECRET), and
   functions/api/gh/ adds it to requests for this one repository. Only ADMIN_GITHUB_LOGIN may sign in.
   Settings (the host's environment variables; secrets marked *):
     GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET*   the GitHub App's sign-in details
     GITHUB_REPO                               owner/name of the site's repository
     ADMIN_GITHUB_LOGIN                        the one GitHub account allowed in
     SESSION_SECRET*                           at least 32 random characters
     PREVIEW_URL                               the drafts preview, e.g. https://content-drafts.<project>.pages.dev
     PRODUCTION_BRANCH                         optional, default main
     GITHUB_API, GITHUB_WEB                    optional, only for tests */
const enc = new TextEncoder(), dec = new TextDecoder();
export const COOKIE = '__Host-edv-session', STATE = '__Host-edv-state';
export const HOURS = 8;
export const b64u = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function key(secret) {
  return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', enc.encode(secret)), 'AES-GCM', false, ['encrypt', 'decrypt']);
}
export async function seal(obj, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return `${b64u(iv)}.${b64u(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, await key(secret), enc.encode(JSON.stringify(obj))))}`;
}
export async function unseal(str, secret) {
  try {
    const [iv, data] = str.split('.');
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64u(iv)}, await key(secret), unb64u(data))));
  } catch { return null; }
}
export function config(env) {
  return {
    clientId: env.GITHUB_CLIENT_ID || '', clientSecret: env.GITHUB_CLIENT_SECRET || '', repo: env.GITHUB_REPO || '',
    owner: (env.ADMIN_GITHUB_LOGIN || '').toLowerCase(), secret: env.SESSION_SECRET || '', previewUrl: env.PREVIEW_URL || '',
    branch: env.PRODUCTION_BRANCH || 'main', api: env.GITHUB_API || 'https://api.github.com', web: env.GITHUB_WEB || 'https://github.com'
  };
}
// Settings the host is missing, in plain words (the admin shows them on its setup screen).
export function missing(c) {
  const out = [];
  if (!c.clientId || !c.clientSecret) out.push('GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET (the GitHub App’s sign-in details)');
  if (!/^[\w.-]+\/[\w.-]+$/.test(c.repo)) out.push('GITHUB_REPO (owner/name of the site’s repository)');
  if (!c.owner) out.push('ADMIN_GITHUB_LOGIN (the GitHub account allowed to sign in)');
  if (c.secret.length < 32) out.push('SESSION_SECRET (at least 32 random characters)');
  return out;
}
export function cookies(request) {
  return Object.fromEntries((request.headers.get('Cookie') || '').split(/;\s*/).filter(Boolean).map(p => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));
}
export const setCookie = (name, value, maxAge, sameSite = 'Strict') => `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=${sameSite}; Max-Age=${maxAge}`;
export async function session(request, env) {
  const c = config(env), raw = cookies(request)[COOKIE];
  if (!raw || missing(c).length) return null;
  const s = await unseal(raw, c.secret);
  return s && s.e > Date.now() && (s.l || '').toLowerCase() === c.owner ? s : null;
}
export const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), {status, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers}});
// Changes come only from the admin page itself: a custom header (which another site cannot send without a preflight
// these functions never answer) and, when the browser sends one, an Origin on this same site.
export function fromAdmin(request) {
  const origin = request.headers.get('Origin');
  return request.headers.get('X-Edv-Admin') === '1' && (!origin || new URL(origin).host === new URL(request.url).host);
}
export function githubHeaders(token) {
  return {Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'edventure-admin'};
}
