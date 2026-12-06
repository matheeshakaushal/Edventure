#!/usr/bin/env node
/* edventure admin demo (v1.19). Builds demo/: the admin, working entirely in the browser with the site's real
   content, for trying everything without GitHub or a host (tools/demo/). The admin is the main page; preview.html
   shows the website with the demo's drafts. Nothing in the demo reaches the repository or the website.
   Usage: node tools/demo.js        Output: demo/ (not committed) */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {build, readContent} = require('./build.js');

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'demo');
const r = build({root: ROOT, check: true});
if (r.changed.length || r.issues.some(i => i.level === 'fatal')) { console.error('Run node tools/build.js first: the site is out of date with content/.'); process.exit(1); }

fs.rmSync(OUT, {recursive: true, force: true});
const copy = (from, to = from) => fs.cpSync(path.join(ROOT, from), path.join(OUT, to), {recursive: true});
['styles.css', 'app.js', 'parallax.js', 'track.js', 'privacy.html', 'assets', 'tools/content-rules.js', 'tools/site-build.js', 'tools/leads.js'].forEach(f => copy(f));
['admin.css', 'admin.js', 'theme.js', 'images.js'].forEach(f => copy(`admin/${f}`));
['demo.js', 'demo-store.js', 'preview-loader.js'].forEach(f => copy(`tools/demo/${f}`, `admin/${f}`));

// The site's content, its photo list and its index.html, for the demo to start from.
const content = readContent(ROOT);
const walk = dir => fs.readdirSync(path.join(ROOT, dir), {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const version = require('node:crypto').createHash('sha1').update(JSON.stringify(content) + index).digest('hex').slice(0, 12);
fs.writeFileSync(path.join(OUT, 'admin/demo-content.js'), `/* The website's content when this demo was built (tools/demo.js). */\nself.EDV_DEMO = ${JSON.stringify({version, content, assets: walk('assets'), index}).replace(/<\//g, '<\\/')};\n`);

// The admin as the main page, with paths from the demo's root.
let page = fs.readFileSync(path.join(ROOT, 'admin/index.html'), 'utf8');
const swaps = [
  ['<title>edventure admin</title>', '<title>edventure admin demo</title>'],
  ['href="../styles.css"', 'href="styles.css"'], ['href="admin.css"', 'href="admin/admin.css"'], ['src="theme.js"', 'src="admin/theme.js"'],
  ['href="../assets/logo/edventure-mark.svg"', 'href="assets/logo/edventure-mark.svg"'],
  ['<span class="adm-tag">admin</span>', '<span class="adm-tag">admin demo</span>'],
  ['href="../" target="_blank"', 'href="preview.html" target="_blank"'],
  ['src="../tools/content-rules.js"', 'src="tools/content-rules.js"'], ['src="../tools/site-build.js"', 'src="tools/site-build.js"'], ['src="../tools/leads.js"', 'src="tools/leads.js"'],
  ['<script src="images.js"></script>', '<script src="admin/images.js"></script>'],
  ['<script src="hosted.js"></script>', '<script src="admin/demo-content.js"></script>\n<script src="admin/demo-store.js"></script>\n<script src="admin/demo.js"></script>'],
  ['<script src="admin.js"></script>', '<script src="admin/admin.js"></script>']
];
for (const [a, b] of swaps) { if (!page.includes(a)) { console.error('admin/index.html changed: cannot find ' + a); process.exit(1); } page = page.replace(a, b); }
// Dark tokens also follow the system setting when the page loads before its theme script runs.
const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8'), dark = css.match(/\[data-theme=dark\]\{([^}]*)\}/)[1];
page = page.replace('<link rel="stylesheet" href="admin/admin.css">', `<link rel="stylesheet" href="admin/admin.css">\n<style>@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${dark.replace(/\s+/g, ' ').trim()}}}</style>`);
fs.writeFileSync(path.join(OUT, 'index.html'), page);
fs.writeFileSync(path.join(OUT, 'preview.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>edventure preview</title>
<style>body{margin:0;background:#FAFAF6;color:#252B31;font:16px/1.5 system-ui,sans-serif}p{padding:24px}</style>
</head>
<body>
<p>Building the preview…</p>
<script src="tools/content-rules.js"></script>
<script src="tools/site-build.js"></script>
<script src="admin/demo-content.js"></script>
<script src="tools/leads.js"></script>
<script src="admin/demo-store.js"></script>
<script src="admin/preview-loader.js"></script>
</body>
</html>
`);
const count = dir => fs.readdirSync(dir, {withFileTypes: true}).reduce((n, e) => n + (e.isDirectory() ? count(path.join(dir, e.name)) : 1), 0);
console.log(`demo/ ready: ${count(OUT)} files. Serve it (for example python3 -m http.server -d demo) and open index.html.`);
