#!/usr/bin/env node
/* edventure logo (v1.23). The owner's logo, everywhere the brand name appears:
     node tools/logo.js <logo.svg>
   Reads a logo SVG with black lettering and the two coloured marks (the lime and red corners), and writes:
   - LOGO in tools/site-build.js: the inline logo used by index.html (header, footer, page loader), privacy.html,
     404.html, the admin and the share cards. Its lettering takes the colour of the text around it (currentColor):
     black on light backgrounds, white on dark ones, so one logo is both the black and the white version;
   - --logo-ar in styles.css (its width over its height);
   - assets/logo/edventure-logo.svg (black lettering) and edventure-logo-white.svg (white lettering), as files;
   - assets/logo/edventure-mark.svg: the two marks alone, the site's icon in browser tabs;
   - assets/logo/edventure-logo.png: 1,200 px wide, for search engines (structured data).
   Then run node tools/build.js and node tools/share-cards.js. Needs Playwright (a test tool, not needed by the site).
   The first logo (6 December 2026) was traced from the owner's PNG; run this again with the designer's SVG. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..'), OUT = path.join(ROOT, 'assets/logo');
const file = process.argv[2];
if (!file || !fs.existsSync(file)) { console.error('Usage: node tools/logo.js <logo.svg>'); process.exit(1); }

// The lettering is any near-black fill, or no fill at all (SVG's default is black).
function dark(c) {
  c = String(c).trim().toLowerCase();
  if (c === 'black') return true;
  let m = c.match(/^#([0-9a-f]{3})$/); if (m) c = '#' + m[1].split('').map(x => x + x).join('');
  m = c.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/) || c.match(/^rgb\(\s*(\d+)\D+(\d+)\D+(\d+)/);
  if (!m) return false;
  const [r, g, b] = m.slice(1, 4).map(x => (x.length === 2 && /[a-f]/.test(x)) || c.startsWith('#') ? parseInt(x, 16) : +x);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}
let src = fs.readFileSync(file, 'utf8')
  .replace(/<\?xml[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[\s\S]*?>/gi, '').replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(metadata|title|desc)\b[\s\S]*?<\/\1>/gi, '').replace(/<script\b[\s\S]*?<\/script>/gi, '');
const root = src.match(/<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i);
if (!root) { console.error('Not an SVG file.'); process.exit(1); }
const attr = n => (root[1].match(new RegExp(`\\b${n}="([^"]*)"`)) || [])[1];
const viewBox = attr('viewBox') || `0 0 ${parseFloat(attr('width'))} ${parseFloat(attr('height'))}`;
const [, , vw, vh] = viewBox.split(/[\s,]+/).map(Number);
if (!(vw > 0 && vh > 0)) { console.error('The logo needs a viewBox or a width and height.'); process.exit(1); }
const body = '<g fill="currentColor">' + root[2].trim()
  .replace(/\bfill="([^"]+)"/g, (m, c) => dark(c) ? 'fill="currentColor"' : m)
  .replace(/\bfill\s*:\s*([^;"}]+)/g, (m, c) => dark(c) ? 'fill:currentColor' : m)
  .replace(/\bstroke="([^"]+)"/g, (m, c) => dark(c) ? 'stroke="currentColor"' : m)
  .replace(/\s{2,}/g, ' ').replace(/>\s+</g, '><') + '</g>';
const LOGO = {viewBox: viewBox.split(/[\s,]+/).join(' '), body};
const svgFile = ink => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO.viewBox}" color="${ink}" role="img" aria-label="edventure"><title>edventure</title>${body}</svg>\n`;

fs.mkdirSync(OUT, {recursive: true});
fs.writeFileSync(path.join(OUT, 'edventure-logo.svg'), svgFile('#000000'));
fs.writeFileSync(path.join(OUT, 'edventure-logo-white.svg'), svgFile('#FFFFFF'));

// The inline logo in the shared site build, between its markers.
const sb = path.join(ROOT, 'tools/site-build.js'), sbText = fs.readFileSync(sb, 'utf8');
const marked = /\/\* logo:start \*\/[\s\S]*?\/\* logo:end \*\//;
if (!marked.test(sbText)) { console.error('tools/site-build.js has no logo markers.'); process.exit(1); }
fs.writeFileSync(sb, sbText.replace(marked, () => `/* logo:start */ const LOGO = ${JSON.stringify(LOGO)}; /* logo:end */`));
const css = path.join(ROOT, 'styles.css');
fs.writeFileSync(css, fs.readFileSync(css, 'utf8').replace(/--logo-ar:[\d.]+/, `--logo-ar:${(vw / vh).toFixed(4)}`));

(async () => {
  let chromium;
  try { ({chromium} = require('playwright')); } catch { console.error('The mark and the PNG need Playwright (npm i -D playwright).'); process.exit(1); }
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1200, height: Math.round(1200 * vh / vw)}});
  await p.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svgFile('#000000').replace('<svg ', '<svg width="1200" ')}</body></html>`);
  await p.screenshot({path: path.join(OUT, 'edventure-logo.png'), omitBackground: true});
  // The two marks alone: everything in the lettering's colour is taken out, and the rest is framed in a square.
  const mark = await p.evaluate(() => {
    const svg = document.querySelector('svg'); svg.setAttribute('color', 'rgb(1, 2, 3)');
    svg.querySelectorAll('path,rect,circle,ellipse,polygon,polyline,line,text').forEach(e => {
      const cs = getComputedStyle(e); if (cs.fill === 'rgb(1, 2, 3)' || (cs.fill === 'none' && cs.stroke === 'rgb(1, 2, 3)')) e.remove();
    });
    const bb = svg.getBBox(), s = Math.max(bb.width, bb.height) * 1.12;
    return {box: [bb.x + bb.width / 2 - s / 2, bb.y + bb.height / 2 - s / 2, s, s].map(v => +v.toFixed(1)), inner: svg.innerHTML.replace(/<title>[\s\S]*?<\/title>/, '')};
  });
  fs.writeFileSync(path.join(OUT, 'edventure-mark.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.box.join(' ')}">${mark.inner}</svg>\n`);
  await b.close();
  console.log(`Logo written: ${LOGO.viewBox} (${(vw / vh).toFixed(2)}:1), ${Math.round(body.length / 1024)} KB inline. Next: node tools/build.js && node tools/share-cards.js`);
})();
