#!/usr/bin/env node
/* edventure build (v1.18). No npm packages; Node 20 or later.
   Reads content/ (the single source of truth), checks it with tools/content-rules.js, and writes the generated
   parts of the site (made by tools/site-build.js, shared with the hosted admin). The generated files are committed, so the site still runs with no build step.
     index.html  the hero scenes, the site data (#site-data), the meta description, the footer's destination
                 links, section text (data-c) and hidden sections (data-c-off)
     robots.txt  and sitemap.xml (only once a domain is set in content/site.json)
   Usage:  node tools/build.js            build (refuses only on content it cannot read)
           node tools/build.js --check    exit 1 if content has errors or the generated files are out of date
           node tools/build.js --quiet    print only problems */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const rules = require('./content-rules.js');
const site = require('./site-build.js');

const ROOT = path.resolve(__dirname, '..');

function readJSON(file) { return JSON.parse(fs.readFileSync(file, 'utf8')); }
function readContent(root = ROOT) {
  const dir = path.join(root, 'content');
  const destinations = fs.readdirSync(path.join(dir, 'destinations')).filter(f => f.endsWith('.json')).sort()
    .map(f => readJSON(path.join(dir, 'destinations', f)));
  return {
    schema: readJSON(path.join(dir, 'schema.json')), site: readJSON(path.join(dir, 'site.json')),
    faq: readJSON(path.join(dir, 'faq.json')), tools: readJSON(path.join(dir, 'tools.json')),
    stories: readJSON(path.join(dir, 'stories.json')), destinations
  };
}

function outputs(root, content) {
  const out = site.outputs(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), content);
  return Object.entries(out).filter(([, text]) => text != null).map(([name, text]) => [path.join(root, name), text]);
}

function build({root = ROOT, check = false, today, content} = {}) {
  content ||= readContent(root);
  const issues = rules.validate(content, {today, fileExists: f => fs.existsSync(path.join(root, f))});
  const fatal = issues.filter(i => i.level === 'fatal');
  if (fatal.length) return {ok: false, issues, changed: [], written: false};
  const changed = [];
  for (const [file, text] of outputs(root, content)) {
    const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (old !== text) { changed.push(path.relative(root, file)); if (!check) fs.writeFileSync(file, text); }
  }
  const errors = issues.filter(i => i.level === 'error');
  return {ok: check ? !errors.length && !changed.length : true, issues, changed, written: !check};
}

if (require.main === module) {
  const args = process.argv.slice(2), check = args.includes('--check'), quiet = args.includes('--quiet'), all = args.includes('--all');
  let r;
  try { r = build({check}); } catch (e) { console.error('Build failed: ' + e.message); process.exit(1); }
  // Destinations visitors can't see yet (drafts, paused) list what they need before going live only with --all;
  // otherwise one line says how many there are.
  // Likewise, official links and typical facts not yet checked by the owner are summed up in one line.
  const later = r.issues.filter(i => i.beforeLive), unchecked = r.issues.filter(i => i.toCheck);
  for (const i of r.issues) if ((!quiet || i.level !== 'warning') && (all || !(i.beforeLive || i.toCheck))) console.log(`${i.level.toUpperCase().padEnd(7)} ${[i.area, i.item].filter(Boolean).join(' › ')}: ${i.message}`);
  const count = list => new Set(list.map(i => i.item)).size;
  if (later.length && !all && !quiet) console.log(`NOTE    ${count(later)} hidden destination${count(later) > 1 ? 's have' : ' has'} things to do before going live (shown in the admin, or with --all).`);
  if (unchecked.length && !all && !quiet) console.log(`NOTE    ${count(unchecked)} destination${count(unchecked) > 1 ? 's have' : ' has'} official links or typical facts not checked yet: check them before the site goes public (shown in the admin, or with --all).`);
  if (!r.issues.some(i => i.level === 'fatal')) {
    if (check) console.log(r.changed.length ? `Out of date: ${r.changed.join(', ')} (run node tools/build.js)` : 'Generated files are up to date.');
    else if (!quiet) console.log(r.changed.length ? `Wrote ${r.changed.join(', ')}` : 'Nothing to change.');
  }
  process.exit(r.ok ? 0 : 1);
}
module.exports = {build, readContent, runtime: site.runtime, renderIndex: site.renderIndex, metaDescription: site.metaDescription};
