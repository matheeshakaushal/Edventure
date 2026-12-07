#!/usr/bin/env node
/* edventure: install a folder of photos as the site's built-in (default) photos (v1.20).
   For photos the owner sends Claude Code in one go (the upload page or a GitHub branch), instead of adding them one
   by one in the admin. Each photo goes through the same checks and files as the admin's (tools/images.py), and its
   destination's file in content/ is updated the way the admin updates it. The admin then shows them as the current
   photos, and the owner can replace any of them there later.

   A photo's slot comes from its file name, as on the admin's Photos screen: lf-us-1, dest-de-light, scene-jp,
   students-jp, page-de, menu-jp, menu-jp-night (anything around the name is ignored: "12 · lf-us-1 (2).png" is lf-us-1).
   - Campus, landscape and page header photos are 16:9. A 3:2 photo (as ChatGPT makes them) is cropped to 16:9 around
     its middle, which the prompts keep clear (docs/image-prompts-chatgpt.md).
   - A photo narrower than its slot needs is refused, unless --enlarge is given: then it is enlarged to the minimum
     width (Lanczos with a light unsharp mask). An upscaler made for photos does better; the summary lists every
     enlarged photo.
   - A destination's existing hero images are never replaced, unless --replace-hero=<key> names it (CLAUDE.md:
     hero images change only when the owner asks). Europe's hero images are locked.
   - People size: --heads=<file.json> gives each photo's measured head size, {"lf-us-1": 0.31, ...}: a head (top of
     the hair to the chin) as a share of the photo's height (campus 16:9 and At a glance photos) or of the cut-out's
     width (hero cut-outs), as the admin's measuring window does. Photos without one get the admin's starting value
     and are listed under "Measure in the admin".
   - Campus photos without a description get the admin's starting one.

   Usage: node tools/install-photos.js <folder> [--heads=heads.json] [--enlarge] [--replace-hero=<key>] [--dry-run]
   Then: node tools/build.js --check and node test-logic.js. Needs Python 3 with Pillow, like the admin. */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {build} = require('./build.js');
const rules = require('./content-rules.js');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = n => (args.find(a => a.startsWith(`--${n}=`)) || '').split('=')[1] || '';
const dir = args.find(a => !a.startsWith('--')), dry = args.includes('--dry-run'), enlarge = args.includes('--enlarge');
const replaceHero = opt('replace-hero'), heads = opt('heads') ? JSON.parse(fs.readFileSync(opt('heads'), 'utf8')) : {};
if (!dir || !fs.statSync(dir, {throwIfNoEntry: false})?.isDirectory()) { console.error('Usage: node tools/install-photos.js <folder> [--heads=heads.json] [--enlarge] [--replace-hero=<key>] [--dry-run]'); process.exit(1); }

// The admin's starting descriptions for campus photos (BULK_ALT in admin/admin.js).
const ALT = {1: () => 'Students walking and talking on campus', 2: () => 'A small group studying together at a table', 3: d => `Two students in a street in ${d.cities?.[0] || d.name}`};
const theName = d => `${d.article ? d.article + ' ' : ''}${d.name}`;
const heroBlank = d => ({title: d.name, cityLine: '', summary: '', landscape: null, students: null, mobileFocus: '50%', accent: '', secondary: {type: 'tool', tool: 'path', label: 'Find my study path'}});
// Slot -> what tools/images.py calls it, the shape it needs (0: any), and the narrowest photo it takes.
function slotOf(file) {
  const n = file.toLowerCase().replace(/\.(png|jpe?g|webp)$/, '').replace(/[\s_]+/g, '-');
  const sec = n.match(/(?<![a-z0-9])((life|family)-([a-z]{2,12})-(light|dark))(?![a-z0-9])/);
  if (sec) return {slot: sec[1], key: sec[3], kind: `${sec[2]}-${sec[4]}`, ratio: 0, min: 2000};
  // Decision 52: the Destinations menu's photo, by day (menu-jp) and at night (menu-jp-night), portrait 2:3.
  const menu = n.match(/(?<![a-z0-9])(menu-([a-z]{2,12})(-night)?)(?![a-z0-9])/);
  if (menu) return {slot: menu[1], key: menu[2], kind: menu[3] ? 'menu-dark' : 'menu-light', ratio: 0, min: 1024};
  // v1.24: night versions of a hero landscape (scene-jp-night) and of a European page header (page-de-night).
  const night = n.match(/(?<![a-z0-9])((scene|page)-([a-z]{2,12})-night)(?![a-z0-9])/);
  if (night) return {slot: night[1], key: night[3], kind: night[2] === 'scene' ? 'hero-night' : 'page-night', ratio: 16 / 9, min: 2048};
  const m = n.match(/(?<![a-z0-9])(lf-([a-z]{2,12})-([1-3])|scene-([a-z]{2,12})|dest-([a-z]{2,12})-(light|dark)|students-([a-z]{2,12})|page-([a-z]{2,12}))(?![a-z0-9])/);
  if (!m) return null;
  const [, slot, lfK, lfN, sceneK, destK, theme, stuK, pageK] = m;
  if (lfK) return {slot, key: lfK, kind: 'gallery', n: lfN, ratio: 16 / 9, min: 1672};
  if (sceneK) return {slot, key: sceneK, kind: 'hero-landscape', ratio: 16 / 9, min: 2048};
  if (destK) return {slot, key: destK, kind: `glance-${theme}`, ratio: 0, min: 2000};
  if (stuK) return {slot, key: stuK, kind: 'hero-students', ratio: 0, min: 1536};
  return {slot, key: pageK, kind: 'page-header', ratio: 16 / 9, min: 2048};
}
// Crop to the slot's shape around the middle, and enlarge if asked; writes a lossless copy only when it changed.
const PREP = `
import json, sys
from PIL import Image, ImageOps, ImageFilter
src, dst, ratio, minw, grow = sys.argv[1], sys.argv[2], float(sys.argv[3]), int(sys.argv[4]), sys.argv[5] == '1'
im = Image.open(src); fmt = im.format; im = ImageOps.exif_transpose(im)
w, h = im.size; done = []
if ratio and abs(w / h - ratio) / ratio > 0.04:
    if w / h < ratio:
        nh = round(w / ratio); t = (h - nh) // 2; im = im.crop((0, t, w, t + nh))
    else:
        nw = round(h * ratio); l = (w - nw) // 2; im = im.crop((l, 0, l + nw, h))
    done.append('cropped to 16:9')
if im.width < minw and grow:
    # Lanczos, then a light unsharp mask so the enlarged photo keeps its crispness (no halos at this strength).
    im = im.resize((minw, round(im.height * minw / im.width)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.1, percent=35, threshold=2)); done.append(f'enlarged from {w} px')
if done:
    im.save(dst, 'PNG')
print(json.dumps({'w': w, 'h': h, 'out': im.size, 'done': done, 'path': dst if done else src}))
`;
const py = (a, input) => execFileSync('python3', ['-I', ...a], {cwd: ROOT, encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe']});

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'edv-install-'));
const files = fs.readdirSync(dir).filter(f => /\.(png|jpe?g|webp)$/i.test(f)).sort();
const report = {installed: [], skipped: [], changed: [], measure: [], warnings: []};
const dests = {};   // key -> destination data, written at the end
const seen = new Set();
for (const f of files) {
  const s = slotOf(f);
  if (!s) { report.skipped.push(`${f}: its name doesn't say which slot`); continue; }
  if (seen.has(s.slot)) { report.skipped.push(`${f}: ${s.slot} already came from another file in this folder`); continue; }
  const file = path.join(ROOT, 'content/destinations', `${s.key}.json`);
  if (!fs.existsSync(file)) { report.skipped.push(`${f}: there is no destination called ${s.key}`); continue; }
  const d = dests[s.key] ||= JSON.parse(fs.readFileSync(file, 'utf8'));
  if (s.kind === 'hero-night' && !d.hero?.landscape) { report.skipped.push(`${f}: ${d.name} has no hero landscape for a night version`); continue; }
  if (s.kind === 'page-night' && !d.pageHeader) { report.skipped.push(`${f}: ${d.name} has no page header for a night version`); continue; }
  if (s.kind === 'page-header' && d.group !== 'europe') { report.skipped.push(`${f}: page headers are for European countries; ${d.name} uses its landscape (scene-${s.key})`); continue; }
  if ((s.kind === 'hero-landscape' || s.kind === 'hero-students') && d.group === 'europe') { report.skipped.push(`${f}: European countries are shown through the Europe scene and have no hero images`); continue; }
  const heroOld = s.kind === 'hero-landscape' ? d.hero?.landscape : s.kind === 'hero-students' ? d.hero?.students : null;
  if (heroOld && replaceHero !== s.key) { report.skipped.push(`${f}: ${d.name} already has hero images; they are replaced only when you ask (--replace-hero=${s.key})`); continue; }
  seen.add(s.slot);
  let prep;
  try { prep = JSON.parse(py(['-c', PREP, path.join(dir, f), path.join(tmp, `${s.slot}.png`), String(s.ratio), String(s.min), enlarge ? '1' : '0']).trim()); }
  catch { report.skipped.push(`${f}: not a photo the site can use (JPEG, PNG or WebP)`); continue; }
  if (dry) { report.installed.push(`${s.slot} ← ${f} (${prep.w} × ${prep.h}${prep.done.length ? ', ' + prep.done.join(', ') : ''})`); continue; }
  let r;
  try { r = JSON.parse(py([path.join(ROOT, 'tools/images.py'), s.kind, prep.path, s.key, ...(s.n ? [s.n] : []), ...(heroOld ? ['--replace'] : [])]).trim().split('\n').pop()); }
  catch (e) { const out = String(e.stdout || '').trim().split('\n').pop(); let msg = 'could not be processed'; try { msg = JSON.parse(out).error; } catch {} report.skipped.push(`${f}: ${msg}`); continue; }
  if (prep.done.length) report.changed.push(`${s.slot}: ${prep.done.join(', ')}`);
  for (const w of r.warnings || []) report.warnings.push(`${s.slot}: ${w}`);
  const head = heads[s.slot];
  if (!['hero-landscape', 'hero-night', 'page-header', 'page-night'].includes(s.kind) && !/^(life|menu)-/.test(s.kind) && !(head > 0)) report.measure.push(s.slot);
  if (s.kind === 'hero-landscape') {
    d.hero ||= heroBlank(d);
    const old = d.hero.landscape || {};
    d.hero.landscape = {file: r.file, w: r.w, h: r.h, alt: old.alt || `${theName(d).replace(/^the /, 'The ')} landscape`, night: old.night || null, placeholder: r.placeholder, placeholderNight: old.placeholderNight || null};
  } else if (s.kind === 'hero-students') {
    d.hero ||= heroBlank(d);
    const old = d.hero.students || {};
    d.hero.students = {file: r.file, w: r.w, h: r.h, large: r.large, alt: old.alt || 'Two students walking and talking', headShare: head > 0 ? head : old.headShare ?? rules.HEAD_K};
  } else if (s.kind === 'page-header') {
    d.pageHeader = {file: r.file, w: r.w, h: r.h, alt: d.pageHeader?.alt || `${d.name} landscape`, night: d.pageHeader?.night || null, placeholder: r.placeholder, placeholderNight: d.pageHeader?.placeholderNight || null};
  } else if (s.kind === 'hero-night') {
    d.hero.landscape.night = r.file; d.hero.landscape.placeholderNight = r.placeholder;
  } else if (s.kind === 'page-night') {
    d.pageHeader.night = r.file; d.pageHeader.placeholderNight = r.placeholder;
  } else if (/^(life|family|menu)-/.test(s.kind)) {
    // v1.22: the Student guide's background (no people) and For parents (people: measured head share); decision 52:
    // the menu photo (drawn small, so its people stay well under the hero's scale and need no measuring).
    const [part, t] = s.kind.split('-');
    d[part] ||= {light: null, dark: null};
    d[part][t] = {src: r.src, small: r.small, w: r.w, h: r.h, ...(part === 'family' ? {head: head > 0 ? head : d[part][t]?.head ?? 0.16} : {})};
  } else if (s.kind.startsWith('glance-')) {
    const t = s.kind.split('-')[1];
    d.glance ||= {light: null, dark: null};
    d.glance[t] = {src: r.src, small: r.small, w: r.w, h: r.h, head: head > 0 ? head : d.glance[t]?.head ?? 0.16};
  } else {
    const n = +s.n, old = d.gallery.find(g => g.n === n);
    d.gallery = d.gallery.filter(g => g.n !== n).concat({n, alt: old?.alt || ALT[n](d), head: head > 0 ? head : old?.head ?? 0.17, large: r.large, w: r.w}).sort((a, b) => a.n - b.n);
  }
  report.installed.push(`${s.slot} ← ${f}`);
}
fs.rmSync(tmp, {recursive: true, force: true});

// Write each destination as the admin does, after checking its shape.
if (!dry) {
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/schema.json'), 'utf8'));
  for (const [key, d] of Object.entries(dests)) {
    const problems = [];
    rules.checkSchema(d, schema.files.destination, schema.defs, '', problems);
    if (problems.length) { report.skipped.push(`${key}.json not written: ${problems.map(p => p.join(' ')).join('; ')}`); continue; }
    fs.writeFileSync(path.join(ROOT, 'content/destinations', `${key}.json`), JSON.stringify(d, null, 2) + '\n');
  }
  build({root: ROOT, today: new Date().toISOString().slice(0, 10)});
}
const list = (title, a) => a.length && console.log(`\n${title} (${a.length}):\n  ${a.join('\n  ')}`);
list(dry ? 'Would install' : 'Installed', report.installed);
list('Changed to fit', report.changed);
list('Measure in the admin (no head size given)', report.measure);
list('Warnings', report.warnings);
list('Not installed', report.skipped);
console.log(`\n${report.installed.length} of ${files.length} photos ${dry ? 'would be ' : ''}installed.${dry ? '' : ' Next: node tools/build.js --check && node test-logic.js'}`);
