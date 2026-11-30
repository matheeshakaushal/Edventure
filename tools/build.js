#!/usr/bin/env node
/* edventure build (v1.18). No npm packages; Node 20 or later.
   Reads content/ (the single source of truth), checks it with tools/content-rules.js, and writes the generated
   parts of the site. The generated files are committed, so the site still runs with no build step.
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

const ROOT = path.resolve(__dirname, '..');
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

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

/* ---------- Hero scenes (markup identical to the hand-written v1.17 hero) ---------- */
function sceneStyle(d) {
  const h = d.hero, l = h.landscape, v = [];
  if (l.placeholder) v.push(`--ph-day:${l.placeholder}`);
  if (l.night && l.placeholderNight) v.push(`--ph-night:${l.placeholderNight}`);
  if (h.mobileFocus) v.push(`--scene-mobile:${h.mobileFocus}`);
  if (h.accent) v.push(`--scene-accent:${h.accent}`);
  return v.length ? ` style="${esc(v.join(';'))}"` : '';
}
function scene(d, first) {
  const h = d.hero, l = h.landscape, s = h.students, k = d.key;
  const load = first ? 'fetchpriority="high" decoding="async"' : 'loading="lazy" decoding="async"';
  const img = `<img src="assets/${l.file}-1600w.webp" srcset="assets/${l.file}-1600w.webp 1600w, assets/${l.file}-2048w.webp 2048w" sizes="100vw" width="${l.w}" height="${l.h}" alt="${esc(l.alt)}" ${load}>`;
  const land = l.night
    ? `<picture class="scene-landscape">
            <source data-dark media="not all" srcset="assets/${l.night}-1600w.webp 1600w, assets/${l.night}-2048w.webp 2048w" sizes="100vw">
            ${img}
          </picture>`
    : `<div class="scene-landscape">${img}</div>`;
  const second = h.secondary.type === 'link'
    ? `<a class="button scene-secondary" href="${esc(h.secondary.href)}">${esc(h.secondary.label)}</a>`
    : `<button class="button scene-secondary" type="button" data-tool="${h.secondary.tool}">${esc(h.secondary.label)}</button>`;
  return `        <article class="destination-scene" id="scene-panel-${k}" data-destination="${k}"${first ? ' data-load="true"' : ''} aria-labelledby="scene-${k}"${sceneStyle(d)}>
          ${land}
          <div class="scene-masthead">
            <h2 class="scene-title" id="scene-${k}">${esc(h.title)}</h2>
            <p class="scene-city">${esc(h.cityLine)}</p>
            <p class="scene-summary">${esc(h.summary)}</p>
          </div>
          <div class="scene-students"><img src="assets/${s.file}.webp" srcset="assets/${s.file}.webp ${s.w}w, assets/${s.file}-${s.large || 1536}w.webp ${s.large || 1536}w" sizes="(max-width: 680px) 112vw, min(121.1svh, 1133px, 112vw)" width="${s.w}" height="${s.h}" alt="${esc(s.alt)}" ${first ? 'decoding="async"' : 'loading="lazy" decoding="async"'}></div>
          <div class="scene-shade" aria-hidden="true"></div>
          <div class="scene-copy">
            <div class="actions"><a class="button scene-primary" href="#country/${k}">Explore destination</a>${second}</div>
          </div>
        </article>
`;
}

/* ---------- Site data for app.js ---------- */
function runtime(content) {
  const all = content.destinations;
  const europe = all.find(d => d.key === 'europe');
  const dest = d => {
    const landscape = d.hero?.landscape || d.pageHeader || (rules.isEuropean(d) ? (europe?.hero?.landscape || europe?.pageHeader) : null) || null;
    const f = d.facts;
    return {
      key: d.key, kind: d.kind, group: d.group, name: d.name, short: d.short, the: d.article ? d.article + ' ' : '',
      show: d.show, desc: d.menuQuestion, intro: d.intro, cities: d.cities.join(' · '),
      currency: d.currency.label, currencyCode: d.currency.code, life: d.askBeforeApply, visa: d.visa,
      official: d.official.map(({label, url, kind}) => ({label, url, kind})),
      facts: {ug: f.ug.text, pg: f.pg.text, intakes: f.intakes.text, ugShort: f.ug.short, pgShort: f.pg.short, ugY: f.ug.years, pgY: f.pg.years, main: f.intakes.main, some: f.intakes.some},
      page: d.page || {}, landscape: landscape && {file: landscape.file, night: landscape.night || null, w: landscape.w, h: landscape.h},
      glance: d.glance && d.glance.light && d.glance.dark ? d.glance : null, gallery: d.gallery, seoTitle: d.seo.title
    };
  };
  const live = rules.live(content);
  // European countries follow Europe in every list, in their own order.
  const ordered = live.filter(d => !rules.isEuropean(d)).flatMap(d => d.key === 'europe' ? [d, ...live.filter(rules.isEuropean)] : [d]);
  if (!live.some(d => d.key === 'europe')) ordered.push(...live.filter(rules.isEuropean));
  const st = content.stories, sec = content.site.sections;
  return {
    v: 1,
    seoTitle: content.site.seo.title,
    contact: content.site.contact,
    destinations: ordered.map(dest),
    paused: all.filter(d => d.status === 'paused').map(d => ({key: d.key, name: d.name, the: d.article ? d.article + ' ' : ''})),
    off: Object.keys(sec).filter(id => sec[id].show === false),
    paths: content.site.paths, how: content.site.how, parents: content.site.parents,
    faq: content.faq, tools: content.tools,
    stories: {showSamples: st.showSamples, real: st.real.filter(s => s.consent && s.name && s.quote), samples: st.samples}
  };
}

/* ---------- Text pieces ---------- */
const list = names => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
function metaDescription(content) {
  const names = rules.live(content).filter(d => !rules.isEuropean(d) && d.show.page).map(d => `${d.article ? d.article + ' ' : ''}${d.short}`);
  return content.site.seo.description.replace('{destinations}', list(names));
}
function footerLinks(data) {
  return data.destinations.filter(d => d.show.menu).map(d => `<a href="#country/${d.key}">${esc(d.name)}</a>`).join('');
}
function sectionText(sec, part) {
  if (part === 'heading') return sec.accent ? `${esc(sec.heading)} <span class="accent">${esc(sec.accent)}</span>` : esc(sec.heading);
  return esc(sec[part] || '');
}

/* ---------- Writing index.html ---------- */
function between(html, name, inner) {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error(`index.html is missing the build:${name} markers`);
  return html.replace(re, (m, a, b) => a + inner + b);
}
function renderIndex(html, content) {
  const data = runtime(content);
  const scenes = rules.heroScenes(content);
  html = between(html, 'hero', '\n' + scenes.map((d, i) => scene(d, i === 0)).join('') + '        ');
  // "</" never appears inside the JSON, so it cannot close the script element early.
  html = between(html, 'data', `\n<script type="application/json" id="site-data">${JSON.stringify(data).replace(/<\//g, '<\\/')}</script>\n`);
  html = between(html, 'footer-destinations', footerLinks(data));
  html = html.replace(/(<meta name="description" content=")[^"]*(")/, (m, a, b) => a + esc(metaDescription(content)) + b);
  html = html.replace(/(<title>)[^<]*(<\/title>)/, (m, a, b) => a + esc(content.site.seo.title) + b);
  const sec = content.site.sections;
  html = html.replace(/(<(p|h2)\b[^>]*\bdata-c="(\w+)\.(eyebrow|heading|lede)"[^>]*>)([\s\S]*?)(<\/\2>)/g,
    (m, open, tag, id, part, inner, close) => sec[id] ? open + sectionText(sec[id], part) + close : m);
  html = html.replace(/(<(?:section|a|li)\b[^>]*\bdata-c-off="(\w+)")(?: data-off)?/g,
    (m, open, id) => open + (sec[id] && sec[id].show === false ? ' data-off' : ''));
  return html;
}
function robots(content) {
  const domain = content.site.seo.domain;
  return `User-agent: *\nDisallow: /admin/\nDisallow: /content/\nDisallow: /tools/\n${domain ? `Sitemap: https://${domain}/sitemap.xml\n` : ''}`;
}
function sitemap(content) {
  const domain = content.site.seo.domain;
  return domain ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://${domain}/</loc></url>\n</urlset>\n` : null;
}

function outputs(root, content) {
  const index = path.join(root, 'index.html');
  const out = [[index, renderIndex(fs.readFileSync(index, 'utf8'), content)], [path.join(root, 'robots.txt'), robots(content)]];
  const map = sitemap(content);
  if (map) out.push([path.join(root, 'sitemap.xml'), map]);
  return out;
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
  const args = process.argv.slice(2), check = args.includes('--check'), quiet = args.includes('--quiet');
  let r;
  try { r = build({check}); } catch (e) { console.error('Build failed: ' + e.message); process.exit(1); }
  for (const i of r.issues) if (!quiet || i.level !== 'warning') console.log(`${i.level.toUpperCase().padEnd(7)} ${[i.area, i.item].filter(Boolean).join(' › ')}: ${i.message}`);
  if (!r.issues.some(i => i.level === 'fatal')) {
    if (check) console.log(r.changed.length ? `Out of date: ${r.changed.join(', ')} (run node tools/build.js)` : 'Generated files are up to date.');
    else if (!quiet) console.log(r.changed.length ? `Wrote ${r.changed.join(', ')}` : 'Nothing to change.');
  }
  process.exit(r.ok ? 0 : 1);
}
module.exports = {build, readContent, runtime, renderIndex, metaDescription};
