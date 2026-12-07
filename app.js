/* edventure website · v1.20
   Destination data, planning tools, navigation and section interactions.
   Content (destinations, section text, stories, FAQs and settings) lives in content/ and reaches this script as
   #site-data, which tools/build.js writes into index.html. Change it in the admin (admin/) or in those files,
   then run the build. */

const SITE = (() => { try { return JSON.parse(document.getElementById('site-data').textContent); } catch { return {destinations: [], paused: [], off: [], tools: {tools: [], checklist: [], readiness: []}, stories: {real: [], samples: []}, faq: [], paths: [], how: [], parents: []}; } })();
// Live destinations in the owner's order. Each one's `show` switches say where it appears: hero, menu, compare,
// tools, booking and page. European countries sit under Europe and follow it in every list.
const DESTS = SITE.destinations;
const D = Object.fromEntries(DESTS.map(d => [d.key, d]));
const placed = where => DESTS.filter(d => d.show[where]);
// On the host (tools/dist.js), each destination has its own page at /<slug>/ and globalThis.EDV_PATHS lists them, so
// links use those addresses (crawlable, shareable). Everywhere else (a computer, the admin's preview, the demo),
// destination pages are #country/<key> (v1.22).
const PATHS = globalThis.EDV_PATHS || null;
const PATH_KEYS = PATHS ? Object.fromEntries(Object.entries(PATHS).map(([k, sl]) => [`/${sl}/`, k])) : {};
const destHref = k => PATHS && PATHS[k] ? `/${PATHS[k]}/` : `#country/${k}`;
// Marketing events for track.js (v1.22): never a name, phone number or email.
const track = (name, params = {}) => document.dispatchEvent(new CustomEvent('edv:track', {detail: {name, params}}));

const $ = id => document.getElementById(id);
const keys = placed('tools').map(d => d.key); // destinations offered in the planning tools
const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const storage = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
let active = keys[0] || '';
const options = (values, selected) => values.map(v => `<option${v === selected ? ' selected' : ''}>${esc(v)}</option>`).join('');
const countryOptions = selected => keys.map(k => `<option value="${k}"${k === selected ? ' selected' : ''}>${D[k].name}</option>`).join('');

function toolIcon(id, size = 22) {
  const strokes = {
    path: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    budget: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h2m4 0h2m-8 4h2m4 0h2"/>',
    compare: '<path d="M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4"/>',
    timeline: '<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M8 3v4m8-4v4M4 10h16m-12 5h3m3 0h2"/>',
    checklist: '<path d="M10 6h10m-10 6h10m-10 6h10M3 5l1.5 1.5L7 4M3 11l1.5 1.5L7 10M3 17l1.5 1.5L7 16"/>',
    readiness: '<path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/>',
    consult: '<path d="M4 5h16v11H9l-5 4zM8 9h8m-8 3h5"/>'
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${strokes[id]}</svg>`;
}
const toolInfo = SITE.tools.tools.map(t => [t.id, t.title, t.desc]);
const toolCard = t => `<button class="tool" type="button" data-tool="${t[0]}" data-spot><span class="symbol">${toolIcon(t[0])}</span><strong>${esc(t[1])}</strong><p>${esc(t[2])}</p><span class="more" aria-hidden="true">↗</span></button>`;
$('toolcards').innerHTML = toolInfo.map(toolCard).join('');

/* ---------- Campus images ---------- */
// Campus-life photos per destination (content/destinations/<key>.json, `gallery`). Each has an 828 px copy for cards and
// its large file as supplied. People scale: `head` is the tallest head as a share of the photo's height (top of hair
// to chin, measured), so large views never draw people larger than the hero does. Measure again when a photo changes.
const photoAlt = {}, photoHead = {}, photoLarge = {};
for (const d of DESTS) for (const g of d.gallery || []) {
  const id = `${d.key}-${g.n}`;
  photoAlt[id] = g.alt; photoHead[id] = g.head; photoLarge[id] = g;
}
/* Theme-specific pictures: a <source data-dark> is switched on only in the dark theme. */
const darkMedia = () => document.documentElement.dataset.theme === 'dark' ? 'all' : 'not all';
// Each destination leads (page, destinations menu) with its widest-framed photo; 0 when it has none.
const leadPhoto = k => (D[k]?.gallery || []).reduce((best, g) => !best || g.head < best.head ? g : best, null)?.n || 0;
function photoSource(country, number, large) {
  return large ? `assets/${photoLarge[`${country}-${number}`].large}` : `assets/lf-${country}-${number}.webp`;
}
function photoSrcset(country, number) {
  return `${photoSource(country, number)} 828w, ${photoSource(country, number, true)} ${photoLarge[`${country}-${number}`].w}w`;
}
function photo(x, i, index = 0, sizes = '(max-width:680px) 100vw, (max-width:960px) 50vw, 34vw') {
  const id = `${x}-${i}`;
  return `<figure style="--i:${index}"><button class="gallery-photo" type="button" data-photo="${id}"><img data-country="${x}" src="${photoSource(x,i)}" srcset="${photoSrcset(x,i)}" sizes="${sizes}" width="828" height="466" loading="lazy" decoding="async" alt=""><span class="gallery-cap"><span class="sr-only">Open image: </span><b>${esc(D[x].name)}</b><span class="sr-only">, </span><span>${esc(photoAlt[id])}</span></span><span class="gallery-zoom" aria-hidden="true">+</span></button></figure>`;
}
/* ---------- Destination pages ----------
   Built from the home page's parts: a full-bleed landscape hero (the destination's hero landscape; European
   countries without one use Europe's), the route-line destination switcher (as in Compare), an "at a glance" photo
   section with soft fades and cards (as in Why edventure), the numbered dashed route (as in How it works), a
   campus-life mosaic, official sources on route nodes, the planning tools and a booking panel with route lines.
   Europe lists its countries; a European country's page links back to Europe. All text comes from content/. */
// "At a glance" photo: the destination's own slot (dest-<k>-light/dark, docs/image-prompts.md §6b) when supplied,
// else its lead campus photo, else its landscape (no people).
const destIcon = {
  cities: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  length: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  intakes: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4m8-4v4"/></svg>',
  money: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5m11-5v5"/></svg>',
  // The student guide's topics (v1.21), in the same 24 px line style.
  apply: '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M13.5 3.5v4.5H18M9 12.5h6M9 16h4"/></svg>',
  english: '<svg viewBox="0 0 24 24"><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4.5 4v-4H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M8.5 9h7M8.5 12h4.5"/></svg>',
  costs: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5m11-5v5"/></svg>',
  work: '<svg viewBox="0 0 24 24"><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 12.5h17"/></svg>',
  after: '<svg viewBox="0 0 24 24"><path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4.5c1.6 1.6 3.4 2.4 5.5 2.4s3.9-.8 5.5-2.4v-4.5M21.5 9.5v5"/></svg>',
  health: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z"/><path d="M12 10.5v4.5M9.75 12.75h4.5"/></svg>',
  housing: '<svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.5v-5.5h5v5.5"/></svg>',
  life: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>'
};
const destStops = placed('page').map(d => [d.key, destHref(d.key), d.short]);
// A destination switched on before its photos arrive: route lines and nodes in the brand colours, never a stock photo.
// The large version sits behind the page header; the small one fills menu thumbnails.
function routeArt(cls, small) {
  return small
    ? `<svg class="${cls}" viewBox="0 0 160 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="ra-line ra-faint" d="M-10 40 C 30 52, 60 22, 100 30 S 150 58, 170 44"/><path class="ra-line" d="M-6 104 C 26 92, 40 70, 66 72 S 104 86, 118 50"/><circle class="ra-node ra-from" cx="66" cy="72" r="4"/><circle class="ra-node ra-to" cx="118" cy="50" r="5"/></svg>`
    : `<svg class="${cls}" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path class="ra-line ra-faint" d="M-40 230 C 240 280, 560 130, 860 260 S 1220 330, 1500 250"/><path class="ra-line ra-faint" d="M620 960 C 780 800, 1020 760, 1220 820 S 1420 900, 1500 860"/><path class="ra-line" d="M1500 700 C 1300 640, 1180 560, 1120 470 S 940 300, 860 260 S 640 60, 520 -40"/><circle class="ra-node ra-from" cx="1120" cy="470" r="7"/><circle class="ra-ring" cx="860" cy="260" r="24"/><circle class="ra-node ra-to" cx="860" cy="260" r="9"/></svg>`;
}
const host = u => new URL(u).hostname.replace(/^www\./, '');
// The route of destinations, as a picker (the page for a destination we no longer cover). Destination pages had it
// under their header until v1.22, when the owner asked to remove it.
function destSwitch(k, label) {
  const here = destStops.findIndex(([x]) => x === k);
  const pick = `<div class="route-pick${destStops.length > 6 ? ' is-long' : ''}">
        <p class="cmp-step" id="dest-switch-label">${label}</p>
        <div class="route-scroll"><div class="route" style="--n:${destStops.length}"><div class="route-track" aria-hidden="true"><span class="route-run" style="transform:scaleX(${(Math.max(0, here) / Math.max(1, destStops.length - 1)).toFixed(3)})"></span></div>
          <div class="route-stops">${destStops.map(([x, href, name]) => `<a class="route-stop" href="${href}"${x === k ? ' aria-current="page" data-slot="0"' : ''}><span class="route-node" aria-hidden="true"></span><span class="route-name">${esc(name)}</span></a>`).join('')}</div>
        </div></div>
      </div>`;
  return pick;
}
/* The destination hero's line (v1.23, the owner's request): Sri Lanka to the destination in one plain colour, the
   distance from Colombo to its city on the line, and the weather at both ends. The weather is the typical one for this
   month (NASA POWER climate averages, built into the site data) until the live site's own /api/weather answers with
   the weather now (MET Norway, refreshed every 30 minutes); a page left open checks again every 30 minutes. */
const WX_ICON = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5 8 8 0 1 0 19.5 14.6Z"/>',
  partly: '<path d="M9 3v1.4M3.6 8.4H5M5.2 4.6l1 1M12.8 4.6l-1 1"/><path d="M6.3 11.2a3.4 3.4 0 1 1 6-3.2"/><path d="M8.5 20h8.5a3.6 3.6 0 0 0 .3-7.2 5.2 5.2 0 0 0-10 1.5A2.9 2.9 0 0 0 8.5 20Z"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .4-8A6 6 0 0 0 5.9 12 3.3 3.3 0 0 0 7 18.5Z"/>',
  rain: '<path d="M7 15.5h10a4 4 0 0 0 .4-8A6 6 0 0 0 5.9 9 3.3 3.3 0 0 0 7 15.5Z"/><path d="M9 18.5 8 21M13 18.5 12 21M17 18.5 16 21"/>',
  snow: '<path d="M7 15.5h10a4 4 0 0 0 .4-8A6 6 0 0 0 5.9 9 3.3 3.3 0 0 0 7 15.5Z"/><path d="M9 19.5h.01M12.5 21h.01M16 19.5h.01"/>',
  thunder: '<path d="M7 15.5h10a4 4 0 0 0 .4-8A6 6 0 0 0 5.9 9 3.3 3.3 0 0 0 7 15.5Z"/><path d="m12.5 15.5-2 3.2h3l-2 3.3"/>',
  fog: '<path d="M4 8.5h16M6 12.5h14M4 16.5h13M8 20.5h9"/>'
};
const WX_WORD = {sun: 'clear', moon: 'clear', partly: 'partly cloudy', cloud: 'cloudy', rain: 'rain', snow: 'snow', thunder: 'thunder', fog: 'fog'};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Typical weather this month: [average °C, rain mm a day, cloud %].
function typicalWx(months) {
  const m = months && months[new Date().getMonth()];
  if (!m) return null;
  const [t, mm, cloud] = m;
  return {t, kind: t <= 0 && mm >= 1 ? 'snow' : mm >= 4 ? 'rain' : cloud >= 75 ? 'cloud' : cloud >= 45 ? 'partly' : 'sun', typical: true};
}
function kmBetween(a, b) {
  const r = x => x * Math.PI / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) / 10) * 10;
}
const wxWords = (w, city) => w.typical ? `typical ${MONTHS[new Date().getMonth()]} weather in ${city}, about ${w.t} °C, ${WX_WORD[w.kind]}` : `weather now in ${city}, ${w.t} °C, ${WX_WORD[w.kind]}`;
function wxMark(w, city, end) {
  if (!w || !WX_ICON[w.kind]) return '';
  const title = w.typical ? `Typical ${MONTHS[new Date().getMonth()]} in ${city}: about ${w.t} °C, ${WX_WORD[w.kind]} (NASA POWER climate averages)` : `Now in ${city}: ${w.t} °C, ${WX_WORD[w.kind]} (MET Norway)`;
  return `<span class="sj-wx sj-wx-${end}${w.typical ? '' : ' is-live'}" aria-hidden="true" title="${esc(title)}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${WX_ICON[w.kind]}</svg>${w.t}°</span>`;
}
// The whole line: a sentence for screen readers, and the line itself for the eye.
// A region (Europe) has no one city, so its line shows neither.
function destJourney(d, wx) {
  const home = SITE.home, g = home && d.geo, km = g ? kmBetween(home, g) : 0;
  let from = g && (wx ? wx.from : typicalWx(home.months)), to = g && (wx ? wx.to : typicalWx(g.months));
  if (!from || !to) from = to = null; // both ends or neither
  const said = [`From Sri Lanka to ${d.the}${d.name}`, km ? `, about ${km.toLocaleString('en-GB')} km from ${home.city} to ${g.city}` : '', '.',
    from ? ` In Sri Lanka: ${wxWords(from, home.city)}.` : '', to ? ` In ${d.the}${d.name}: ${wxWords(to, g.city)}.` : ''].join('');
  const line = cls => `<span class="sj-line${cls}" aria-hidden="true"><i></i></span>`;
  return `<span class="sr-only">${esc(said)}</span><span class="sj-end sj-from" aria-hidden="true">Sri Lanka</span>${from ? wxMark(from, home.city, 'from') : ''}${line('')}`
    + (km ? `<span class="sj-dist" aria-hidden="true" title="Straight-line distance from ${esc(home.city)} to ${esc(g.city)}">${km.toLocaleString('en-GB')} km</span>${line(' sj-line-2')}` : '')
    + `${to ? wxMark(to, g.city, 'to') : ''}<span class="sj-end sj-to" aria-hidden="true">${esc(d.name)}</span>`;
}
// The weather now, on the live site only (its /api/weather runs there); anywhere else the typical weather stays.
let wxTimer = 0;
function liveWeather(k) {
  clearTimeout(wxTimer);
  if (!window.EDV_PATHS || !D[k] || !D[k].geo) return;
  const check = () => {
    if (document.querySelector('#countrycontent')?.dataset.dest !== k) return;
    if (document.hidden) { wxTimer = setTimeout(check, 60000); return; }
    fetch(`/api/weather?k=${encodeURIComponent(k)}`).then(r => r.ok ? r.json() : null).then(w => {
      const line = document.querySelector('.dest-hero .dest-journey');
      if (!w || !w.from || !w.to || !line || document.querySelector('#countrycontent')?.dataset.dest !== k) return;
      line.innerHTML = destJourney(D[k], w);
      line.classList.add('is-live');
    }).catch(() => {}).finally(() => { wxTimer = setTimeout(check, 30 * 60000); });
  };
  check();
}
function renderDestination(k) {
  const d = D[k], f = d.facts, pg = d.page || {}, L = d.landscape;
  const the = d.the;
  const dark = darkMedia();
  if (d.show.tools) active = k;
  // A landscape picture (the hero landscape, with its night version in the dark theme when it has one).
  const land = (sizes, load) => L ? `<picture>${L.night ? `<source data-dark media="${dark}" srcset="assets/${L.night}-1600w.webp 1600w, assets/${L.night}-2048w.webp 2048w" sizes="${sizes}">` : ''}<img src="assets/${L.file}-1600w.webp" srcset="assets/${L.file}-1600w.webp 1600w, assets/${L.file}-2048w.webp 2048w" sizes="${sizes}" width="${L.w}" height="${L.h}" alt="" ${load}></picture>` : '';
  const heroPicture = L ? land('100vw', 'fetchpriority="high" decoding="async"') : routeArt('dest-hero-routes');
  const own = d.glance, lead = leadPhoto(k);
  let glancePic, head = '', people = true, ar = 1.79;
  if (own) {
    const set = x => `${x.small} 960w, ${x.src} ${x.w}w`;
    glancePic = `<picture><source data-dark media="${dark}" srcset="${set(own.dark)}" sizes="(max-width:960px) 180vw, 120vw"><img src="${own.light.src}" srcset="${set(own.light)}" sizes="(max-width:960px) 180vw, 120vw" width="${own.light.w}" height="${own.light.h}" alt="" loading="lazy" decoding="async"></picture>`;
    head = `--head:${own.light.head};--head-dark:${own.dark.head};`; ar = own.light.w / own.light.h;
  } else if (lead) {
    glancePic = `<img src="${photoSource(k, lead, true)}" srcset="${photoSrcset(k, lead)}" sizes="(max-width:960px) 180vw, 120vw" width="1672" height="941" alt="" loading="lazy" decoding="async">`;
    head = `--head:${photoHead[`${k}-${lead}`]};--head-dark:${photoHead[`${k}-${lead}`]};`;
  } else {
    people = false;
    glancePic = L ? land('(max-width:960px) 180vw, 70vw', 'loading="lazy" decoding="async"') : '';
  }
  // The At a glance photo waits for the header photo (v1.23): its addresses are kept in data-src and data-srcset, and
  // imageLoading.inOrder() gives them back once the header photo has arrived (or the visitor scrolls to it), so the
  // two never share a slow connection. The same files and sizes as before: nothing is smaller or re-compressed.
  glancePic = glancePic.replace(/ (src|srcset)="/g, ' data-$1="').replace('<img ', '<img data-held ');
  // Lower-case a fact's first letter to run it into a sentence, but never a month, a name or an acronym (v1.24:
  // "usually september").
  const lower = t => /^(January|February|March|April|May|June|July|August|September|October|November|December|[A-Z]{2}|[A-Z][a-z]*[A-Z])/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  const cards = [
    ['cities', 'Student cities to explore', d.cities],
    ['length', 'Typical course length', `Bachelor’s: ${lower(f.ug)}. Master’s: ${lower(f.pg)}.`],
    ['intakes', 'Main intakes', `${f.intakes}.`],
    ['money', 'Local currency', `${d.currency}. Convert at a rate you’ve checked with your bank.`]
  ];
  const primary = d.official[0];
  const steps = [
    ['Shortlist two courses', `Compare modules, assessment and campus, not just the course title. Ask each provider: ${d.ask}`, 'Two courses you can compare side by side', ['tool', 'path'], 'Find my study path'],
    ['Count the full cost', `Add tuition, rent, food and travel in ${pg.costCurrency || d.currency}, then convert at the rate your bank gives you.`, 'A first-year budget in rupees', ['tool', 'budget'], 'Plan my budget'],
    ['Work back from the intake', `Main intakes: ${lower(f.intakes)}. Starting nine to twelve months ahead leaves time to apply without rushing.`, 'A timeline with your deadlines', ['tool', 'timeline'], 'Plan your intake'],
    ['Check the official steps', pg.officialStepText || `Use the official checklist for ${the}${d.name} to see which documents apply to you.`, 'The official checklist for your visa', ['link', primary.url], pg.officialStepLabel || 'Open the official guidance']
  ];
  const links = d.official.filter(o => OFFICIAL_REQ.includes(o.kind)).map(o => [o.label, o.url]);
  const galleryOrder = lead ? [lead, ...d.gallery.map(g => g.n).filter(n => n !== lead)] : [];
  // Europe lists its live countries; a European country links back to Europe.
  const members = d.kind === 'region' ? DESTS.filter(x => x.group === k && x.show.page) : [];
  const parent = d.group !== 'standalone' && D[d.group]?.show.page ? D[d.group] : null;
  const content = $('countrycontent');
  content.dataset.dest = k;
  track('view_destination', {destination: k, name: d.name});
  content.innerHTML = `
  <section class="dest-hero${L ? '' : ' no-photo'}" data-destination="${k}" aria-labelledby="dest-title">
    <div class="dest-hero-media" aria-hidden="true">${heroPicture}</div>
    <div class="wrap dest-hero-copy">
      <p class="story-journey dest-journey">${destJourney(d)}</p>
      <h1 id="dest-title">${esc(pg.heading || `Study in ${the}${d.name}.`)}</h1>
      <p class="dest-lede">${esc(d.intro)}</p>
      <div class="actions"><button class="button button-lime" type="button" data-tool="path">Find my study path</button><button class="button button-glass" type="button" data-tool="budget">Plan my budget</button></div>
      ${parent ? `<p class="dest-parent"><a class="text-link" href="${destHref(parent.key)}">Part of ${esc(parent.the + parent.name)}: see every country <span aria-hidden="true">→</span></a></p>` : ''}
    </div>
  </section>
  <section class="section dest-glance${glancePic ? ' has-bleed' : ' no-photo'}${people ? '' : ' no-people'}${own ? ' own-glance' : ''}" style="${head}--ar:${ar.toFixed(3)}" aria-labelledby="dest-glance-title">
    <div class="wrap">
      <div class="why-copy">
        <p class="eyebrow">Course and campus fit</p>
        <h2 id="dest-glance-title">${esc(d.desc)}</h2>
        <p class="lede">Shortlist two courses and compare the details you’d notice in an ordinary week.</p>
      </div>
      ${glancePic ? `<div class="bleed bleed-right ${people ? 'bleed-people ' : ''}dest-bleed" aria-hidden="true"><div class="bleed-media"><div class="bleed-layer" data-depth="1">${glancePic}</div></div></div>` : '<svg class="dest-glance-routes" viewBox="0 0 600 400" aria-hidden="true" focusable="false"><path class="ra-line ra-faint" d="M0 330 C 120 300, 180 200, 300 210 S 480 300, 600 250"/><path class="ra-line" d="M20 120 C 140 160, 220 80, 330 110 S 470 250, 560 190"/><circle class="ra-node ra-from" cx="330" cy="110" r="6"/><circle class="ra-ring" cx="560" cy="190" r="18"/><circle class="ra-node ra-to" cx="560" cy="190" r="7"/></svg>'}
      <ul class="promises" role="list">${cards.map(([icon, title, body]) => `<li class="promise" data-spot><span class="promise-icon" aria-hidden="true">${destIcon[icon]}</span><h3>${title}</h3><p>${esc(body)}</p></li>`).join('')}</ul>
      <p class="note dest-note">Typical patterns only. Each course sets its own length, intake dates and entry criteria, so confirm them with the provider.</p>
    </div>
  </section>
  ${members.length ? `<section class="section" aria-labelledby="dest-members-title">
    <div class="wrap"><div class="dest-official">
      <div><p class="eyebrow">Countries</p><h2 id="dest-members-title">Where in ${esc(the + d.name)}?</h2><p class="note">Each country has its own page with typical course lengths, intakes and its official sources.</p></div>
      <div><ul class="source-list${members.length > 6 ? ' is-many' : ''}" role="list">${members.map(m => `<li><a class="source-link" href="${destHref(m.key)}"><span class="source-node" aria-hidden="true"></span><span><strong>${esc(m.name)}</strong><small>${esc(m.desc)}</small></span><span class="source-go" aria-hidden="true">→</span></a></li>`).join('')}</ul></div>
    </div></div>
  </section>` : ''}
  <section class="section section-inset" id="dest-route" aria-labelledby="dest-route-title">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Your route to ${esc(the + d.short)}</p><h2 id="dest-route-title">Four steps, <span class="accent">from shortlist to visa.</span></h2></div><p class="lede">Each step ends with something in your hands, and each one opens a free tool or the official source.</p></div>
      <div class="how">
        <svg class="how-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C 120 4, 200 36, 330 20 S 540 4, 660 20 S 880 36, 1000 20"/></svg>
        <ol class="how-steps" role="list">${steps.map(([title, body, get, [kind, target], label], i) => `<li class="how-step" style="--i:${i}">
          <span class="how-node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3><span class="sr-only">Step ${i + 1}: </span>${title}</h3>
          <p>${esc(body)}</p>
          <p class="how-get"><span>You leave with</span>${get}</p>
          ${kind === 'tool' ? `<button class="text-link" type="button" data-tool="${target}">${label} <span aria-hidden="true">→</span></button>` : `<a class="text-link" href="${esc(target)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>`}
        </li>`).join('')}</ol>
      </div>
    </div>
  </section>
  <div class="guide-slot" id="guide-topics"></div>
  ${galleryOrder.length ? `<section class="section" aria-labelledby="dest-life-title">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Campus life</p><h2 id="dest-life-title">Picture <span class="accent">an ordinary week.</span></h2></div><p class="lede">Then ask each provider where your classes, library and placements actually are.</p></div>
      <div class="dest-gallery gallery">${galleryOrder.map((n, i) => photo(k, n, i, i ? '(max-width:680px) 50vw, 40vw' : '(max-width:680px) 100vw, 60vw')).join('')}</div>
    </div>
  </section>` : ''}
  <section class="section" aria-labelledby="dest-official-title">
    <div class="wrap"><div class="dest-official">
      <div><p class="eyebrow">Before you apply</p><h2 id="dest-official-title">Check the official requirements.</h2><p class="note">Visa and entry rules change. These official pages hold the current rules.</p></div>
      <div><p>${esc(d.visa)}</p><ul class="source-list" role="list">${links.map(([label, url]) => `<li><a class="source-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span class="source-node" aria-hidden="true"></span><span><strong>${esc(label)}</strong><small>${host(url)}</small></span><span class="source-go" aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>
    </div></div>
  </section>
  <div class="guide-slot" id="guide-family"></div>
  <section class="section section-inset" aria-labelledby="dest-tools-title">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Planning tools</p><h2 id="dest-tools-title">Plan your study journey.</h2></div><p class="lede">Estimate costs, work back from your preferred intake and organise the questions you’ll ask your provider.</p></div>
      <div class="bento-tools country-tools">${toolInfo.map(toolCard).join('')}</div>
    </div>
  </section>
  <section class="section" aria-labelledby="dest-cta-title">
    <div class="wrap"><div class="dest-cta">
      <svg class="dest-cta-routes" viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-20 300 C 220 260, 300 90, 520 120 S 860 300, 1220 110"/><path d="M-20 90 C 200 130, 380 300, 640 260 S 960 80, 1220 220"/></svg>
      <div><p class="eyebrow">Next step</p><h2 id="dest-cta-title">Thinking about ${esc(the + d.name)}?</h2><p>Talk it through with us and leave with a shortlist, a budget in rupees and a timeline.</p></div>
      <div class="actions"><a class="button button-lime" href="#book" data-dest="${k}">Book a consultation</a>${placed('compare').length > 1 ? '<a class="button button-glass" href="#compare">Compare destinations</a>' : ''}</div>
    </div></div>
  </section>`;
  fillGuide(k);
  liveWeather(k);
}
/* ---------- Student guide (v1.21) ----------
   Each destination's guide (content/destinations/<key>.json › guide, edited on its Guide tab in the admin) is built
   into guides.json. It is fetched when a destination page opens, or when a link to one is pointed at, so the home
   page stays light; the page draws without it and the guide fills its two slots when it arrives. The admin demo
   writes the drafts' guides into the page instead (window.EDV_GUIDES).
   Topic cards sit after the route; the part for parents and guardians and the questions sit after the official
   requirements. Work and after-study cards always carry their official pages (content-rules.js checks this). */
const OFFICIAL_REQ = ['visa', 'checklist', 'other'];
const GUIDE_TOPICS = [
  // Decision 53: the site never says where or through which portal students apply (it is edventure's work).
  ['apply', 'Applying on time', []], ['english', 'Entry and English', []], ['costs', 'Costs to plan', ['visa']],
  ['work', 'Work while you study', ['work', 'rules']], ['after', 'After you graduate', ['after', 'rules']],
  ['health', 'Health cover', ['health']], ['housing', 'Where you’ll live', []], ['life', 'Everyday life', []]
];
let guidesAsk = null;
function loadGuides() {
  if (window.EDV_GUIDES) return Promise.resolve(window.EDV_GUIDES.guides || {});
  guidesAsk ||= fetch('guides.json').then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
    .then(j => j.guides || {}).catch(() => { guidesAsk = null; return {}; });
  return guidesAsk;
}
// Minutes a time zone is ahead of UTC at a moment (whole minutes, from the clock it shows).
function zoneOffset(tz, at) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'})
    .formatToParts(at).map(x => [x.type, x.value]));
  return Math.round((Date.UTC(+p.year, p.month - 1, +p.day, +p.hour % 24, +p.minute) - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}
const hoursText = m => { const h = Math.floor(m / 60), r = m % 60; return r === 30 ? `${h ? h : ''}½ hour${h ? 's' : ''}` : r ? `${h} hours ${r} minutes` : `${h} hour${h === 1 ? '' : 's'}`; };
// "London is 4½ to 5½ hours behind Sri Lanka, depending on the time of year. Right now, 8 pm in Colombo is 2:30 pm there."
function timeAnswer(g) {
  try {
    const y = new Date().getUTCFullYear(), home = 330;
    const diffs = [Date.UTC(y, 0, 15, 12), Date.UTC(y, 6, 15, 12)].map(t => zoneOffset(g.timeZone, new Date(t)) - home);
    const [a, b] = [Math.min(...diffs), Math.max(...diffs)], city = esc(g.timeCity);
    let first;
    if (!a && !b) return `${city} keeps the same time as Sri Lanka, so you can call at any time that suits you both.`;
    else if (a === b) first = `${city} is ${hoursText(Math.abs(a))} ${a < 0 ? 'behind' : 'ahead of'} Sri Lanka all year.`;
    else if (a < 0 && b <= 0) first = `${city} is ${hoursText(-b).replace(/ hours?$/, '')} to ${hoursText(-a)} behind Sri Lanka, depending on the time of year.`;
    else if (a >= 0) first = `${city} is ${hoursText(a).replace(/ hours?$/, '')} to ${hoursText(b)} ahead of Sri Lanka, depending on the time of year.`;
    else first = `The time difference between ${city} and Sri Lanka changes during the year.`;
    // 8 pm today in Colombo, and the same moment on the city's clock (wall clocks kept in UTC fields).
    const now = new Date(), c = new Date(now.getTime() + home * 60000), eight = Date.UTC(c.getUTCFullYear(), c.getUTCMonth(), c.getUTCDate(), 20);
    const there = new Date(eight + (zoneOffset(g.timeZone, now) - home) * 60000), h = there.getUTCHours(), m = there.getUTCMinutes();
    const clock = `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`;
    const day = there.getUTCDate() === c.getUTCDate() ? '' : there.getTime() > eight ? ' the next day' : ' the day before';
    return `${first} Right now, 8 pm in Colombo is ${clock}${day} in ${city}.`;
  } catch { return ''; }
}
// A destination's section photo, day and evening (v1.22: the Student guide's and For parents' backgrounds).
function sectionPic(p, sizes) {
  const set = x => `${x.small} 960w, ${x.src} ${x.w}w`;
  return `<picture><source data-dark media="${darkMedia()}" srcset="${set(p.dark)}" sizes="${sizes}"><img src="${p.light.src}" srcset="${set(p.light)}" sizes="${sizes}" width="${p.light.w}" height="${p.light.h}" alt="" loading="lazy" decoding="async"></picture>`;
}
function guideSections(k, g) {
  const d = D[k], name = esc(d.the + d.name), short = esc(d.the + d.short);
  const linkList = kinds => d.official.filter(o => kinds.includes(o.kind)).map(o => `<li><a class="text-link guide-link" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(o.label)}&nbsp;<span aria-hidden="true">↗</span></span><small>${host(o.url)}</small></a></li>`).join('');
  const cards = GUIDE_TOPICS.filter(([t]) => g[t]).map(([t, title, kinds]) => {
    const links = linkList(kinds);
    return `<li class="promise guide-card" data-spot><span class="promise-icon" aria-hidden="true">${destIcon[t]}</span><h3>${title}</h3><p>${esc(g[t])}</p>${links ? `<ul class="guide-links" role="list">${links}</ul>` : ''}</li>`;
  });
  // With its own photo (v1.22), the guide opens like Student stories: a still life at the top right, the heading on
  // the calm left, and the cards over the photo's faded lower edge.
  const life = d.life;
  const lede = 'What students ask before they apply, in plain words. Rules on visas, work and staying on change, so each rule links to the official page.';
  const topics = cards.length ? `<section class="section${life ? ' has-bleed guide-photo' : ''}" id="dest-guide" aria-labelledby="dest-guide-title">
    <div class="wrap">
      ${life ? `<div class="section-head stories-head"><p class="eyebrow">Student guide</p><h2 id="dest-guide-title">Studying in ${short}, <span class="accent">topic by topic.</span></h2><p class="lede">${lede}</p></div>
      <div class="bleed bleed-right stories-bleed guide-bleed" aria-hidden="true"><div class="bleed-media"><div class="bleed-layer" data-depth="1">${sectionPic(life, '(max-width:960px) 140vw, 150vw')}</div></div></div>`
        : `<div class="section-head split"><div><p class="eyebrow">Student guide</p><h2 id="dest-guide-title">Studying in ${short}, <span class="accent">topic by topic.</span></h2></div><p class="lede">${lede}</p></div>`}
      <ul class="promises guide-grid" role="list" style="--gcols:${cards.length % 4 && cards.length % 3 === 0 ? 3 : 4}">${cards.join('')}</ul>
      <p class="note dest-note">A guide to typical patterns, not advice on your own case. Your offer letter and the official pages set what applies to you.</p>
    </div>
  </section>` : '';
  // For parents and guardians: the same questions on every page, answered for this destination.
  const reg = linkList(['register']);
  const concerns = [
    g.register && ['Is the university genuine?', `<p>${esc(g.register)}</p>${reg ? `<ul class="guide-links" role="list">${reg}</ul>` : ''}`],
    g.under18 && ['What if our child is under 18?', `<p>${esc(g.under18)}</p>`],
    g.emergency && ['Who helps in an emergency?', `<p>In an emergency in ${name}, call ${esc(g.emergency)}. Save the university’s 24-hour security or student support number as soon as you have it, and note the Sri Lankan embassy or high commission that covers ${name}.</p>`],
    g.timeZone && g.timeCity && ['When can we call?', `<p>${timeAnswer(g)}</p>`],
    g.money && ['How should we pay the fees?', `<p>${esc(g.money)}</p>`]
  ].filter(x => x && x[1] !== '<p></p>');
  const answers = `<div class="concerns dest-concerns">${concerns.map(([q, a], i) => `<div class="concern" style="--i:${i}">
        <h3><button type="button" class="concern-q" aria-expanded="${i === 0}" aria-controls="dc-${k}-${i}" id="dc-q-${k}-${i}">${q}<i aria-hidden="true"></i></button></h3>
        <div class="concern-a" id="dc-${k}-${i}" role="region" aria-labelledby="dc-q-${k}-${i}"${i === 0 ? '' : ' hidden'}><div>${a}</div></div></div>`).join('')}</div>`;
  const head = `<p class="eyebrow">For parents and guardians</p><h2 id="dest-parents-title">What families ask about ${name}.</h2><p class="lede">The same plan, the same numbers and the same official sources for everyone deciding.</p>`;
  const book = `<div class="actions"><a class="button" href="#book" data-parent data-dest="${k}">Book a family consultation</a></div>`;
  // With its own photo (v1.22), the home page's For parents layout: the family on the left, the answers on the right.
  const fam = d.family;
  const family = !concerns.length ? '' : fam ? `<section class="section section-inset has-bleed dest-family" id="dest-parents" aria-labelledby="dest-parents-title" style="--head:${fam.light.head};--head-dark:${fam.dark.head};--ar:${(fam.light.w / fam.light.h).toFixed(3)}">
    <div class="wrap parents">
      <div class="bleed bleed-left bleed-people parents-bleed" aria-hidden="true"><div class="bleed-media"><div class="bleed-layer" data-depth="1">${sectionPic(fam, '(max-width:960px) 175vw, 100vw')}</div></div></div>
      <div class="parents-aside"></div>
      <div class="parents-copy">${head}${answers}${book}</div>
    </div>
  </section>` : `<section class="section section-inset" id="dest-parents" aria-labelledby="dest-parents-title">
    <div class="wrap dest-parents">
      <div class="dest-parents-copy">${head}${book}</div>
      ${answers}
    </div>
  </section>`;
  const faq = g.faq?.length ? `<section class="section" id="dest-faq" aria-labelledby="dest-faq-title">
    <div class="wrap faq">
      <div class="faq-intro"><p class="eyebrow">Questions</p><h2 id="dest-faq-title">Questions about studying in ${short}.</h2><p class="lede">Straight answers to what students and families ask us about ${name}. Where the rules belong to a government or a university, we say so.</p><a class="button button-quiet" href="#book" data-dest="${k}">Ask us your question</a></div>
      <div class="faq-list">${g.faq.map((f, i) => `<details class="faq-item" style="--d:${i}"><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><div class="faq-body"><div>${richText([f.a])}</div></div></details>`).join('')}</div>
    </div>
  </section>` : '';
  return {topics, family: family + faq};
}
// Fill the guide's slots once guides.json has arrived, unless the visitor has moved on to another page.
async function fillGuide(k) {
  const g = (await loadGuides())[k], content = $('countrycontent');
  if (!g || content.dataset.dest !== k) return;
  const {topics, family} = guideSections(k, g);
  $('guide-topics').innerHTML = topics;
  $('guide-family').innerHTML = family;
  const box = content.querySelector('.dest-concerns'), list = content.querySelector('#dest-faq .faq-list');
  if (box) concernToggle(box);
  if (list) faqMotion(list);
  imageLoading.watch(content);
  imageLoading.inOrder(content);
  markReveals();
}
// A destination the owner has paused (or a link to one we no longer cover): say so plainly and offer the others.
function renderUnavailable(k) {
  const p = SITE.paused.find(x => x.key === k);
  const content = $('countrycontent');
  content.dataset.dest = '';
  content.innerHTML = `<section class="section dest-unavailable" aria-labelledby="dest-title">
    <div class="wrap">
      <p class="eyebrow">Destinations</p>
      <h1 id="dest-title">${p ? `We’re not advising on study in ${esc(p.the + p.name)} at the moment.` : 'We don’t have a page for that destination.'}</h1>
      <p class="lede">The destinations we cover change over time. These are the ones we can help you with today.</p>
      ${destStops.length ? destSwitch('', 'Choose a destination') : ''}
      <div class="actions"><a class="button" href="#book">Book a consultation</a><a class="button button-quiet" href="#home">Back to the home page</a></div>
    </div>
  </section>`;
}

function route() {
  let hash = location.hash.slice(1) || (PATH_KEYS[location.pathname] ? `country/${PATH_KEYS[location.pathname]}` : '') || globalThis.EDV_ROUTE || 'home';
  // Earlier addresses for Europe still work.
  if (hash === 'europe') hash = 'country/europe';
  if (hash === 'europe-plan') hash = 'country/europe/plan';
  const parts = hash.startsWith('country/') ? hash.split('/') : null;
  const country = parts ? parts[1] : null;
  const isPage = country !== null && Object.hasOwn(D, country) && D[country].show.page;
  const sub = isPage || (country !== null && SITE.paused.some(x => x.key === country));
  const wasSub = !$('countrypage').classList.contains('hide');
  $('homepage').classList.toggle('hide', sub);
  $('countrypage').classList.toggle('hide', !sub);
  document.body.classList.toggle('on-subpage', sub);
  setMenu(false);
  setMega(false);

  if (sub) {
    const content = $('countrycontent');
    if (!isPage) {
      renderUnavailable(country);
      document.title = `Destinations | ${SITE.seoTitle.split('|')[0].trim()}`;
      focusHeading(content.querySelector('h1'));
      window.scrollTo({top:0,behavior:'instant'});
      document.dispatchEvent(new Event('page-change'));
      return;
    }
    if (content.dataset.dest !== country || !content.firstElementChild) {
      renderDestination(country);
      imageLoading.watch(content);
      imageLoading.inOrder(content);
    }
    document.title = D[country].seoTitle || `Study in ${D[country].the}${D[country].name} | edventure`;
    if (parts[2] === 'plan') {
      focusHeading($('dest-route-title'));
      $('dest-route').scrollIntoView({behavior:'instant'});
    } else {
      focusHeading(content.querySelector('h1'));
      window.scrollTo({top:0,behavior:'instant'});
    }
    document.dispatchEvent(new Event('page-change'));
    return;
  }

  document.title = SITE.seoTitle;
  if (wasSub) document.dispatchEvent(new Event('page-change'));
  if (hash === 'home') {
    if (location.hash) focusHeading($('destinations-title'));
    // "Back to top" and the wordmark glide up; arriving from a destination page or a fresh load jumps.
    if (routed && !wasSub && window.smoothScroll) smoothScroll.to(0); else window.scrollTo({top:0,behavior:'instant'});
    return;
  }
  requestAnimationFrame(() => {
    const target = hash.startsWith('destination-') ? $(`scene-panel-${hash.slice('destination-'.length)}`) : $(hash);
    if (!target) return;
    if (target.matches('.destination-scene') && document.body.classList.contains('destination-enhanced')) {
      document.dispatchEvent(new CustomEvent('destination-jump', {detail: target.dataset.destination}));
      return;
    }
    focusHeading(target.querySelector('h1,h2') || target);
    if (window.smoothScroll) smoothScroll.to(target); else target.scrollIntoView({behavior: 'instant'});
  });
}

/* ---------- Planning tools (dialogs) ---------- */
const input = (name, label, def = 0, extra = '') => `<label class="field">${label}<input name="${name}" type="number" min="${extra || 0}" step="any" inputmode="decimal" value="${def}" required></label>`;
const select = (name, label, values) => `<label class="field">${label}<select name="${name}">${options(values)}</select></label>`;
const countryField = () => `<label class="field">Destination<select name="country" required>${countryOptions(active)}</select></label>`;
const form = (html, button = 'Show my results') => `<form id="toolform"><div class="formgrid">${html}</div><div class="spacer"></div><button class="button" type="submit">${button}</button></form><div id="result" aria-live="polite"></div>`;
const qualifications = ['O/L or equivalent','A/L or equivalent','Diploma / HND','Bachelor’s degree','Master’s degree'];
const levels = ['Foundation / pathway','Bachelor’s degree','Master’s degree','Research degree'];
const subjects = ['Business and management','Information technology','Engineering','Health and sciences','Education','Arts and humanities','Undecided'];
let currentTool = '';

function openTool(t) {
  currentTool = t;
  track('use_tool', {tool: t});
  let title = '', html = '';
  if (t === 'path') {
    title = 'Find my study path';
    html = '<p>Tell us what you’ve studied and what you’d like to do next. Use your result to decide what to ask admissions teams.</p>' + form(countryField() + select('qual','Current qualification',qualifications) + select('level','Intended study level',levels) + select('subject','Academic interest',subjects) + select('english','English preparation',['Not started','Preparing','Test completed']) + select('intake','Intended start',['Within 6 months','6–12 months','More than 12 months']));
  } else if (t === 'budget') {
    title = 'Study abroad fund estimator';
    html = '<p>Start with tuition from the institution and your own estimates for rent, food and travel. Enter all amounts in the destination currency.</p><p class="currency-label" id="budget-currency" role="status"></p>' + form(countryField() + input('tuition','First-year tuition',0) + input('scholarship','First-year scholarship',0) + input('paid','Tuition already paid',0) + input('living','Estimated first-year living costs',0) + input('upfront','Other upfront expenses (travel, fees, insurance, etc.)',0) + input('fx','LKR per unit of destination currency','',0.000001), 'Calculate budget');
  } else if (t === 'compare') {
    title = 'Compare study destinations';
    html = '<p>Start with cities and currencies, then open the official immigration guidance for the destination you’re considering.</p><p class="note compare-hint">Scroll across to see all columns.</p><div class="tablewrap compare-table" tabindex="0" role="region" aria-label="Destination comparison table"><table><thead><tr><th>Destination</th><th>Currency</th><th>Student cities to explore</th><th>Official information</th></tr></thead><tbody>' + keys.map(k => `<tr><th>${D[k].show.page ? `<a href="${destHref(k)}" data-close>${esc(D[k].name)} ↗</a>` : esc(D[k].name)}</th><td>${esc(D[k].currencyCode)}</td><td>${esc(D[k].cities)}</td><td><a href="${esc(D[k].official[0].url)}" target="_blank" rel="noopener noreferrer">Government website ↗</a></td></tr>`).join('') + '</tbody></table></div>';
  } else if (t === 'timeline') {
    title = 'Intake planner';
    html = '<p>Choose a start month to sketch your timeline. Check the actual closing dates with each institution.</p>' + form(countryField() + `<label class="field">Intended start month<input type="month" name="month" placeholder="YYYY-MM" min="0100-01" max="9999-12" required></label>`, 'Build timeline');
  } else if (t === 'checklist') {
    title = 'Application document checklist';
    const items = SITE.tools.checklist.map(esc);
    let saved = [];
    try { saved = JSON.parse(storage.get('evcheck') || '[]'); } catch {}
    if (!Array.isArray(saved)) saved = [];
    html = '<p>Tick off each area as you prepare. Use your institution’s and immigration authority’s checklists for the documents that apply to you.</p><progress class="meter" id="checkprogress" max="' + items.length + '" value="0" aria-label="Checklist completion"></progress><div id="checkcount" class="tag" role="status"></div><div class="checklist">' + items.map((v,i) => `<label><input type="checkbox" data-check="${i}" ${saved.includes(i) ? 'checked' : ''}>${v}</label>`).join('') + '</div><div class="spacer"></div><button class="button button-quiet" type="button" id="exportcheck">Export checklist</button>';
  } else if (t === 'readiness') {
    title = 'Study abroad readiness';
    html = '<p>Mark what you’ve prepared to see what needs your attention next.</p>' + form(SITE.tools.readiness.map(esc).map((x,i) => select('r'+i, x, ['Not started','In progress','Prepared'])).join(''), 'Review readiness');
  } else if (t === 'consult') {
    title = 'Prepare a consultation';
    html = '<div class="notice">Save your questions and study preferences to bring to a consultation. Your summary stays on this device unless you share it.</div>' + form(countryField() + select('level','Intended study level',levels) + select('subject','Academic interest',subjects) + select('intake','Expected start',['Within 6 months','6–12 months','More than 12 months']) + `<label class="field">Questions to discuss<input name="questions" type="text" maxlength="300" placeholder="Optional questions"></label>`, 'Create consultation summary');
  } else return;
  $('modaltitle').textContent = title;
  $('modalbody').innerHTML = html;
  setMega(false);
  setMenu(false);
  $('modal').showModal();
  $('modal').scrollTop = 0;
  if (t === 'checklist') updateCheck();
  const toolForm = $('toolform');
  toolForm?.addEventListener('submit', e => {
    e.preventDefault();
    results(t, Object.fromEntries(new FormData(e.target)));
    const output = $('result');
    if (output.firstElementChild) {
      focusHeading(output.querySelector('h3') || output.firstElementChild);
      output.scrollIntoView({block:'nearest'});
    }
  });
  if (t === 'budget') setupBudgetFields(toolForm);
  if (t === 'timeline') {
    const month = toolForm.elements.month;
    if (month.type !== 'month') month.pattern = '[0-9]{4}-[0-9]{2}';
  }
}
function setupBudgetFields(form) {
  const {country, fx} = form.elements;
  const fields = ['tuition','scholarship','paid','living','upfront','fx'];
  const drafts = {};
  let current = country.value;
  const setCurrency = () => {
    $('budget-currency').textContent = `Amounts in ${D[current].currencyCode}`;
    fx.placeholder = `LKR per 1 ${D[current].currencyCode}`;
  };
  setCurrency();
  country.addEventListener('change', () => {
    drafts[current] = fields.map(name => form.elements[name].value);
    current = country.value;
    const draft = drafts[current] || ['0','0','0','0','0',''];
    fields.forEach((name, index) => form.elements[name].value = draft[index]);
    setCurrency();
    $('result').textContent = '';
  });
}
function downloadText(name, text) {
  const url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
function updateCheck() {
  const boxes = [...document.querySelectorAll('[data-check]')];
  const done = boxes.filter(x => x.checked);
  storage.set('evcheck', JSON.stringify(done.map(x => +x.dataset.check)));
  $('checkprogress').value = done.length;
  $('checkcount').textContent = `${done.length} of ${boxes.length} items prepared`;
}
function budgetChart(amounts, total) {
  if (total === 0) return '';
  const labels = ['Net tuition','Living','Upfront'];
  return `<div class="budget-chart"><div class="budget-bar" aria-hidden="true">${amounts.map((n,i) => `<span class="chart-${i}" style="width:${n/total*100}%"></span>`).join('')}</div><ul class="chart-legend">${amounts.map((n,i) => `<li><i class="chart-${i}" aria-hidden="true"></i>${labels[i]} ${Math.round(n/total*100)}%</li>`).join('')}</ul></div>`;
}
let exportText = '';
function results(t, v) {
  let body = '', txt = '';
  if (t === 'path') {
    const i = qualifications.indexOf(v.qual), j = levels.indexOf(v.level);
    const pathway = i === 0 ? 'Explore foundation or pathway programmes before degree-level study.'
      : i === 1 ? 'Explore undergraduate entry or a foundation pathway, depending on your grades.'
      : i === 2 ? 'Explore undergraduate entry or advanced standing; credit transfer depends on the institution.'
      : i === 3 ? 'Explore relevant taught or research postgraduate options, subject to your degree and entry requirements.'
      : 'Explore suitable research or specialist postgraduate study options.';
    const caut = j >= 2 && i < 3 ? 'Your selected postgraduate level generally requires further academic progression.' : '';
    body = `<h3>A study path to explore</h3><p><strong>${D[v.country].name} · ${esc(v.subject)}</strong></p><p>${pathway}</p>${caut ? `<p>${caut}</p>` : ''}<p>${v.english === 'Not started' ? 'Check English language requirements early.' : v.english === 'Test completed' ? 'Confirm that your test and scores are accepted.' : 'Allow time for your English test and results.'} ${v.intake === 'Within 6 months' ? 'Start by checking upcoming application deadlines.' : ''}</p><p>Next: verify entry requirements, accepted English qualifications, tuition and intake dates with the institution.</p>`;
    txt = `Study path: ${D[v.country].name}\nQualification: ${v.qual}\nIntended level: ${v.level}\nSubject: ${v.subject}\n${pathway}\n${caut}`;
  } else if (t === 'budget') {
    const a = +v.tuition, b = +v.scholarship, c = +v.paid, l = +v.living, u = +v.upfront, fx = +v.fx;
    if ([a,b,c,l,u,fx,(a+l+u)*fx].some(n => !Number.isFinite(n) || n < 0) || b > a || c > a - b + Number.EPSILON * Math.max(a,b,c) * 2 || fx <= 0) {
      $('result').innerHTML = '<div class="notice" role="alert">Check amounts: scholarship cannot exceed tuition, tuition paid cannot exceed net tuition, and the exchange rate must be positive. Enter finite, non-negative amounts.</div>';
      return;
    }
    const net = a - b, remaining = Math.max(0, net - c), first = net + l + u, unpaid = remaining + l + u, cur = D[v.country].currencyCode;
    const money = n => `${cur} ${n.toLocaleString('en',{maximumFractionDigits:2})} / LKR ${(n*fx).toLocaleString('en',{maximumFractionDigits:0})}`;
    body = `<h3>Estimated budget · ${D[v.country].name}</h3>${budgetChart([net,l,u], first)}<table><tbody><tr><th>Net first-year tuition</th><td>${money(net)}</td></tr><tr><th>Tuition already paid</th><td>${money(c)}</td></tr><tr><th>Remaining first-year tuition</th><td>${money(remaining)}</td></tr><tr><th>First-year living costs</th><td>${money(l)}</td></tr><tr><th>Other upfront expenses</th><td>${money(u)}</td></tr><tr><th>Estimated total first-year cost</th><td>${money(first)}</td></tr><tr><th>Estimated remaining cash requirement</th><td>${money(unpaid)}</td></tr></tbody></table><p class="disclaimer">For immigration financial evidence, use the official requirements for your destination. Count each expense once. The LKR figure uses the rate you entered.</p>`;
    txt = `Budget estimate ${D[v.country].name}\nNet tuition: ${money(net)}\nRemaining tuition: ${money(remaining)}\nLiving: ${money(l)}\nOther: ${money(u)}\nTotal: ${money(first)}\nRemaining cash: ${money(unpaid)}\nVisa financial evidence not calculated.`;
  } else if (t === 'timeline') {
    const [y, m] = v.month.split('-').map(Number);
    if (y < 100 || y > 9999 || m < 1 || m > 12 || !/^\d{4}-\d{2}$/.test(v.month)) {
      $('result').innerHTML = '<p class="notice" role="alert">Enter a valid start month in YYYY-MM format.</p>';
      return;
    }
    const now = new Date();
    const currentIndex = now.getFullYear() * 12 + now.getMonth();
    const baseMonth = y * 12 + m - 1;
    const fmt = n => new Date(y, m - 1 - n, 1).toLocaleDateString('en', {month:'long', year:'numeric'});
    const stages = [[12,'Research destinations and programmes'],[9,'Prepare academic documents and English language tests'],[6,'Review programme deadlines and submit applications'],[3,'Plan finances and confirm visa requirements'],[1,'Prepare departure and accommodation'],[0,'Target study commencement']];
    body = `<h3>Suggested timeline · ${D[v.country].name}</h3><table><tbody>${stages.map(([n,s]) => `<tr><th>${fmt(n)}</th><td>${s}${baseMonth - n < currentIndex ? ' <span class="past">Past month</span>' : ''}</td></tr>`).join('')}</tbody></table><p class="disclaimer">Use your institution’s deadlines and the latest official processing guidance to set your dates.</p>`;
    txt = stages.map(([n,s]) => `${fmt(n)}: ${s}`).join('\n');
  } else if (t === 'readiness') {
    const labels = ['Academic documents','English language preparation','Financial planning','Programme research','Application preparation'];
    const unfinished = labels.filter((x,i) => v['r'+i] !== 'Prepared');
    body = `<h3>${5 - unfinished.length} of 5 areas marked prepared</h3><progress class="meter" max="5" value="${5 - unfinished.length}" aria-label="Areas marked prepared"></progress><p>${unfinished.length ? 'Prioritize: ' + unfinished.join(', ') : 'Review your chosen institution’s requirements and verify your documents.'}</p><p class="disclaimer">Your answers show what you’ve prepared. Use your institution’s criteria and official immigration guidance to check eligibility.</p>`;
    txt = labels.map((s,i) => `${s}: ${v['r'+i]}`).join('\n');
  } else if (t === 'consult') {
    txt = `edventure consultation preparation\nDestination: ${D[v.country].name}\nStudy level: ${v.level}\nAcademic interest: ${v.subject}\nExpected start: ${v.intake}\nQuestions: ${v.questions || 'None specified'}\nNot submitted or booked.`;
    body = `<h3>Your consultation summary</h3><p>${esc(D[v.country].name)} · ${esc(v.level)} · ${esc(v.subject)}</p><p>Expected start: ${esc(v.intake)}</p><p>Questions: ${esc(v.questions || 'None specified')}</p><p class="disclaimer">Not sent to edventure. No appointment has been booked.</p>`;
  }
  exportText = txt;
  $('result').innerHTML = `<div class="result fade">${body}<div class="spacer"></div><button type="button" class="button button-quiet" id="exportresult">Save summary</button></div>`;
}

let photoSet = [];
let photoIndex = 0;

/* ---------- Motion preference ---------- */
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function motionIsReduced() { return reducedMotion.matches; }
function syncMotionPreference() {
  document.body.dataset.motion = motionIsReduced() ? 'reduced' : 'full';
  document.documentElement.classList.toggle('motion-ok', !motionIsReduced());
  document.dispatchEvent(new Event('destination-motion-change'));
}
function focusHeading(element) {
  if (!element) return;
  element.tabIndex = -1;
  element.focus({preventScroll:true});
}

/* ---------- Photo dialog ---------- */
function showPhoto(index) {
  photoIndex = (index + photoSet.length) % photoSet.length;
  const id = photoSet[photoIndex].dataset.photo;
  const [country, number] = id.split('-');
  const full = $('photo-full');
  full.classList.remove('swap');
  void full.offsetWidth;
  full.classList.add('swap');
  full.src = photoSource(country, number, true);
  full.style.setProperty('--head', photoHead[id]);
  full.alt = photoAlt[id];
  $('photo-title').textContent = D[country].name;
  $('photo-caption').textContent = `${photoIndex + 1} of ${photoSet.length} · ${photoAlt[id]}`;
}
function openPhoto(trigger) {
  photoSet = [...trigger.closest('.gallery').querySelectorAll('[data-photo]')];
  showPhoto(photoSet.indexOf(trigger));
  $('photo-dialog').showModal();
}
const photoDialog = $('photo-dialog');
function dismissOnBackdrop(event) {
  if (event.target !== event.currentTarget) return;
  const dialog = event.currentTarget;
  const {left, right, top, bottom} = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
}
photoDialog.addEventListener('click', dismissOnBackdrop);
$('close-photo').onclick = () => photoDialog.close();
$('photo-prev').onclick = () => showPhoto(photoIndex - 1);
$('photo-next').onclick = () => showPhoto(photoIndex + 1);
photoDialog.addEventListener('keydown', event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  showPhoto(photoIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
let swipeStart;
$('photo-full').addEventListener('pointerdown', e => { if (e.pointerType === 'touch') swipeStart = [e.clientX, e.clientY]; });
$('photo-full').addEventListener('pointercancel', () => { swipeStart = null; });
$('photo-full').addEventListener('pointerup', e => {
  if (!swipeStart) return;
  const dx = e.clientX - swipeStart[0], dy = e.clientY - swipeStart[1];
  swipeStart = null;
  if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.3) showPhoto(photoIndex + (dx < 0 ? 1 : -1));
});

/* ---------- FAQ ---------- */
// Answers are plain paragraphs; links are written [text](https://address) in content/faq.json.
const richText = paras => paras.map(p => `<p>${esc(p).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')}</p>`).join('');
const faqs = SITE.faq.map(f => [esc(f.q), richText(f.a)]);
$('faq-list').innerHTML = faqs.map(([q,a],i) => `<details class="faq-item" data-reveal style="--d:${i}"><summary>${q}<i aria-hidden="true"></i></summary><div class="faq-body"><div>${a}</div></div></details>`).join('');
faqMotion($('faq-list'));
// Answers open with a short glide (instantly with reduced motion). Shared with destination pages.
function faqMotion(list) { list.addEventListener('click', e => {
  const summary = e.target.closest('summary');
  if (!summary || motionIsReduced()) return;
  const item = summary.parentElement;
  const body = item.querySelector('.faq-body');
  e.preventDefault();
  if (item.dataset.animating) return;
  item.dataset.animating = '1';
  const opening = !item.open;
  if (opening) item.open = true;
  const full = body.scrollHeight;
  const anim = body.animate(
    {height: opening ? ['0px', full + 'px'] : [full + 'px', '0px'], opacity: opening ? [0, 1] : [1, 0]},
    {duration: 420, easing: 'cubic-bezier(.16,1,.3,1)'}
  );
  anim.onfinish = () => { if (!opening) item.open = false; delete item.dataset.animating; };
}); }

/* ---------- Destination menus ---------- */
// European countries are listed under Europe as small links; with no Europe card they get cards of their own.
const menuDests = placed('menu');
const underEurope = D.europe?.show.menu ? menuDests.filter(d => d.group === 'europe') : [];
const menuRow = d => ({key: d.key, href: destHref(d.key), name: esc(d.name), q: esc(d.desc), menu: d.menu,
  img: leadPhoto(d.key) ? photoSource(d.key, leadPhoto(d.key)) : d.landscape ? `assets/${d.landscape.file}-1600w.webp` : ''});
const destRows = menuDests.filter(d => !underEurope.includes(d)).map(d => ({...menuRow(d), subs: d.key === 'europe' ? underEurope : []}));
const subLinks = r => r.subs.map(x => `<a href="${destHref(x.key)}">${esc(x.name)}</a>`).join('');
const thumb = r => r.img ? `<img src="${r.img}" alt="" loading="lazy" width="828" height="466">` : routeArt('thumb-route', true);
// Its own menu photo (decision 52): a student from the destination at its landmark, by day and, in the dark theme, at
// night. The preview is drawn about 230 × 350 px on every screen it shows on (1,181 px and wider).
const menuPic = p => {
  const set = x => `${x.small} 640w, ${x.src} ${x.w}w`, sizes = '232px';
  return `<picture><source data-dark media="${darkMedia()}" srcset="${set(p.dark)}" sizes="${sizes}"><img src="${p.light.small}" srcset="${set(p.light)}" sizes="${sizes}" width="${p.light.w}" height="${p.light.h}" alt="" loading="lazy" decoding="async"></picture>`;
};
// The Destinations menu (decision 47): names on route nodes, Europe's countries in their own column, and one photo
// with the full description of the destination pointed at or focused (the photo repeats the link, so it is hidden
// from screen readers). Photos load one at a time, as each is shown.
const megaList = (id, label, rows) => `<div class="mega-col"><p class="mega-h" id="${id}">${label}</p><ul class="mega-list" role="list" aria-labelledby="${id}">${rows.map(r => `<li><a class="mega-link" href="${r.href}" data-mk="${r.key}"><span class="mega-node" aria-hidden="true"></span>${r.name}</a></li>`).join('')}</ul></div>`;
const megaInfo = Object.fromEntries([...destRows, ...underEurope.map(menuRow)].map(r => [r.key, r]));
$('mega-grid').classList.toggle('has-eu', underEurope.length > 0);
$('mega-grid').innerHTML = megaList('mega-h-dest', 'Destinations', destRows)
  + (underEurope.length ? megaList('mega-h-eu', `In ${esc(D.europe.name)}`, underEurope.map(menuRow)) : '')
  + '<figure class="mega-preview" aria-hidden="true"><span class="mega-pic"></span><figcaption><b class="mega-name"></b><span class="mega-desc"></span><span class="mega-meta"></span></figcaption></figure>';
function megaShow(k, fetchNow = true) {
  const r = megaInfo[k], fig = $('mega-grid').querySelector('.mega-preview');
  if (!r || fig.dataset.k === k) return;
  fig.dataset.k = k;
  fig.querySelector('.mega-name').innerHTML = r.name;
  fig.querySelector('.mega-desc').innerHTML = r.q;
  megaMeta(k);
  if (fetchNow) megaFetch(k);
  const pic = fig.querySelector('.mega-pic');
  pic.innerHTML = r.menu ? menuPic(r.menu) : thumb(r);
  const img = pic.querySelector('img');
  if (img) img.complete ? img.classList.add('is-ready') : img.addEventListener('load', () => img.classList.add('is-ready'), {once: true});
  for (const a of $('mega-grid').querySelectorAll('.mega-link')) a.classList.toggle('is-on', a.dataset.mk === k);
}
// Over the photo (decision 49): the weather and the time now in the destination's city, and the difference from Sri
// Lanka. The weather is this month's typical one (NASA POWER) until the live site's /api/weather answers (MET Norway).
// A region (Europe) has no one city, so it shows neither.
const megaWx = {};
function megaMeta(k) {
  const fig = $('mega-grid').querySelector('.mega-preview'), g = D[k]?.geo, box = fig.querySelector('.mega-meta');
  if (fig.dataset.k !== k) return;
  const w = g && (megaWx[k]?.to || typicalWx(g.months)), rows = [];
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg>`;
  if (w && WX_ICON[w.kind]) rows.push(`<span class="mega-chip">${icon(WX_ICON[w.kind])}${w.typical ? 'about ' : ''}${w.t}°</span>`);
  if (g && g.tz) {
    try {
      const now = new Date(), diff = zoneOffset(g.tz, now) - 330, m = Math.abs(diff), h = Math.floor(m / 60), r = m % 60;
      const gap = r === 30 ? `${h || ''}½ h` : r ? `${h} h ${r} min` : `${h} h`;
      const clock = new Intl.DateTimeFormat('en-GB', {timeZone: g.tz, hour: 'numeric', minute: '2-digit', hour12: true}).format(now).replace(/\s/g, ' ');
      rows.push(`<span class="mega-chip">${icon('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}${clock}<small>${diff ? `${gap} ${diff < 0 ? 'behind' : 'ahead'}` : 'same time'}</small></span>`);
    } catch {}
  }
  box.innerHTML = rows.join('');
  box.hidden = !rows.length;
}
// Kept up to date like a feed while the menu is open: the clock every 30 seconds, the weather whenever its reading is
// over 30 minutes old (the live site only; its /api/weather is cached for 30 minutes per place).
function megaFetch(k) {
  if (!window.EDV_PATHS || !D[k]?.geo || (megaWx[k] && Date.now() - megaWx[k].at < 30 * 60000)) return;
  megaWx[k] = {...megaWx[k], at: Date.now()};
  fetch(`/api/weather?k=${encodeURIComponent(k)}`).then(res => res.ok ? res.json() : null)
    .then(w => { if (w && w.to) { megaWx[k] = {to: w.to, at: Date.now()}; megaMeta(k); } }).catch(() => {});
}
setInterval(() => {
  const k = $('mega-grid').querySelector('.mega-preview')?.dataset.k;
  if (!k || $('dest-menu').hidden || document.hidden) return;
  megaMeta(k); megaFetch(k);
}, 30000);
for (const type of ['pointerover', 'focusin']) $('mega-grid').addEventListener(type, e => { const a = e.target.closest('[data-mk]'); if (a) megaShow(a.dataset.mk); });
if (destRows.length) megaShow(destRows[0].key, false);
$('sheet-dests').innerHTML = destRows.map(r => `<a class="sheet-dest" href="${r.href}">${thumb(r)}${r.name}</a>`).join('');
if (underEurope.length) $('sheet-dests').insertAdjacentHTML('afterend', `<p class="sheet-subs"><span>In ${esc(D.europe.name)}:</span>${subLinks({subs: underEurope})}</p>`);

/* ---------- Holidays and special hours in the footer (decision 51) ----------
   The next ones within three weeks, at most two, by Sri Lanka's date; the build writes them all, the page picks. */
{
  const el = document.querySelector('.foot-holiday[data-holidays]');
  if (el) try {
    const today = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Colombo'}).format(new Date());
    const soon = new Date(Date.parse(today + 'T00:00:00Z') + 21 * 864e5).toISOString().slice(0, 10);
    const day = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC'});
    const t = x => x.replace(/^0/, '');
    const next = JSON.parse(el.dataset.holidays).filter(h => h.date >= today && h.date <= soon).slice(0, 2);
    if (next.length) {
      el.innerHTML = next.map(h => esc(h.open ? `${day(h.date)}: open ${t(h.open)}–${t(h.close)}` : `Closed on ${day(h.date)}`) + (h.name ? ` (${esc(h.name)})` : '')).join('<br>');
      el.hidden = false;
    }
  } catch {}
}

/* ---------- Starting point (tabs) ---------- */
const paths = SITE.paths.map(p => ({tab: esc(p.tab), title: esc(p.title), lead: esc(p.lead), decisions: p.decisions.map(x => [esc(x.q), esc(x.a)]), routes: p.routes.map(esc), tools: p.tools, bg: p.bg}));
const toolName = Object.fromEntries(toolInfo.map(t => [t[0], t[1]]));
(function startingPoint() {
  const tabs = $('path-tabs'), panel = $('path-panel'), ink = tabs.querySelector('.seg-ink');
  const pics = paths.map(p => document.querySelector(`#path-bg [data-path="${p.bg}"]`));
  const showBg = i => pics.forEach((pic, n) => pic.classList.toggle('is-on', n === i));
  tabs.insertAdjacentHTML('beforeend', paths.map((p, i) => `<button class="seg-tab" type="button" role="tab" id="path-tab-${i}" aria-controls="path-panel" aria-selected="false" tabindex="-1">${p.tab}</button>`).join(''));
  const buttons = [...tabs.querySelectorAll('.seg-tab')];
  let index = -1;
  function placeInk() {
    const b = buttons[index];
    if (!b) return;
    ink.style.setProperty('--x', `${b.offsetLeft}px`);
    ink.style.setProperty('--w', `${b.offsetWidth}px`);
  }
  function show(i, focus) {
    if (i === index) return;
    index = i;
    const p = paths[i];
    buttons.forEach((b, n) => { b.setAttribute('aria-selected', String(n === i)); b.tabIndex = n === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', `path-tab-${i}`);
    showBg(i);
    panel.innerHTML = `<div class="path-main">
        <h3>${p.title}</h3>
        <p class="path-lead">${p.lead}</p>
        <div class="path-route">
          <svg class="path-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 20 C 170 4, 330 36, 500 20 S 830 4, 1000 20"/></svg>
          <ol class="path-decisions" role="list">${p.decisions.map(([q, a], n) => `<li style="--i:${n}"><span class="pd-node" aria-hidden="true">${String(n + 1).padStart(2, '0')}</span><strong>${q}</strong><span>${a}</span></li>`).join('')}</ol>
        </div>
        <div class="path-foot">
          <div><p class="path-label">Routes to explore</p><ul class="chips" role="list">${p.routes.map(r => `<li class="chip">${r}</li>`).join('')}</ul></div>
          <div><p class="path-label">Try first</p><div class="path-tools">${p.tools.map(t => `<button class="path-tool" type="button" data-tool="${t}"><span class="symbol">${toolIcon(t, 18)}</span>${toolName[t]}</button>`).join('')}</div></div>
          <a class="button" href="#book">Talk it through with us</a>
        </div>
      </div>`;
    if (!motionIsReduced()) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
    placeInk();
    if (focus) buttons[i].focus();
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('.seg-tab'); if (b) show(buttons.indexOf(b)); });
  // Pointing at a tab previews its background; leaving the tabs returns to the chosen one.
  tabs.addEventListener('pointerover', e => { const b = e.target.closest('.seg-tab'); if (b && e.pointerType === 'mouse') showBg(buttons.indexOf(b)); });
  tabs.addEventListener('pointerleave', () => showBg(index));
  tabs.addEventListener('keydown', e => {
    const moves = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1};
    let next;
    if (e.key in moves) next = (index + moves[e.key] + buttons.length) % buttons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = buttons.length - 1;
    else return;
    e.preventDefault();
    show(next, true);
  });
  addEventListener('resize', placeInk, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(placeInk).observe(tabs);
  show(0);
})();

/* ---------- How it works ---------- */
const howSteps = SITE.how.map(h => [esc(h.title), esc(h.body), esc(h.get), h.tool, esc(h.label)]);
$('how-steps').innerHTML = howSteps.map(([title, body, get, tool, label], i) => `<li class="how-step" style="--i:${i}">
  <span class="how-node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
  <h3><span class="sr-only">Step ${i + 1}: </span>${title}</h3>
  <p>${body}</p>
  <p class="how-get"><span>You leave with</span>${get}</p>
  <button class="text-link" type="button" data-tool="${tool}">${label} <span aria-hidden="true">→</span></button>
</li>`).join('');

/* ---------- Compare destinations ---------- */
// Typical patterns only. Years: [usual, longest]. Months: 1 = January; "some" = intakes only some courses offer.
const destFacts = Object.fromEntries(DESTS.map(d => [d.key, d.facts]));
/* A long route picker shows how many destinations it holds and offers arrows (v1.24): with 31 stops most sit
   off to the side, and sideways scrolling is hard to find with a mouse. The arrows move it by most of its width,
   and dim at each end; the edge fades only on the side with more to see. */
function routeCue(pick, n) {
  const sc = pick && pick.querySelector('.route-scroll');
  if (!sc) return;
  let bar = pick.querySelector('.route-more');
  if (!bar) {
    bar = document.createElement('div'); bar.className = 'route-more';
    const arrow = (d, label, path) => `<button class="route-arrow" type="button" data-dir="${d}" aria-label="${label}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    bar.innerHTML = `${arrow(-1, 'Show earlier destinations', 'M15 5l-7 7 7 7')}<span class="route-count"></span>${arrow(1, 'Show more destinations', 'M9 5l7 7-7 7')}`;
    sc.after(bar);
    bar.addEventListener('click', e => { const b = e.target.closest('.route-arrow'); if (b) sc.scrollBy({left: +b.dataset.dir * sc.clientWidth * 0.75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); });
    sc.addEventListener('scroll', () => requestAnimationFrame(update), {passive: true});
    addEventListener('resize', () => requestAnimationFrame(update), {passive: true});
  }
  function update() {
    const more = sc.scrollWidth > sc.clientWidth + 4, left = sc.scrollLeft > 4, right = sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 4;
    bar.hidden = !more;
    pick.classList.toggle('more-left', more && left);
    pick.classList.toggle('more-right', more && right);
    bar.querySelector('.route-count').textContent = `${n} destinations`;
    const [prev, next] = bar.querySelectorAll('.route-arrow');
    prev.disabled = !left; next.disabled = !right;
  }
  requestAnimationFrame(update);
}
(function compareDestinations() {
  const stops = $('cmp-stops'), run = $('cmp-run'), out = $('cmp');
  const all = placed('compare').map(d => d.key);
  // Compare needs two destinations; with fewer, the section and the links to it step aside.
  if (all.length < 2) { document.querySelectorAll('#compare, a[href="#compare"]').forEach(el => el.dataset.off = ''); return; }
  const sideName = ['left', 'right'];
  const monthShort = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthName = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const levelName = {ug:'Bachelor’s degree', pg:'Master’s degree'};
  let chosen = all.slice(0, 2);
  let older = 0;      // the side whose destination was picked first
  let level = 'ug';   // course level the student is comparing for
  let start = 0;      // month the student would like to start (1-12), 0 = not chosen
  function info(k) { return D[k]; }
  stops.innerHTML = all.map(k => `<button class="route-stop" type="button" data-cmp="${k}" aria-pressed="false"><span class="route-node" aria-hidden="true"></span><span class="route-name">${info(k).name}</span><span class="route-side"></span></button>`).join('');
  stops.parentElement.style.setProperty('--n', all.length);
  $('cmp-pick').classList.toggle('is-long', all.length > 6);
  routeCue($('cmp-pick'), all.length);

  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  // The next typical intake on or after the chosen month, and any earlier start some courses offer.
  function nextStart(k) {
    const f = destFacts[k], wait = m => (m - start + 12) % 12;
    const soonest = list => list.map(m => [wait(m), m]).sort((x, y) => x[0] - y[0])[0];
    const main = soonest(f.main), some = f.some.length ? soonest(f.some) : null;
    let text = main[0] === 0 ? `${monthName[start - 1]} is a main intake.` : `Next main intake: ${monthName[main[1] - 1]}, ${plural(main[0], 'month')} later.`;
    if (some && some[0] < main[0]) text += ` Some courses start in ${monthName[some[1] - 1]}${some[0] ? `, ${plural(some[0], 'month')} later` : ''}.`;
    return {text, month: main[1]};
  }
  function years([usual, longest]) {
    let bars = '';
    for (let y = 0; y < longest; y++) {
      const w = Math.min(1, longest - y), fill = Math.max(0, Math.min(usual - y, w)) / w;
      bars += `<i style="--w:${w};--f:${fill}"></i>`;
    }
    return `<span class="cmp-years" aria-hidden="true">${bars}</span>`;
  }
  function cell(slot, body, extra = '') { return `<div class="cmp-cell${extra}" role="cell" data-slot="${slot}">${body}</div>`; }
  function row(id, label, cells, after = '', sub = '') {
    return `<div class="cmp-row" role="row" data-row="${id}"><div class="cmp-label" role="rowheader"><span class="cmp-node" aria-hidden="true"></span><span>${label}${sub ? `<small>${sub}</small>` : ''}</span></div>${cells}${after}</div>`;
  }
  function planner() {
    const [a, b] = chosen;
    const dots = (k, slot) => monthShort.map((m, i) => {
      const f = destFacts[k], kind = f.main.includes(i + 1) ? 'is-main' : f.some.includes(i + 1) ? 'is-some' : '';
      if (!kind) return '';
      const next = start && nextStart(k).month === i + 1 ? ' is-next' : '';
      return `<i class="plan-dot ${kind}${next}" data-slot="${slot}" style="grid-column:${i + 1}"></i>`;
    }).join('');
    const legend = (k, slot) => `<span data-slot="${slot}"><span class="cmp-dot" aria-hidden="true"></span>${info(k).short}</span>`;
    return `<div class="cmp-row cmp-plan-row" role="row" data-row="plan"><div class="sr-only" role="rowheader">Plan your start</div><div class="cmp-plan" role="cell" aria-colspan="2">
      <div class="plan-head"><p id="plan-label">When would you like to start? <span>${start ? `Starting in ${monthName[start - 1]}.` : 'Pick a month.'}</span></p><p class="plan-legend" aria-hidden="true">${legend(a, 0)}${legend(b, 1)}</p></div>
      <div class="plan-grid${start ? ' has-pick' : ''}" style="--col:${start || 1}">
        <span class="plan-band" aria-hidden="true"></span>
        <span class="plan-lane" aria-hidden="true">${dots(a, 0)}</span>
        <span class="plan-months" role="group" aria-labelledby="plan-label">${monthShort.map((m, i) => `<button class="plan-month" type="button" data-month="${i + 1}" aria-pressed="${start === i + 1}" style="grid-column:${i + 1}">${m}<span class="sr-only">${monthName[i].slice(m.length)}</span></button>`).join('')}</span>
        <span class="plan-lane" aria-hidden="true">${dots(b, 1)}</span>
      </div>
    </div></div>`;
  }
  function board() {
    const [a, b] = chosen, A = info(a), B = info(b);
    const pair = fn => cell(0, fn(a, info(a), destFacts[a], b)) + cell(1, fn(b, info(b), destFacts[b], a));
    const links = (k, d) => `<span class="cmp-links">${d.show.page ? `<a class="text-link" href="${destHref(k)}">Explore<span class="sr-only"> ${esc(d.name)}</span>&nbsp;<span aria-hidden="true">→</span></a>` : ''}<a class="text-link" href="${esc(d.official[0].url)}" target="_blank" rel="noopener noreferrer">Visa guidance<span class="sr-only"> for ${d.name} (official site)</span>&nbsp;<span aria-hidden="true">↗</span></a></span>`;
    const head = (k, d, slot) => `<div class="cmp-side" role="columnheader" data-slot="${slot}"><h3><span class="cmp-dot" aria-hidden="true"></span>${d.name}<span class="sr-only"> (${sideName[slot]} column)</span></h3>${links(k, d)}</div>`;
    const usual = k => destFacts[k][level + 'Y'][0];
    const length = (k, d, f, other) => `<p class="cmp-line"><b class="cmp-big">${f[level + 'Short']}</b>${years(f[level + 'Y'])}${usual(k) < usual(other) ? '<span class="cmp-flag">Usually shorter</span>' : ''}</p>${f[level] === `Usually ${f[level + 'Short']}` ? '' : `<p class="cmp-detail">${f[level]}</p>`}`;
    const chips = (k, f) => monthShort.map((m, i) => f.main.includes(i + 1) ? `<span class="cmp-month is-main">${m}</span>` : f.some.includes(i + 1) ? `<span class="cmp-month is-some">${m}<span class="sr-only"> (some courses)</span></span>` : '').join('');
    const starts = (k, d, f) => `<p class="cmp-months">${chips(k, f)}<span class="sr-only">${f.intakes}.</span></p>${start ? `<p class="cmp-result">${nextStart(k).text}</p>` : ''}`;
    const city = s => s.split(' · ').map(c => `<span class="cmp-city">${c}</span>`).join('');
    const money = (k, d) => `<p class="cmp-line"><b class="cmp-big">${d.currency}</b></p><p class="cmp-cities">${city(d.cities)}</p>`;
    return `<div class="cmp-row cmp-top" role="row"><div class="cmp-label" role="columnheader"><span class="cmp-node" aria-hidden="true"></span><span>Comparing</span></div>${head(a, A, 0)}${head(b, B, 1)}</div>`
      + row('length', 'Course length', pair(length), '', levelName[level])
      + row('starts', 'Start dates', pair(starts), '', 'Main intakes')
      + planner()
      + row('money', 'Currency and cities', pair(money))
      + row('ask', 'Ask before you apply', pair((k, d) => `<p class="cmp-ask">${esc(d.ask)}</p>`));
  }
  function render(changed = [], focusMonth) {
    for (const s of stops.querySelectorAll('[data-cmp]')) {
      const slot = chosen.indexOf(s.dataset.cmp);
      s.setAttribute('aria-pressed', String(slot >= 0));
      s.dataset.slot = slot >= 0 ? slot : '';
      s.querySelector('.route-side').textContent = slot >= 0 ? (slot ? 'Right' : 'Left') : '';
    }
    for (const b of document.querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', String(b.dataset.level === level));
    // The lit stretch of route runs between the two chosen stops.
    const ia = all.indexOf(chosen[0]), ib = all.indexOf(chosen[1]), lo = Math.min(ia, ib), hi = Math.max(ia, ib);
    run.style.transform = `translateX(${lo / (all.length - 1) * 100}%) scaleX(${(hi - lo) / (all.length - 1)})`;
    run.classList.toggle('is-reversed', ia > ib);
    out.setAttribute('aria-label', `${info(chosen[0]).name} compared with ${info(chosen[1]).name}`);
    out.innerHTML = board();
    if (!motionIsReduced()) for (const sel of changed) out.querySelectorAll(sel).forEach(el => el.classList.add('swap'));
    // Re-rendering replaces the month buttons, so keep keyboard focus on the month just chosen.
    if (focusMonth) out.querySelector(`[data-month="${focusMonth}"]`)?.focus();
  }
  function announce(text) { $('cmp-status').textContent = text; }
  const pairText = () => `${info(chosen[0]).name} on the left and ${info(chosen[1]).name} on the right`;
  stops.addEventListener('click', e => {
    const b = e.target.closest('[data-cmp]');
    if (!b || chosen.includes(b.dataset.cmp)) return; // already compared: keep both columns on screen
    // The new choice replaces the one picked first, on its side; the other column stays put.
    const slot = older;
    chosen[slot] = b.dataset.cmp;
    older = 1 - slot;
    render([`.cmp-cell[data-slot="${slot}"]`, `.cmp-side[data-slot="${slot}"]`, `.plan-dot[data-slot="${slot}"]`]);
    announce(`Comparing ${pairText()}.`);
  });
  $('cmp-swap').addEventListener('click', () => {
    chosen = [chosen[1], chosen[0]];
    older = 1 - older;
    render(['.cmp-cell', '.cmp-side', '.plan-dot']);
    announce(`Swapped. Comparing ${pairText()}.`);
  });
  document.querySelector('.cmp-level').addEventListener('click', e => {
    const b = e.target.closest('[data-level]');
    if (!b || b.dataset.level === level) return;
    level = b.dataset.level;
    render(['[data-row="length"] .cmp-cell']);
    announce(`Showing course length for a ${levelName[level].toLowerCase()}.`);
  });
  out.addEventListener('click', e => {
    const b = e.target.closest('[data-month]');
    if (!b) return;
    const m = Number(b.dataset.month);
    start = start === m ? 0 : m;
    render(start ? ['.cmp-result', '.plan-dot.is-next'] : [], m);
    announce(start ? `Starting in ${monthName[start - 1]}. ${chosen.map(k => `${info(k).name}: ${nextStart(k).text}`).join(' ')}` : 'Start month cleared.');
  });
  render();
  announce(`Comparing ${pairText()}.`);
})();

/* ---------- For parents ---------- */
const concerns = SITE.parents.map(c => [esc(c.q), esc(c.a), [c.action, esc(c.label)]]);
(function parentConcerns() {
  const box = $('concerns');
  box.innerHTML = concerns.map(([q, a, [action, label]], i) => `<div class="concern" style="--i:${i}">
    <h3><button type="button" class="concern-q" aria-expanded="${i === 0}" aria-controls="concern-${i}" id="concern-q-${i}">${q}<i aria-hidden="true"></i></button></h3>
    <div class="concern-a" id="concern-${i}" role="region" aria-labelledby="concern-q-${i}"${i === 0 ? '' : ' hidden'}><div><p>${a}</p>${action.startsWith('#') ? `<a class="text-link" href="${action}"${action === '#book' ? ' data-parent' : ''}>${label} <span aria-hidden="true">→</span></a>` : `<button class="text-link" type="button" data-tool="${action}">${label} <span aria-hidden="true">→</span></button>`}</div></div>
  </div>`).join('');
  concernToggle(box);
})();
// One answer open at a time. Shared with the parents' part of destination pages.
function concernToggle(box) {
  box.addEventListener('click', e => {
    const q = e.target.closest('.concern-q');
    if (!q) return;
    const open = q.getAttribute('aria-expanded') !== 'true';
    for (const other of box.querySelectorAll('.concern-q')) {
      const on = other === q && open;
      other.setAttribute('aria-expanded', String(on));
      const panel = $(other.getAttribute('aria-controls'));
      if (on) { panel.hidden = false; if (!motionIsReduced()) panel.animate({opacity:[0,1], transform:['translateY(-6px)','none']}, {duration:320, easing:'cubic-bezier(.16,1,.3,1)'}); }
      else panel.hidden = true;
    }
  });
}

/* ---------- Student stories ----------
   Real stories only, from content/stories.json (`real`), edited in the admin. A story shows only when the student
   has agreed to share it, in their own words, with the date they agreed in `consent`. Never invent, combine or
   polish a story, and never add star ratings or scores. Until the first story is added the section explains,
   honestly, that stories are on their way.
   Sample stories (owner request, v1.10; `samples`) preview the layout and are labelled as samples on the page, never
   presented as real reviews. They show only while there is no real story and `showSamples` is on; the first real
   story replaces all of them. Turn them off before the site goes public. Samples use common first names only,
   never a real university, no claimed outcome, and initials instead of photos. */
const stories = SITE.stories.real;
const SHOW_SAMPLE_STORIES = SITE.stories.showSamples;
const sampleStories = SITE.stories.samples;
(function studentStories() {
  const box = $('stories-ui'), status = $('story-status');
  const real = stories.filter(s => s && s.consent && s.name && s.quote);
  const samples = !real.length && SHOW_SAMPLE_STORIES;
  const list = real.length ? real : samples ? sampleStories : [];
  const where = s => s.place || D[s.country]?.name || '';
  const destLabel = k => D[k]?.name || k;
  const shortPlace = s => s.place || D[s.country]?.short || '';
  const journey = (from, to, pending) => `<p class="story-journey${pending ? ' is-pending' : ''}"><span class="sj-end sj-from">${esc(from)}</span><span class="sj-line" aria-hidden="true"><i></i></span><span class="sr-only"> to </span><span class="sj-end sj-to">${esc(to)}</span></p>`;

  if (!list.length) {
    box.innerHTML = `<div class="story-empty">
      ${journey('Sri Lanka', 'Your university', true)}
      <div class="story-empty-copy">
        <h3>Real stories, coming soon.</h3>
        <p>Stories from students we’ve advised will appear here. Each one is shared with the student’s permission, in their own words, with nothing added. You won’t find star ratings or made-up quotes on this page.</p>
      </div>
      <div class="story-empty-side">
        <p class="path-label">Each story will tell you</p>
        <ul class="chips" role="list"><li class="chip">Where they studied, and what</li><li class="chip">What helped them decide</li><li class="chip">What they’d tell you now</li></ul>
        <div class="actions"><a class="button" href="#book">Book a consultation</a><button class="button button-quiet" type="button" data-tool="path">Find my study path</button></div>
      </div>
    </div>`;
    return;
  }

  $('stories-lede').textContent = samples
    ? 'Each story will show a student’s journey, their course and their own words, shared with their permission. Until the first ones arrive, the stories below are samples.'
    : 'Students we’ve advised, on what helped them decide and what they’d tell you now. Each story is shared with permission, in the student’s own words.';
  const dests = [...new Set(list.map(s => s.country))];
  const count = n => `<span class="story-count" aria-hidden="true">${n}</span><span class="sr-only"> (${n} ${n === 1 ? 'story' : 'stories'})</span>`;
  box.innerHTML = `${dests.length > 1 ? `<div class="story-filter" role="group" aria-label="Show stories from">${[['all', 'All destinations', list.length], ...dests.map(k => [k, destLabel(k), list.filter(s => s.country === k).length])].map(([k, label, n]) => `<button class="pill" type="button" data-filter="${esc(k)}" aria-pressed="${k === 'all'}">${esc(label)}${count(n)}</button>`).join('')}</div>` : ''}
    ${samples ? '<p class="story-sample-note"><span aria-hidden="true"></span>Sample stories, shown to preview this section. They are not real reviews and will be replaced by real students’ own words.</p>' : ''}
    <div class="story-stage"><div class="story-route" role="tablist" aria-label="${samples ? 'Sample student stories' : 'Student stories'}" id="story-tabs"></div><div class="story-panel" id="story-panel" role="tabpanel" tabindex="0"></div></div>`;
  const tabs = $('story-tabs'), panel = $('story-panel');
  let shown = list, index = 0;

  function renderTabs() {
    tabs.innerHTML = shown.map((s, i) => `<button class="story-tab" type="button" role="tab" id="story-tab-${i}" aria-controls="story-panel" aria-selected="false" tabindex="-1"><span class="story-node" aria-hidden="true"></span><span class="story-who"><strong>${esc(s.name)}</strong><small>${esc([samples ? 'Sample' : '', where(s), s.intake].filter(Boolean).join(' · '))}</small></span></button>`).join('');
  }
  const arrow = d => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="${d > 0 ? 'M5 12h13m-5-5 5 5-5 5' : 'M19 12H6m5-5-5 5 5 5'}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function show(i, focusTab, focusStep) {
    index = (i + shown.length) % shown.length;
    const s = shown[index];
    [...tabs.children].forEach((t, n) => { t.setAttribute('aria-selected', String(n === index)); t.tabIndex = n === index ? 0 : -1; });
    panel.setAttribute('aria-labelledby', `story-tab-${index}`);
    const href = D[s.country]?.show.page ? destHref(s.country) : '';
    const explore = D[s.country] ? `Explore ${D[s.country].the}${D[s.country].name}` : '';
    // The student's own cut-out photo on a route node; samples show an outline where a real photo would go.
    const portrait = s.photo ? `<div class="story-portrait"><img src="${esc(s.photo)}" alt="" width="800" height="1000" loading="lazy" decoding="async"></div>`
      : samples ? `<div class="story-portrait is-placeholder" aria-hidden="true"><svg viewBox="0 0 160 170" focusable="false"><circle cx="80" cy="66" r="25"/><path d="M30 168c3-38 24-58 50-58s47 20 50 58"/></svg><span>Student’s own photo</span></div>` : '';
    panel.classList.toggle('has-portrait', !!portrait);
    panel.innerHTML = `${portrait}${journey(s.from || 'Sri Lanka', [s.city, shortPlace(s)].filter(Boolean).join(', '))}
      <figure class="story-figure">
        ${samples ? '<p class="story-sample-tag">Sample story</p>' : ''}<blockquote class="story-quote"><p>${esc(s.quote)}</p></blockquote>
        <figcaption class="story-meta">${s.photo ? `<span class="story-photo" aria-hidden="true"><img src="${esc(s.photo)}" alt="" width="52" height="52" loading="lazy" decoding="async"></span>` : `<span class="story-initial" aria-hidden="true">${esc(s.name.trim().charAt(0))}</span>`}<span><strong>${esc(s.name)}</strong>${s.course || s.university ? `<span>${esc([s.course, s.university].filter(Boolean).join(', '))}</span>` : ''}${s.intake ? `<span>Started ${esc(s.intake)}</span>` : ''}</span></figcaption>
      </figure>
      <div class="story-foot">${shown.length > 1 ? `<div class="story-steps"><button class="story-step" type="button" data-step="-1" aria-label="Previous story">${arrow(-1)}</button><span class="story-pos">${index + 1} of ${shown.length}</span><button class="story-step" type="button" data-step="1" aria-label="Next story">${arrow(1)}</button></div>` : '<span></span>'}${href ? `<a class="text-link" href="${href}">${esc(explore)} <span aria-hidden="true">→</span></a>` : ''}</div>`;
    if (!motionIsReduced()) { panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap'); }
    // Keep the chosen story in view inside the list, without moving the page.
    const tab = tabs.children[index];
    if (tabs.scrollHeight > tabs.clientHeight + 1 || tabs.scrollWidth > tabs.clientWidth + 1) tabs.scrollTo({top: tab.offsetTop - tabs.clientHeight / 2 + tab.offsetHeight / 2, left: tab.offsetLeft - 16, behavior: motionIsReduced() ? 'instant' : 'smooth'});
    if (focusTab) tab.focus();
    if (focusStep) panel.querySelector(`[data-step="${focusStep}"]`)?.focus();
  }
  box.addEventListener('click', e => {
    const f = e.target.closest('[data-filter]');
    if (f) {
      const k = f.dataset.filter;
      box.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === f)));
      shown = k === 'all' ? list : list.filter(s => s.country === k);
      renderTabs();
      show(0);
      status.textContent = `Showing ${shown.length} ${shown.length === 1 ? 'story' : 'stories'}${k === 'all' ? '' : ` from ${k === 'uk' ? 'the ' : ''}${destLabel(k)}`}.`;
      return;
    }
    const tab = e.target.closest('.story-tab');
    if (tab) { show([...tabs.children].indexOf(tab)); return; }
    const step = e.target.closest('[data-step]');
    if (step) {
      show(index + +step.dataset.step, false, step.dataset.step);
      status.textContent = `Story ${index + 1} of ${shown.length}: ${shown[index].name}.`;
    }
  });
  tabs.addEventListener('keydown', e => {
    const moves = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1};
    let next;
    if (e.key in moves) next = index + moves[e.key];
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = shown.length - 1;
    else return;
    e.preventDefault();
    show(next, true);
  });
  renderTabs();
  show(0);
})();

/* ---------- Book a consultation ----------
   Set one of these to receive requests. Until then, the form prepares a
   summary the visitor can save, and says plainly that nothing was sent.
   collect:  send each request to the admin's Inquiries screen (/api/inquiry on the host), which keeps it and
             forwards it to the owner's email, sheet or CRM (tools/leads.js). If that fails, the options below are
             tried, and failing those the visitor keeps a summary and is told nothing was sent.
   endpoint: a form service URL that accepts a JSON POST
   whatsapp: the number in international format, digits only (for example 94XXXXXXXXX)
   email:    the address that should receive requests */
const CONTACT = SITE.contact || {endpoint: '', whatsapp: '', email: '', collect: false};
(function booking() {
  const formEl = $('book-form'), done = $('book-done'), error = $('book-error'), opened = Date.now();
  const destinations = [...placed('booking').map(d => [d.key, esc(d.name)]), ['unsure', 'Not sure yet']];
  $('book-destination').innerHTML = destinations.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  $('book-level').innerHTML = options([...levels, 'Not sure yet'], 'Bachelor’s degree');
  $('book-start').innerHTML = options(['Within 6 months', '6–12 months', 'More than 12 months', 'Not sure yet'], '6–12 months');
  function summary(v) {
    const dest = destinations.find(([k]) => k === v.destination)?.[1] || 'Not sure yet';
    return `Consultation request\nName: ${v.name}\nPhone: ${v.phone}${v.email ? `\nEmail: ${v.email}` : ''}\nDestination: ${dest}\nStudy level: ${v.level}\nHoping to start: ${v.start}${v.parent ? '\nRequested by a parent or guardian' : ''}`;
  }
  function finish(html) {
    formEl.hidden = true;
    done.innerHTML = html;
    done.hidden = false;
    done.focus();
  }
  formEl.addEventListener('submit', async e => {
    e.preventDefault();
    if (formEl.querySelector('[type=submit]').getAttribute('aria-disabled') === 'true') return;   // already sending
    const v = Object.fromEntries(new FormData(formEl));
    v.name = (v.name || '').trim();
    v.phone = (v.phone || '').trim();
    v.email = (v.email || '').trim();
    const digits = v.phone.replace(/\D/g, '');
    const problems = [];
    if (!v.name) problems.push(['name', 'Add your name.']);
    if (digits.length < 9 || digits.length > 15 || /[^\d\s+()-]/.test(v.phone)) problems.push(['phone', 'Add a phone number we can call or message, with at least 9 digits.']);
    if (v.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) problems.push(['email', 'Check your email address, or leave it empty.']);
    for (const field of formEl.querySelectorAll('input')) field.removeAttribute('aria-invalid');
    if (problems.length) {
      error.textContent = problems.map(p => p[1]).join(' ');
      error.hidden = false;
      for (const [name] of problems) formEl.elements[name].setAttribute('aria-invalid', 'true');
      formEl.elements[problems[0][0]].focus();
      return;
    }
    error.hidden = true;
    const text = summary(v);
    const first = esc(v.name.split(/\s+/)[0]);
    if (CONTACT.collect) {
      const button = formEl.querySelector('[type=submit]');
      button.setAttribute('aria-disabled', 'true');
      button.textContent = 'Sending…';
      let sent = false;
      try {
        const res = await fetch('/api/inquiry', {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'},
          body: JSON.stringify({name: v.name, phone: v.phone, email: v.email, destination: v.destination, destinationName: D[v.destination]?.name || 'Not sure yet', level: v.level, start: v.start,
            parent: !!v.parent, website: v.website || '', t: opened, page: location.hash || '#home'})});
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) sent = true;
        else if (res.status === 400 && data.field && formEl.elements[data.field]) {
          error.textContent = data.error; error.hidden = false;
          formEl.elements[data.field].setAttribute('aria-invalid', 'true'); formEl.elements[data.field].focus();
          return;
        }
      } catch {}
      finally { button.removeAttribute('aria-disabled'); button.textContent = 'Request my consultation'; }
      if (sent) {
        track('lead', {destination: v.destination || ''});
        finish(`<span class="done-mark" aria-hidden="true"></span><h3>Thank you, ${first}.</h3><p>Your request has been sent. We’ll contact you on ${esc(v.phone)} to arrange a time.</p>`);
        return;
      }
      // Not sent: the other ways below, if the owner set any; otherwise the summary, and an honest note.
      if (!CONTACT.endpoint && !CONTACT.whatsapp && !CONTACT.email) {
        exportText = text;
        currentTool = 'consultation-request';
        finish(`<span class="done-mark" aria-hidden="true"></span><h3>Your request is ready, ${first}.</h3><p>It couldn’t be sent just now, so nothing has been sent. Save your summary and share it when you contact edventure, or try again later.</p><button class="button button-quiet" type="button" id="exportresult">Save my summary</button>`);
        return;
      }
    }
    if (CONTACT.endpoint) {
      const button = formEl.querySelector('[type=submit]');
      button.setAttribute('aria-disabled', 'true');
      button.textContent = 'Sending…';
      try {
        const res = await fetch(CONTACT.endpoint, {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body: JSON.stringify({...v, message: text})});
        if (!res.ok) throw new Error(res.status);
        track('lead', {destination: v.destination || ''});
        finish(`<span class="done-mark" aria-hidden="true"></span><h3>Thank you, ${first}.</h3><p>Your request has been sent. We’ll contact you on ${esc(v.phone)} to arrange a time.</p>`);
      } catch {
        error.textContent = 'Your request didn’t send. Check your connection and try again.';
        error.hidden = false;
      } finally {
        button.removeAttribute('aria-disabled');
        button.textContent = 'Request my consultation';
      }
      return;
    }
    if (CONTACT.whatsapp) {
      track('contact', {method: 'whatsapp'});
      open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      finish(`<span class="done-mark" aria-hidden="true"></span><h3>Nearly done, ${first}.</h3><p>Your message is ready in WhatsApp. Press send there to finish your request.</p>`);
      return;
    }
    if (CONTACT.email) {
      track('contact', {method: 'email'});
      location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Consultation request')}&body=${encodeURIComponent(text)}`;
      finish(`<span class="done-mark" aria-hidden="true"></span><h3>Nearly done, ${first}.</h3><p>Your email is ready. Send it from your mail app to finish your request.</p>`);
      return;
    }
    exportText = text;
    currentTool = 'consultation-request';
    finish(`<span class="done-mark" aria-hidden="true"></span><h3>Your request is ready, ${first}.</h3><p>Online booking isn’t connected on this site yet, so nothing has been sent. Save your summary and share it when you contact edventure.</p><button class="button button-quiet" type="button" id="exportresult">Save my summary</button>`);
  });
  formEl.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); } });
  // Links that lead to the form can preselect it.
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href="#book"]');
    if (!link) return;
    track('book_click', {from: link.closest('section[id], [id^="dest-"], .site-header, #sticky-cta')?.id || (document.body.classList.contains('on-subpage') ? 'destination page' : 'page'), destination: link.dataset.dest || ''});
    if (link.hasAttribute('data-parent')) $('book-parent').checked = true;
    if (link.dataset.dest) $('book-destination').value = link.dataset.dest;
  });
})();

/* ---------- Mobile call-to-action bar ---------- */
(function stickyCta() {
  const bar = $('sticky-cta');
  if (!('IntersectionObserver' in window)) return;
  const seen = new Map();
  const update = () => bar.classList.toggle('show', !$('homepage').classList.contains('hide') && ![...seen.values()].some(Boolean));
  const io = new IntersectionObserver(entries => {
    for (const entry of entries) seen.set(entry.target, entry.isIntersecting);
    update();
  });
  ['destinations', 'book'].forEach(id => io.observe($(id)));
  document.addEventListener('page-change', update);
})();

/* ---------- Quick estimator ---------- */
(function quickEstimator() {
  const formEl = $('quick');
  const sel = $('quick-country');
  sel.innerHTML = countryOptions(keys[0]);
  $('quick-icon').innerHTML = toolIcon('budget');
  const figure = $('quick-figure'), sub = $('quick-sub');
  const bars = formEl.closest('.bento-feature').querySelectorAll('.quick-bar span');
  let shown = 0, frame = 0;
  const num = v => { const n = parseFloat(v); return Number.isFinite(n) && n >= 0 ? n : 0; };
  function countTo(target, format) {
    cancelAnimationFrame(frame);
    if (motionIsReduced()) { shown = target; figure.textContent = format(target); return; }
    const from = shown, start = performance.now(), dur = 650;
    const step = now => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      shown = from + (target - from) * e;
      figure.textContent = format(shown);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  function update() {
    const cur = D[sel.value]?.currencyCode || '';
    formEl.querySelectorAll('.cur').forEach(el => el.textContent = cur);
    const f = formEl.elements;
    const parts = [num(f.tuition.value), num(f.living.value), num(f.upfront.value)];
    const total = parts.reduce((a,b) => a + b, 0);
    const fx = num(f.fx.value);
    parts.forEach((p,i) => bars[i].style.width = total ? `${p / total * 100}%` : '0');
    if (!total) {
      cancelAnimationFrame(frame); shown = 0;
      figure.textContent = 'Add your figures';
      sub.textContent = 'Your total appears here as you type.';
      return;
    }
    const round = n => Math.round(n).toLocaleString('en');
    if (fx > 0) {
      countTo(total * fx, n => `LKR ${round(n)}`);
      sub.textContent = `${cur} ${round(total)} at ${fx.toLocaleString('en')} LKR per ${cur}. Tuition ${Math.round(parts[0]/total*100)}%, living ${Math.round(parts[1]/total*100)}%, one-off ${Math.round(parts[2]/total*100)}%.`;
    } else {
      countTo(total, n => `${cur} ${round(n)}`);
      sub.textContent = 'Add your exchange rate to see the total in rupees.';
    }
  }
  formEl.addEventListener('input', update);
  formEl.addEventListener('submit', e => e.preventDefault());
  sel.addEventListener('change', () => { active = sel.value; update(); });
  update();
})();

/* ---------- Tool card spotlight ---------- */
document.addEventListener('pointermove', e => {
  const card = e.target.closest?.('[data-spot]');
  if (!card) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
}, {passive:true});

/* ---------- Section photos wait for the hero's first scene (v1.23) ----------
   Until the hero's first scene has its photos (parallax.js: hero-first), the home page's section photos are not
   fetched: .photos-wait (set in index.html) hides them, so the browser's own lazy loading leaves them alone too. On a
   slow phone connection the first scene then arrives in about half the time. A visitor who scrolls on gets them at
   once, and they come after 2.5 s whatever happens (v1.25: was 6 s, which on a slower host left them waiting until the
   visitor scrolled). The same files at the same sizes: nothing is smaller or re-compressed. */
const sectionPhotos = new Promise(done => {
  const root = document.documentElement;
  if (!root.classList.contains('photos-wait')) return done();
  const go = () => { removeEventListener('scroll', onScroll); root.classList.remove('photos-wait'); done(); };
  const onScroll = () => { if (scrollY > innerHeight * .3) go(); };
  document.addEventListener('hero-first', go, {once: true});
  addEventListener('scroll', onScroll, {passive: true});
  setTimeout(go, 2500);
});

/* ---------- Background parallax and pointer effects ----------
   Scroll: .bleed-media drifts with a CSS scroll timeline; browsers without one get a light
   script fallback. Pointer (mouse with motion allowed only): [data-depth] layers ease toward
   the cursor, cards tilt, and section buttons lean toward the cursor. Everything here writes
   translate, transform or custom properties used only by transform. */
(function sectionMotion() {
  const root = document.documentElement;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const scrollTimeline = window.CSS?.supports?.('animation-timeline: view()');
  const sections = [...document.querySelectorAll('#homepage .has-bleed')];
  const depthLayers = new Map(sections.map(sec => [sec, [...sec.querySelectorAll('[data-depth]')].map(el => [el, +el.dataset.depth || 1])]));
  const visible = new Set();
  let enabled = false;

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
        // Scroll animations run only near the viewport, so off-screen sections cost nothing per frame.
        e.target.classList.toggle('is-near', e.isIntersecting);
      }
      if (!scrollTimeline) queueDrift();
    }, {rootMargin:'10% 0px'});
    sections.forEach(sec => io.observe(sec));
    // Decode background photos before they scroll into view, so painting them never stalls a frame (once the hero's
    // first scene has arrived: sectionPhotos).
    const early = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        early.unobserve(e.target);
        sectionPhotos.then(() => e.target.querySelectorAll('.bleed img').forEach(img => { img.loading = 'eager'; img.decode?.().catch(() => {}); }));
      }
    }, {rootMargin:'200% 0px'});
    sections.forEach(sec => early.observe(sec));
  } else sections.forEach(sec => { visible.add(sec); sec.classList.add('is-near'); });

  /* Pointer depth: ease toward the cursor, stop the loop once settled. */
  let tx = 0, ty = 0, cx = 0, cy = 0, frame = 0;
  function tick() {
    frame = 0;
    cx += (tx - cx) * .07;
    cy += (ty - cy) * .07;
    for (const sec of visible) for (const [el, d] of depthLayers.get(sec) || []) {
      el.style.translate = `${(-cx * d * 10).toFixed(2)}px ${(-cy * d * 7).toFixed(2)}px`;
    }
    if (Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001) frame = requestAnimationFrame(tick);
  }
  addEventListener('pointermove', e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    tx = e.clientX / innerWidth * 2 - 1;
    ty = e.clientY / innerHeight * 2 - 1;
    if (!frame && visible.size) frame = requestAnimationFrame(tick);
  }, {passive:true});

  /* Card tilt and magnetic buttons, by delegation so re-rendered cards and buttons join in. */
  const tiltable = '.promise, .bento-tools .tool';
  const magnetic = '#homepage .section .button:not([type=submit])';
  let tiltCard = null, magnet = null;
  function clearTilt() {
    if (!tiltCard) return;
    tiltCard.style.removeProperty('--rx');
    tiltCard.style.removeProperty('--ry');
    tiltCard = null;
  }
  function clearMagnet() {
    if (!magnet) return;
    magnet.style.translate = '';
    magnet = null;
  }
  document.addEventListener('pointermove', e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const card = e.target.closest?.(tiltable);
    if (card !== tiltCard) clearTilt();
    if (card) {
      tiltCard = card;
      const r = card.getBoundingClientRect();
      const amount = r.width > 420 ? 2.5 : 6;
      card.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - .5) * amount).toFixed(2)}deg`);
      card.style.setProperty('--rx', `${((.5 - (e.clientY - r.top) / r.height) * amount * .8).toFixed(2)}deg`);
    }
    const button = e.target.closest?.(magnetic);
    if (button !== magnet) clearMagnet();
    if (button) {
      magnet = button;
      const r = button.getBoundingClientRect();
      button.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`;
    }
  }, {passive:true});
  document.documentElement.addEventListener('pointerleave', () => { clearTilt(); clearMagnet(); tx = 0; ty = 0; if (enabled && !frame) frame = requestAnimationFrame(tick); });

  /* Scroll drift fallback for browsers without scroll timelines. */
  let driftFrame = 0;
  function drift() {
    driftFrame = 0;
    if (motionIsReduced()) return;
    const moves = [];
    for (const sec of visible) for (const media of sec.querySelectorAll('.bleed-media')) {
      const r = media.parentElement.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      moves.push([media, `translate3d(0,${((p - .5) * 14).toFixed(2)}%,0)`]);
    }
    for (const [media, value] of moves) media.style.transform = value;
  }
  function queueDrift() { if (!driftFrame) driftFrame = requestAnimationFrame(drift); }
  if (!scrollTimeline) addEventListener('scroll', queueDrift, {passive:true});

  function sync() {
    enabled = !motionIsReduced() && fine.matches;
    root.classList.toggle('pointer-fx', enabled);
    if (enabled) return;
    cancelAnimationFrame(frame);
    frame = 0; tx = ty = cx = cy = 0;
    clearTilt(); clearMagnet();
    for (const list of depthLayers.values()) for (const [el] of list) el.style.translate = '';
    if (motionIsReduced()) document.querySelectorAll('.bleed-media').forEach(media => { media.style.transform = ''; });
    else if (!scrollTimeline) queueDrift();
  }
  fine.addEventListener('change', sync);
  document.addEventListener('destination-motion-change', sync);
  sync();
})();

/* ---------- Image loading ----------
   Section photos fade in only once they have fully arrived, so they are never drawn half-loaded. They start
   loading two screens before they come into view, and once the hero's scenes have all arrived the rest load
   quietly in page order (not with Save-Data or on 2G). Photos for the other theme, the destinations menu and
   the destination pages are fetched as soon as a visitor points at, focuses or touches the control that shows
   them, so they are usually ready by the click. */
const imageLoading = (() => {
  const root = document.documentElement;
  root.classList.add('img-fade');
  const ready = img => img.complete && img.naturalWidth > 0;
  const arrived = (img, limit = 10000) => ready(img) ? Promise.resolve() : new Promise(done => {
    img.addEventListener('load', done, {once:true});
    img.addEventListener('error', done, {once:true});
    setTimeout(done, limit);
  });
  // A theme switch loads the other photo; the browser keeps showing the current one until it has arrived.
  // Pages rendered later (destination pages) call watch() for their own photos.
  function watch(root) {
    root.querySelectorAll('.bleed img').forEach(img => {
      if (ready(img)) img.classList.add('is-ready');
      img.addEventListener('load', () => img.classList.add('is-ready'));
    });
  }
  watch(document);

  const conn = navigator.connection;
  const frugal = () => !!conn && (conn.saveData === true || /(^|-)2g$/.test(conn.effectiveType || ''));
  // v1.25: the home page's other photos all start together once the hero's first scene is in (sectionPhotos), not one
  // at a time after the second scene: on a slower host the queue fell behind the visitor, so photos only came on
  // scroll. They wait while a destination page is open, so they never compete with its photos.
  let started = false;
  function loadRest() {
    if (started || frugal()) return;
    if (document.body.classList.contains('on-subpage')) { document.addEventListener('page-change', () => idle(loadRest), {once:true}); return; }
    started = true;
    for (const img of document.querySelectorAll('#homepage .bleed img')) if (img.loading === 'lazy') img.loading = 'eager';
  }
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, {timeout:3000}) : setTimeout(fn, 300));

  /* A destination page (v1.23): its header photo first, then (v1.25) all its other photos together, in page order,
     so none waits for the one before it. Before, they came one at a time, and on a slower host the queue fell behind
     the visitor. The guide's photos join when guides.json fills their sections. */
  // A held photo (the At a glance photo, see renderDestination) gets its addresses back.
  function release(img) {
    if (!img.hasAttribute('data-held')) return;
    img.removeAttribute('data-held');
    if (img.parentElement.tagName === 'PICTURE') img.parentElement.querySelectorAll('source[data-srcset]').forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
    if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  }
  // A visitor who scrolls on before the header photo has arrived gets the held photo at once: its section's top has
  // passed the middle of the screen.
  const soon = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    soon.unobserve(e.target);
    e.target.querySelectorAll('img[data-held]').forEach(img => { img.loading = 'eager'; release(img); });
  }), {rootMargin: '0px 0px -50% 0px'}) : null;
  function inOrder(root) {
    const page = root.dataset.dest;
    if (!page) return;
    const held = [...root.querySelectorAll('img[data-held]')];
    if (frugal() || !soon) { held.forEach(release); if (frugal()) return; }
    held.forEach(img => soon && soon.observe(img.closest('section') || img.parentElement));
    const head = root.querySelector('.dest-hero-media img');
    (head ? arrived(head, 3000) : Promise.resolve()).then(() => {
      if (root.dataset.dest !== page) return;
      root.querySelectorAll('img').forEach(img => {
        if (img.closest('.dest-hero-media')) return;
        if (img.loading === 'lazy') img.loading = 'eager';
        release(img);
      });
    });
  }
  sectionPhotos.then(() => idle(loadRest));
  addEventListener('load', () => setTimeout(() => idle(loadRest), 9000), {once:true});

  /* Fetch a picture ahead of time. The browser picks the same file it would pick for the page. */
  const warmed = new Set();
  function warm(srcset, sizes, src) {
    const key = srcset || src;
    if (!key || warmed.has(key)) return;
    warmed.add(key);
    const img = new Image();
    img.decoding = 'async';
    if (sizes) img.sizes = sizes;
    if (srcset) img.srcset = srcset; else img.src = src;
  }
  const near = (el, margin) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > -innerHeight * margin && r.top < innerHeight * (1 + margin); };
  const themePictures = margin => [...document.querySelectorAll('picture')].filter(p => p.querySelector('source[data-dark]') && near(p, margin));
  function warmTheme() {
    const toDark = root.dataset.theme !== 'dark';
    for (const pic of themePictures(1)) {
      const source = pic.querySelector('source[data-dark]'), img = pic.querySelector('img');
      if (toDark) warm(source.srcset, source.sizes); else warm(img.getAttribute('srcset'), img.sizes, img.getAttribute('src'));
    }
  }
  /* After a theme switch, wait briefly for the photos on screen, so the reveal shows the new photo. */
  async function themeSettled(limit = 450) {
    const imgs = themePictures(0).map(p => p.querySelector('img'));
    if (!imgs.length) return;
    await Promise.race([Promise.all(imgs.map(img => new Promise(done => { img.addEventListener('load', done, {once:true}); img.addEventListener('error', done, {once:true}); }))), new Promise(done => setTimeout(done, limit))]);
  }
  const themeButton = $('theme');
  for (const type of ['pointerenter', 'pointerdown', 'focus']) themeButton.addEventListener(type, warmTheme, {passive:true});

  const eager = selector => document.querySelectorAll(selector).forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; });
  const destItem = $('dest-trigger').parentElement;
  for (const type of ['pointerenter', 'focusin']) destItem.addEventListener(type, () => eager('#mega-grid img'), {once:true, passive:true});
  for (const type of ['pointerenter', 'pointerdown', 'focus']) $('menu').addEventListener(type, () => eager('#sheet-dests img'), {once:true, passive:true});

  function intent(e) {
    const link = e.target.closest?.('a[href^="#country/"]');
    const k = link?.getAttribute('href').slice('#country/'.length);
    const L = k && Object.hasOwn(D, k) ? D[k].landscape : null;
    if (L) warm(`assets/${L.file}-1600w.webp 1600w, assets/${L.file}-2048w.webp 2048w`, '100vw');
    if (k) loadGuides();
  }
  document.addEventListener('pointerover', intent, {passive:true});
  document.addEventListener('focusin', intent);
  document.addEventListener('touchstart', intent, {passive:true});
  return {themeSettled, watch, inOrder};
})();

/* ---------- Smooth scrolling ----------
   A mouse wheel or trackpad glides the page toward where the scroll is heading instead of stepping, so the hero
   scenes and section backgrounds move in one continuous motion. The browser's own scrolling stays in charge of
   touch, keys, the scrollbar, find-in-page and links: the glide steps aside the moment anything else moves the
   page. It is off with reduced motion, for zoom (Ctrl or ⌘ with the wheel) and sideways scrolling, while a dialog
   is open, and inside anything that scrolls on its own (menus, the stories list, the start-month planner).
   v1.25: in-page links (the menu's sections, Back to top) use the same engine: one eased glide, cubic-bezier(.4,0,.2,1),
   of 380 to 640 ms, the same in every browser. A long way (over a screen and a half) cuts to a screen short of the
   section first, so the glide never races past every section and wakes their photos. Any wheel, key, touch or
   scrollbar takes over at once. parallax.js waits for either glide to end (busy, smooth-scroll-end) before it settles
   the hero on a scene. */
window.smoothScroll = (() => {
  const doc = document.documentElement;
  const TAU = 130; // ms; the glide covers 95% of the distance in about 0.4 s (v1.25: 110 ms felt a little abrupt)
  let target = 0, y = 0, frame = 0, last = 0, written = null, gliding = false, max = 0, tween = null;
  const clampY = v => Math.max(0, Math.min(max, v));
  // cubic-bezier(x1, y1, x2, y2), solved for x with a few Newton steps.
  const bezier = (x1, y1, x2, y2) => {
    const B = (t, a, b) => ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
    const dB = (t, a, b) => (3 * (1 - 3 * b + 3 * a) * t + 2 * (3 * b - 6 * a)) * t + 3 * a;
    return x => { let t = x; for (let i = 0; i < 6; i++) { const d = dB(t, x1, x2); if (Math.abs(d) < 1e-6) break; t -= (B(t, x1, x2) - x) / d; } return B(Math.max(0, Math.min(1, t)), y1, y2); };
  };
  const ease = bezier(.4, 0, .2, 1);
  function scrollsItself(el, dy) {
    for (; el && el !== document.body && el !== doc; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const style = getComputedStyle(el);
      if (!/(auto|scroll)/.test(style.overflowY)) continue;
      if (style.overscrollBehaviorY !== 'auto') return true;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = 0; written = null; tween = null;
    if (!gliding) return;
    gliding = false;
    document.dispatchEvent(new Event('smooth-scroll-end'));
  }
  function step(now) {
    frame = 0;
    // Something else moved the page (keys, scrollbar, a link): hand over to it.
    if (written !== null && Math.abs(scrollY - written) > 2) { stop(); return; }
    const dt = Math.min(64, last ? now - last : 16);
    last = now;
    y += (target - y) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(target - y) < .5) y = target;
    window.scrollTo({top: y, behavior: 'instant'});
    written = scrollY;
    if (y === target) stop(); else frame = requestAnimationFrame(step);
  }
  // Where a section starts, under the fixed header (the page's scroll-padding), measured again every frame so photos
  // arriving above it never make the glide miss.
  function where(t) {
    if (typeof t === 'number') return t;
    return t.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(doc).scrollPaddingTop) || 0) - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
  }
  function to(t) {
    stop();
    max = doc.scrollHeight - innerHeight;
    const end = clampY(where(t));
    if (motionIsReduced()) { window.scrollTo({top: end, behavior: 'instant'}); return; }
    if (Math.abs(end - scrollY) > innerHeight * 1.5) window.scrollTo({top: end - Math.sign(end - scrollY) * innerHeight, behavior: 'instant'});
    if (Math.abs(end - scrollY) < 1) return;
    tween = {t, from: scrollY, start: 0, dur: 380 + 260 * Math.min(1, Math.abs(end - scrollY) / innerHeight)};
    gliding = true;
    frame = requestAnimationFrame(glideTo);
  }
  function glideTo(now) {
    frame = 0;
    if (!tween || (written !== null && Math.abs(scrollY - written) > 2)) { stop(); return; }
    if (!tween.start) tween.start = now;
    const p = Math.min(1, (now - tween.start) / tween.dur);
    max = doc.scrollHeight - innerHeight;
    const end = clampY(where(tween.t));
    window.scrollTo({top: tween.from + (end - tween.from) * ease(p), behavior: 'instant'});
    written = scrollY;
    if (p < 1) frame = requestAnimationFrame(glideTo); else stop();
  }
  addEventListener('wheel', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || motionIsReduced()) return;
    if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector('dialog[open]')) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight * .9 : 1);
    if (scrollsItself(e.target, dy)) return;
    e.preventDefault();
    if (tween) { cancelAnimationFrame(frame); frame = 0; tween = null; gliding = false; } // the wheel takes over a link's glide
    if (!gliding) { y = target = scrollY; gliding = true; }
    max = doc.scrollHeight - innerHeight; // measured once per wheel movement, not every frame
    target = clampY(target + dy);
    if (!frame) frame = requestAnimationFrame(step);
  }, {passive:false});
  // Touch and keys take over a link's glide at once (the browser scrolls for them).
  for (const type of ['touchstart', 'keydown']) addEventListener(type, () => { if (tween) stop(); }, {passive: true});
  return {busy: () => gliding, stop, to};
})();

/* ---------- Navigation ---------- */
const header = $('site-header');
const navLinks = $('nav-links');
const indicator = navLinks.querySelector('.nav-indicator');
const destTrigger = $('dest-trigger');
const mega = $('dest-menu');
let spyTarget = null;

function placeIndicator(el) {
  if (!el || !el.offsetParent) { indicator.style.setProperty('--ind-o', 0); return; }
  const base = navLinks.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  indicator.style.setProperty('--ind-x', `${r.left - base.left}px`);
  indicator.style.setProperty('--ind-w', `${r.width}px`);
  indicator.style.setProperty('--ind-o', 1);
}
navLinks.addEventListener('pointerover', e => {
  const link = e.target.closest('.nav-link');
  if (link) placeIndicator(link);
});
navLinks.addEventListener('pointerleave', () => placeIndicator(spyTarget));
navLinks.addEventListener('focusin', e => { if (e.target.matches('.nav-link')) placeIndicator(e.target); });
navLinks.addEventListener('focusout', () => placeIndicator(spyTarget));

const spyMap = {how:'how', compare:'compare', costs:'costs', parents:'parents', faq:'faq'};
const spy = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const key = spyMap[entry.target.id];
    const link = navLinks.querySelector(`[data-spy="${key}"]`);
    setSpy(link || null);
  }
}, {rootMargin:'-45% 0px -50% 0px'}) : null;
function setSpy(link) {
  spyTarget = link;
  navLinks.querySelectorAll('.nav-link').forEach(l => l.toggleAttribute('aria-current', false));
  if (link && link.tagName === 'A') link.setAttribute('aria-current', 'true');
  if (!navLinks.matches(':hover')) placeIndicator(link);
}
['how','compare','costs','parents','faq'].forEach(id => { if ($(id)) spy?.observe($(id)); });
const spyNone = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) setSpy(null);
}, {rootMargin:'-45% 0px -50% 0px'});
['destinations','why','paths','stories','book'].forEach(id => spyNone.observe($(id)));

let megaTimer = 0;
function setMega(open) {
  clearTimeout(megaTimer);
  if (open === (destTrigger.getAttribute('aria-expanded') === 'true')) return;
  destTrigger.setAttribute('aria-expanded', String(open));
  if (open) {
    mega.hidden = false;
    requestAnimationFrame(() => mega.classList.add('open'));
  } else {
    mega.classList.remove('open');
    megaTimer = setTimeout(() => { mega.hidden = true; }, motionIsReduced() ? 0 : 260);
  }
}
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
destTrigger.addEventListener('click', () => setMega(destTrigger.getAttribute('aria-expanded') !== 'true'));
const navItem = destTrigger.parentElement;
navItem.addEventListener('pointerenter', () => { if (finePointer.matches) { clearTimeout(megaTimer); megaTimer = setTimeout(() => setMega(true), 90); } });
navItem.addEventListener('pointerleave', () => { if (finePointer.matches) { clearTimeout(megaTimer); megaTimer = setTimeout(() => setMega(false), 180); } });
navItem.addEventListener('focusout', e => { if (!navItem.contains(e.relatedTarget)) setMega(false); });
mega.addEventListener('click', e => { if (e.target.closest('a')) setMega(false); });

function setMenu(open) {
  const sheet = $('mobile-menu');
  const btn = $('menu');
  if (open === (btn.getAttribute('aria-expanded') === 'true')) return;
  btn.setAttribute('aria-expanded', String(open));
  btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  header.classList.toggle('menu-open', open);
  if (open) {
    sheet.hidden = false;
    [...sheet.querySelectorAll('.sheet-link,.sheet-dests,.button')].forEach((el,i) => el.style.setProperty('--i', i));
    requestAnimationFrame(() => sheet.classList.add('open'));
  } else {
    sheet.classList.remove('open');
    setTimeout(() => { if (btn.getAttribute('aria-expanded') !== 'true') sheet.hidden = true; }, motionIsReduced() ? 0 : 260);
  }
  updateHeader(true);
}
$('menu').onclick = () => setMenu($('menu').getAttribute('aria-expanded') !== 'true');
$('mobile-menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return;
  if (destTrigger.getAttribute('aria-expanded') === 'true') { setMega(false); destTrigger.focus(); }
  if ($('menu').getAttribute('aria-expanded') === 'true') { setMenu(false); $('menu').focus(); }
});
document.addEventListener('pointerdown', e => {
  if (!header.contains(e.target)) { setMega(false); setMenu(false); }
});

let lastY = scrollY, headerFrame = 0;
function updateHeader(force) {
  const y = scrollY;
  const onHome = !$('homepage').classList.contains('hide');
  const heroEl = onHome ? $('destinations') : document.querySelector('#countrypage .dest-hero');
  const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
  const shellBottom = header.querySelector('.nav-shell').getBoundingClientRect().bottom;
  const menuOpen = $('menu').getAttribute('aria-expanded') === 'true' || destTrigger.getAttribute('aria-expanded') === 'true';
  header.classList.toggle('on-dark', !!heroEl && heroBottom > shellBottom && !menuOpen);
  const pastHero = !heroEl || heroBottom < 0;
  const delta = y - lastY;
  if (!menuOpen && !header.contains(document.activeElement) && pastHero && delta > 6 && y > 200) header.classList.add('nav-hidden');
  else if (delta < -6 || !pastHero || menuOpen || force === true) header.classList.remove('nav-hidden');
  lastY = y;
}
addEventListener('scroll', () => {
  if (!headerFrame) headerFrame = requestAnimationFrame(() => { headerFrame = 0; updateHeader(); });
}, {passive:true});
header.addEventListener('focusin', () => header.classList.remove('nav-hidden'));
addEventListener('resize', () => placeIndicator(spyTarget), {passive:true});
document.addEventListener('page-change', () => { setSpy(null); updateHeader(true); });

/* ---------- Theme switch ---------- */
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('source[data-dark]').forEach(source => { source.media = dark ? 'all' : 'not all'; });
  $('theme').setAttribute('aria-checked', String(dark));
  document.querySelector('meta[name=theme-color]').content = dark ? '#14181C' : '#151D23';
}
$('theme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  storage.set('evtheme', dark ? 'dark' : 'light');
  if (!document.startViewTransition || motionIsReduced()) { setTheme(dark); return; }
  const r = $('theme').getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement.style;
  root.setProperty('--tx', `${x}px`);
  root.setProperty('--ty', `${y}px`);
  root.setProperty('--tr', `${radius}px`);
  document.startViewTransition(async () => { setTheme(dark); await imageLoading.themeSettled(); });
});
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
setTheme((storage.get('evtheme') || (systemTheme.matches ? 'dark' : 'light')) === 'dark');
systemTheme.addEventListener('change', e => { if (!storage.get('evtheme')) setTheme(e.matches); });

/* ---------- Global clicks ---------- */
document.addEventListener('click', event => {
  const control = event.target.closest('[data-tool],[data-photo],[data-close],#exportresult,#exportcheck');
  if (!control) return;
  if (control.dataset.tool) {
    const destination = control.closest('[data-destination]')?.dataset.destination;
    if (destination && D[destination]?.show.tools) active = destination;
    openTool(control.dataset.tool);
  }
  if (control.dataset.photo) openPhoto(control);
  if (control.hasAttribute('data-close')) $('modal').close();
  if (control.id === 'exportresult') downloadText(`edventure-${currentTool}.txt`, exportText);
  if (control.id === 'exportcheck') downloadText('edventure-checklist.txt', [...document.querySelectorAll('[data-check]')].map(x => `${x.checked ? '[x]' : '[ ]'} ${x.parentElement.textContent.trim()}`).join('\n'));
});
document.addEventListener('change', event => { if (event.target.hasAttribute('data-check')) updateCheck(); });
$('closemodal').onclick = () => $('modal').close();
$('modal').addEventListener('click', dismissOnBackdrop);
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  const target = $('homepage').classList.contains('hide') ? $('main-content') : $('why');
  focusHeading(target.querySelector('h2') || target);
  target.scrollIntoView({behavior:'instant'});
});

/* ---------- Scroll reveal ---------- */
const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('is-in');
    reveal.unobserve(entry.target);
    // Hand transitions back to the element once it has arrived, so hover effects stay quick.
    setTimeout(() => entry.target.removeAttribute('data-reveal'), 1500);
  }
}, {threshold:.12, rootMargin:'0px 0px -6% 0px'}) : null;
function markReveals() {
  const groups = [
    ['.section-head', null], ['.why-copy', null], ['.promise', null], ['.seg', null], ['.path-panel', 'scale'],
    ['.how', null], ['.how-foot', null], ['.cmp-tools', null], ['.cmp-board', 'scale'], ['.bento-feature', 'scale'], ['.tools-side', null],
    ['.story-filter', null], ['.story-stage', 'scale'], ['.story-empty', 'scale'],
    ['.bleed', 'fade'], ['.parents-chip', null], ['.parents-copy', null], ['.faq-intro', null], ['.book', 'scale'],
    ['.dest-gallery', 'scale'], ['.dest-official', null], ['.dest-cta', 'scale']
  ];
  for (const [sel, kind] of groups) document.querySelectorAll(sel).forEach((el, i) => {
    if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal', kind || ''); el.style.setProperty('--d', el.style.getPropertyValue('--d') || i % 4); }
  });
  document.querySelectorAll('.bento-tools .tool').forEach((el,i) => { if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal',''); el.style.setProperty('--d', i); } });
  document.querySelectorAll('.page:not(.hide) [data-reveal]:not(.is-in)').forEach(el => reveal ? reveal.observe(el) : el.classList.add('is-in'));
}

/* ---------- Start ---------- */
let routed = false;
/* ---------- Page loader (v1.22) ----------
   Lifted when the first hero scene has its photos (parallax.js: hero-first), when the page has loaded, or after
   1.8 s, whichever comes first, and not shown again in this visit. */
(function pageLoader() {
  const el = $('page-loader'), root = document.documentElement;
  if (!el || !root.classList.contains('is-loading')) return;
  let done = false;
  const lift = () => {
    if (done) return; done = true;
    try { sessionStorage.setItem('edv-seen', '1'); } catch {}
    // Fade from wherever it is (never seen if the page was quick), then take it away.
    // The mark lifts away first, then the Midnight fades (v1.24); never an ease-in, which would hold the page back.
    const now = getComputedStyle(el).opacity;
    el.style.animation = 'none'; el.style.opacity = now;
    requestAnimationFrame(() => { el.classList.add('pl-leave'); el.style.transition = 'opacity .45s ease .12s'; el.style.opacity = '0'; });
    setTimeout(() => root.classList.remove('is-loading'), now > 0 ? 600 : 0);
  };
  document.addEventListener('hero-first', lift, {once: true});
  addEventListener('load', lift, {once: true});
  setTimeout(lift, Math.max(0, 1800 - performance.now()));
})();
let shownUrl = '';
function renderLocation() {
  shownUrl = location.href;
  // On the host, an old #country/<key> link moves to the destination's own address (v1.22).
  const old = PATHS && /^#country\/([a-z]+)$/.exec(location.hash);
  if (old && PATHS[old[1]]) history.replaceState(null, '', `/${PATHS[old[1]]}/`);
  route();
  routed = true;
  document.documentElement.classList.remove('route-sub');
  track('page_view', {page_path: location.pathname + location.hash});
  markReveals();
  updateHeader(true);
}
// v1.25: a link to a part of the page it is on (the menu's sections, Back to top, the Destinations menu) is drawn by
// route() and glides there (smoothScroll.to), instead of the browser's instant jump to the fragment, which ran before
// route() and left nothing to glide. Back and Forward come back through popstate or hashchange, drawn once.
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href*="#"]');
  if (!a || a.target || a.hasAttribute('download')) return;
  const u = new URL(a.getAttribute('href'), document.baseURI);
  if (u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search || u.hash.length < 2) return;
  e.preventDefault();
  if (u.hash !== location.hash) history.pushState(null, '', u.hash);
  renderLocation();
});
const onHistory = () => { if (location.href !== shownUrl) renderLocation(); };
addEventListener('hashchange', onHistory);
addEventListener('popstate', onHistory);
if (PATHS) {
  // A destination page's address, or a section of the home page, opens in place (no reload); Back and Forward too.
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest?.('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.getAttribute('href'), document.baseURI);
    if (u.origin !== location.origin || u.pathname === location.pathname || !(u.pathname === '/' || PATH_KEYS[u.pathname])) return;
    e.preventDefault();
    history.pushState(null, '', u.pathname + u.hash);
    renderLocation();
  });
}
reducedMotion.addEventListener('change', syncMotionPreference);
syncMotionPreference();
document.addEventListener('DOMContentLoaded', () => {
  if (location.hash.startsWith('#destination-') && document.readyState !== 'complete') addEventListener('load', renderLocation, {once:true});
  else renderLocation();
}, {once:true});

/* ---------- Sections the owner switched off ----------
   The build hides the section and the navigation links to it; this hides links drawn by the script as well. */
for (const id of SITE.off || []) document.querySelectorAll(`a[href="#${id}"]`).forEach(a => { a.dataset.off = ''; });
