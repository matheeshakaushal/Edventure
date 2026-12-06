#!/usr/bin/env node
/* edventure share cards (v1.22). Makes the pictures shown when a page is shared on Facebook, WhatsApp, LinkedIn or
   X (Open Graph, 1200 × 630): assets/og/edventure.jpg for the site, and assets/og/<key>.jpg for each live
   destination with a page, from its landscape (or its At a glance photo) under the brand's Midnight grade, with the
   route line from Sri Lanka. The build uses a destination's card when it exists, otherwise the site's.
   Needs Playwright (a test tool, not needed by the site or the host). Run it after adding a destination or
   changing a landscape or the logo:  node tools/share-cards.js [key ...] */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {readContent} = require('./build.js');
const {runtime, logoInline, LOGO} = require('./site-build.js');
const LOGO_AR = (([, , w, h]) => (w / h).toFixed(4))(LOGO.viewBox.split(' ').map(Number));

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'assets/og');
const only = process.argv.slice(2);
const font = f => `url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, 'assets/fonts', f)).toString('base64')})`;
const img = rel => { const f = path.join(ROOT, rel); return fs.existsSync(f) ? `data:image/${rel.endsWith('.jpg') ? 'jpeg' : 'webp'};base64,${fs.readFileSync(f).toString('base64')}` : ''; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function card({title, line, photo, small}) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Sora;font-weight:500 700;src:${font('sora-latin.woff2')}}
@font-face{font-family:Sora;font-weight:500 700;src:${font('sora-latin-ext.woff2')};unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:'DM Sans';font-weight:400 700;src:${font('dm-sans-latin.woff2')}}
html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#151D23}
:root{--ar:${LOGO_AR}}
.card{position:relative;width:1200px;height:630px;color:#FAFAF6;font-family:'DM Sans',sans-serif}
.photo{position:absolute;inset:0;background:#151D23 center/cover no-repeat}
.photo::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(21,29,35,.96) 0%,rgba(21,29,35,.86) 38%,rgba(21,29,35,.35) 72%,rgba(21,29,35,.15) 100%),linear-gradient(0deg,rgba(21,29,35,.7) 0%,transparent 45%)}
.copy{position:absolute;left:72px;top:72px;bottom:64px;width:640px;display:flex;flex-direction:column}
.word{flex:none;color:#FFFFFF;height:54px}.word .logo{display:block;height:54px;width:auto;aspect-ratio:var(--ar)}
.small{margin-top:auto;margin-left:26px;font:600 22px/1.2 'DM Sans';color:#E4F68A}
h1{margin:18px 0 14px;font:700 ${title.length > 26 ? 62 : 76}px/1.02 Sora;letter-spacing:-.045em}
p{margin:0;font:500 26px/1.35 'DM Sans';color:#E6ECE8;max-width:560px}
svg{position:absolute;left:0;top:0}
</style></head><body><div class="card">
<div class="photo" style="background-image:url('${photo}')"></div>
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none"><path d="M76 560 C 360 548, 520 380, 760 360 S 1040 220, 1130 120" stroke="rgba(250,250,246,.55)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 12"/><circle cx="76" cy="560" r="9" fill="#B8D856"/><circle cx="1130" cy="120" r="22" stroke="rgba(231,71,75,.55)" stroke-width="2"/><circle cx="1130" cy="120" r="10" fill="#E7474B"/></svg>
<div class="copy"><div class="word">${logoInline()}</div><h1>${esc(title)}</h1><p>${esc(line)}</p><div class="small">${esc(small)}</div></div>
</div></body></html>`;
}

(async () => {
  let chromium;
  try { ({chromium} = require('playwright')); } catch { console.error('This needs Playwright (npm i -D playwright).'); process.exit(1); }
  fs.mkdirSync(OUT, {recursive: true});
  const content = readContent(ROOT), data = runtime(content);
  const jobs = [];
  if (!only.length || only.includes('edventure')) jobs.push(['edventure', {title: 'Plan your study abroad journey', line: 'Honest advice for students and families in Sri Lanka: compare destinations, see the full cost in rupees, check the official rules.', photo: img('assets/scene-europe-1600w.webp'), small: 'From Sri Lanka to the world'}]);
  for (const d of data.destinations.filter(x => x.show.page && (!only.length || only.includes(x.key)))) {
    const L = d.landscape, g = d.glance;
    const photo = (d.group === 'europe' && g ? img(g.light.small) : '') || (L ? img(`assets/${L.file}-1600w.webp`) : '') || (g ? img(g.light.small) : '');
    jobs.push([d.key, {title: `Study in ${d.the}${d.name}`, line: 'How to apply, costs to plan, work rules and the official visa pages, with answers for parents.', photo, small: `From Sri Lanka to ${d.short}`}]);
  }
  const b = await chromium.launch();
  const p = await (await b.newContext({viewport: {width: 1200, height: 630}, deviceScaleFactor: 1})).newPage();
  for (const [key, c] of jobs) {
    await p.setContent(card(c), {waitUntil: 'load'});
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({path: path.join(OUT, `${key}.jpg`), type: 'jpeg', quality: 82});
    process.stdout.write(key + ' ');
  }
  await b.close();
  console.log(`\nWrote ${jobs.length} share cards to assets/og/.`);
})();
