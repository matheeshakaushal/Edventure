#!/usr/bin/env node
/* edventure deploy folder (v1.18). Builds dist/ for the host: only the public files (the site, its photos, the admin
   and the two scripts the admin shares with the build), plus the host's header and route files. Project notes,
   docs, content files and tests stay out. It stops if the generated parts of index.html are out of date with
   content/ (fix: node tools/build.js); content warnings and errors do not stop it, so a draft with a problem still
   gets a preview (Publish blocks those).
   Usage: node tools/dist.js        Host build command: node tools/dist.js   Output folder: dist */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {build} = require('./build.js');

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'dist');
const r = build({root: ROOT, check: true});
if (r.issues.some(i => i.level === 'fatal')) { console.error('The content cannot be read:\n' + r.issues.filter(i => i.level === 'fatal').map(i => '  ' + i.message).join('\n')); process.exit(1); }
if (r.changed.length) { console.error(`Out of date with content/: ${r.changed.join(', ')}. Run node tools/build.js and commit.`); process.exit(1); }

fs.rmSync(OUT, {recursive: true, force: true});
const copy = rel => { const from = path.join(ROOT, rel); if (!fs.existsSync(from)) return; fs.cpSync(from, path.join(OUT, rel), {recursive: true}); };
['index.html', 'guides.json', 'privacy.html', 'styles.css', 'app.js', 'parallax.js', 'track.js', 'robots.txt', 'sitemap.xml', 'assets', 'admin', 'tools/content-rules.js', 'tools/site-build.js', 'tools/leads.js'].forEach(copy);
// Search engines (v1.22): every destination gets its own page at /<slug>/, links use those addresses, and an unknown
// address answers 404 with a page of its own (without 404.html, the host would answer every address with the home page).
{
  const site = require('./site-build.js'), {readContent} = require('./build.js'), content = readContent(ROOT);
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const shareImage = d => fs.existsSync(path.join(ROOT, `assets/og/${d.key}.jpg`)) ? `assets/og/${d.key}.jpg` : null;
  fs.writeFileSync(path.join(OUT, 'index.html'), site.withPaths(index, content));
  for (const [file, html] of Object.entries(site.landingPages(index, content, {shareImage}))) {
    fs.mkdirSync(path.join(OUT, path.dirname(file)), {recursive: true});
    fs.writeFileSync(path.join(OUT, file), html);
  }
  fs.writeFileSync(path.join(OUT, '404.html'), site.notFound(content));
}
// This site's own addresses: its Pages project (the host sets CF_PAGES_URL while it builds, e.g.
// https://<build>.<project>.pages.dev; the drafts preview is content-drafts.<project>.pages.dev) and the web address
// in Settings. Without the project (a build on a computer): any *.pages.dev, as before.
const project = (String(process.env.CF_PAGES_URL || '').match(/([a-z0-9-]+\.pages\.dev)\/?$/) || [])[1];
const domain = (require('../content/site.json').seo.domain || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const own = (project ? `https://${project} https://*.${project}` : 'https://*.pages.dev') + (domain ? ` https://${domain}` : '');
// The admin: never indexed, never framed by another site, scripts from this site only. The drafts preview may be
// shown in its preview frame and photos.
const csp = `default-src 'self'; img-src 'self' data: blob: ${own}; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; frame-src 'self' ${own}; frame-ancestors 'self'; base-uri 'self'; form-action 'self'`;
fs.writeFileSync(path.join(OUT, '_headers'), `/admin/*
  X-Robots-Tag: noindex, nofollow
  Content-Security-Policy: ${csp}
  X-Frame-Options: SAMEORIGIN
  Cross-Origin-Opener-Policy: same-origin
  Referrer-Policy: same-origin
  X-Content-Type-Options: nosniff
  Cache-Control: no-cache
/tools/*
  X-Robots-Tag: noindex
/assets/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/*
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: frame-ancestors 'self' ${own}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
`);
// Photos keep their names when the owner replaces one, so they are cached for a day (and refreshed in the
// background for a week), not for ever. Fonts never change, so they are cached for a year (v1.22).
// Only /api/ runs functions; everything else is served as files.
fs.writeFileSync(path.join(OUT, '_routes.json'), JSON.stringify({version: 1, include: ['/api/*'], exclude: []}, null, 2) + '\n');
const count = dir => fs.readdirSync(dir, {withFileTypes: true}).reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`dist/ ready: ${count(OUT)} files.`);
