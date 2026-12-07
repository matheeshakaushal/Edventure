/* edventure content rules (v1.18)
   One set of checks for the build (tools/build.js) and the admin (admin/). It knows the content model in
   content/schema.json and the owner's rules in CLAUDE.md: the brand name, honest claims, official sources,
   people scale, Europe's hero scene, and what each destination switch needs.
   Levels: "fatal" stops the build; "error" blocks publishing; "warning" is shown but does not block. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EdvRules = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const PLACES = ['hero', 'menu', 'compare', 'tools', 'booking', 'page'];
  const PLACE_NAMES = {hero: 'Home hero', menu: 'Destinations menu', compare: 'Compare', tools: 'Planning tools', booking: 'Booking form', page: 'Destination page'};
  // Every destination outside Europe has its own scene (owner decision 31: 13 today). 16 dots still fit on the rail.
  const MAX_SCENES = 16;
  // More scenes than this and the hero plays by itself instead of moving with the scroll (decision 32; AUTO_FROM in parallax.js).
  const HERO_AUTO_FROM = 5;
  // Hero cut-outs: a head (top of hair to chin) as a share of the cut-out's width (CLAUDE.md, people scale).
  const HEAD_K = 0.167, HEAD_K_MIN = 0.155, HEAD_K_MAX = 0.18;
  const EUROPE_LOCK = {landscape: 'scene-europe', night: 'scene-europe-night', students: 'students-europe'};

  /* ---------- Schema (a small JSON Schema subset) ---------- */
  function typeOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v; }
  function typeOk(v, t) { const a = typeOf(v); return t === a || (t === 'number' && a === 'integer'); }
  function checkSchema(v, s, defs, path, out) {
    if (!s) return;
    if (s.$ref) return checkSchema(v, defs[s.$ref], defs, path, out);
    if (s.oneOf) { if (!s.oneOf.some(x => { const o = []; checkSchema(v, x, defs, path, o); return !o.length; })) out.push([path, 'has the wrong shape']); return; }
    if (s.type) {
      const types = [].concat(s.type);
      if (!types.some(t => typeOk(v, t))) { out.push([path, `should be ${types.join(' or ')}`]); return; }
    }
    if (s.enum && !s.enum.includes(v)) out.push([path, `should be one of: ${s.enum.map(x => JSON.stringify(x)).join(', ')}`]);
    if (typeof v === 'string') {
      if (s.minLength != null && v.length < s.minLength) out.push([path, s.minLength === 1 ? 'is empty' : `is shorter than ${s.minLength} characters`]);
      if (s.maxLength != null && v.length > s.maxLength) out.push([path, `is longer than ${s.maxLength} characters (${v.length})`]);
      if (s.pattern && !new RegExp(s.pattern).test(v)) out.push([path, 'is not in the expected format']);
    }
    if (typeof v === 'number') {
      if (s.minimum != null && v < s.minimum) out.push([path, `is below ${s.minimum}`]);
      if (s.maximum != null && v > s.maximum) out.push([path, `is above ${s.maximum}`]);
    }
    if (Array.isArray(v)) {
      if (s.minItems != null && v.length < s.minItems) out.push([path, `needs at least ${s.minItems}`]);
      if (s.maxItems != null && v.length > s.maxItems) out.push([path, `allows at most ${s.maxItems}`]);
      if (s.items) v.forEach((x, i) => checkSchema(x, s.items, defs, `${path}.${i}`, out));
    }
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const r of s.required || []) if (!(r in v)) out.push([`${path}.${r}`, 'is missing']);
      for (const [k, sub] of Object.entries(s.properties || {})) if (k in v) checkSchema(v[k], sub, defs, `${path}.${k}`, out);
    }
  }

  /* ---------- Text: brand and honesty ---------- */
  // Strong claims block publishing; softer words ask for a second look. Questions ("ask whether places are
  // guaranteed") are advice, not claims, so they pass.
  const CLAIMS = [
    [/\b(we|edventure)\s+(can\s+)?guarantee/i, 'promises a guarantee'],
    [/\bguaranteed\s+(admission|entry|offer|place|visa|scholarship|job|result|success|approval)/i, 'promises a guaranteed outcome'],
    [/\b100\s?%/i, 'claims 100%'],
    [/(^|\s)#\s?1\b|\bnumber one\b/i, 'claims to be number one'],
    [/\btop[- ]ranked\b|\bthe best\b|\bbest (consultan|agenc|universit|choice|in sri lanka)/i, 'claims to be the best'],
    [/\b(our|official|exclusive) partner|\bpartnered with\b|\bpartner (universit|institution|college)/i, 'claims a partnership'],
    [/\b(visa|approval|success|acceptance) rate/i, 'quotes a success or approval rate'],
    [/\bscholarships? (guaranteed|for (all|everyone))/i, 'promises scholarships'],
    [/\bai[- ]generated\b|\bgenerated (by|with) ai\b|\bartificial intelligence\b|\bmidjourney\b|\bdall-?e\b/i, 'describes an image as AI-generated'],
    // Decision 53: where and through what students apply is edventure's work, so the site never says it.
    [/\b(ucas|common ?app|uni-?assist|studielink|universitaly|campus ?france|[ée]tudes en france|studyinfo|optagelse|unedasiss|dreamapply|hochschulstart|university admissions in sweden|universityadmissions)\b|\bCAO\b/i, 'names an application portal: the site never says where students apply (decision 53)'],
    [/\bapply (directly|straight)\b|\b(apply|applications?|applying) (through|via|on|using) (a |an |the |its |their )?(own |national |online |central )?(portal|platform|application (system|service|centre|center))|\b(application|admissions?) (portal|platform)s?\b|\bnational (application|admissions?) (portal|system|service)\b/i, 'says how or where students apply: the site never says it (decision 53)']
  ];
  const SOFT = [
    [/\bguarantee/i, 'mentions a guarantee: check it is not a promise'],
    [/\b\d+(\.\d+)?\s?%/, 'quotes a percentage: check it is verified'],
    [/\b(scholarship|admission|visa) (success|offer)s?\b/i, 'mentions outcomes: check they are verified']
  ];
  function textIssues(text) {
    const out = [];
    if (typeof text !== 'string' || !text) return out;
    if (/\bEdventure\b/.test(text) && !/Edventure \(PVT\) Ltd/.test(text)) out.push(['error', 'writes the brand name with a capital E: always write "edventure"']);
    if (/Edventure \(PVT\) Ltd/.test(text)) out.push(['error', 'uses the legal company name, which belongs only in the footer']);
    if (/\bEDVENTURE\b/.test(text)) out.push(['error', 'writes the brand name in capitals: always write "edventure"']);
    for (const [re, msg] of CLAIMS) if (re.test(text)) out.push(['error', msg]);
    const question = /\?|\b(ask|whether|check|if)\b/i.test(text);
    if (!question) for (const [re, msg] of SOFT) if (re.test(text)) out.push(['warning', msg]);
    return out;
  }
  // Every string in a value, with its path.
  function strings(v, path, out = []) {
    if (typeof v === 'string') out.push([path, v]);
    else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}.${i}`, out));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out);
    return out;
  }
  const NOT_TEXT = /(\.|^)(url|src|small|file|large|night|key|kind|group|status|placeholder|placeholderNight|href|tool|bg|id|code|action|photo|consent|checkedOn|checkedBy|accent|mobileFocus|source|domain|endpoint|email|whatsapp|notes|timeZone|slug|gtm|ga4|googleAds|googleAdsLabel|metaPixel|tiktokPixel|linkedin|clarity|google|bing|meta|pinterest|facebook|instagram|youtube|tiktok|x)$/;

  /* ---------- Helpers shared with the build and the admin ---------- */
  const byOrder = (a, b) => (a.order - b.order) || a.key.localeCompare(b.key);
  function live(content) { return content.destinations.filter(d => d.status === 'live').sort(byOrder); }
  function isEuropean(d) { return d.group === 'europe'; }
  // Hero scenes: live standalone destinations with Home hero on and their images in place, in order.
  const heroReady = d => !!(d.hero && d.hero.landscape && d.hero.students);
  function heroScenes(content) { return live(content).filter(d => !isEuropean(d) && d.show.hero && heroReady(d)); }
  function domainOk(url, domains) {
    try {
      const u = new URL(url);
      return u.protocol === 'https:' && domains.some(d => u.hostname === d || u.hostname.endsWith('.' + d));
    } catch { return false; }
  }
  function monthsAgo(date, today) {
    if (!date) return Infinity;
    const [y, m] = date.split('-').map(Number), [ty, tm] = today.split('-').map(Number);
    return (ty - y) * 12 + (tm - m);
  }
  const theName = d => `${d.article ? d.article + ' ' : ''}${d.name}`;
  // The guide's topic cards, in page order, and the parents' answers.
  const GUIDE_TOPICS = ['apply', 'english', 'costs', 'work', 'after', 'health', 'housing', 'life'];
  const GUIDE_PARENTS = ['register', 'under18', 'money'];
  function validZone(z) { try { new Intl.DateTimeFormat('en', {timeZone: z}); return true; } catch { return false; } }
  /* Marketing and SEO (v1.22). IDs are written into the page by the build, so each must match its exact format:
     nothing else can reach a script. */
  const TRACKERS = {
    gtm: {name: 'Google Tag Manager container', re: /^GTM-[A-Z0-9]{4,12}$/, example: 'GTM-ABC1234'},
    ga4: {name: 'Google Analytics 4 measurement ID', re: /^G-[A-Z0-9]{6,14}$/, example: 'G-ABCDE12345'},
    googleAds: {name: 'Google Ads tag ID', re: /^AW-\d{6,14}$/, example: 'AW-123456789'},
    googleAdsLabel: {name: 'Google Ads lead conversion label', re: /^[A-Za-z0-9_-]{6,40}$/, example: 'AbC-D_efG-h12_34-567'},
    metaPixel: {name: 'Meta Pixel ID', re: /^\d{10,20}$/, example: '123456789012345'},
    tiktokPixel: {name: 'TikTok Pixel ID', re: /^[A-Z0-9]{16,24}$/, example: 'C4ABCDEFGH12345678IJ'},
    linkedin: {name: 'LinkedIn Insight Tag partner ID', re: /^\d{4,12}$/, example: '1234567'},
    clarity: {name: 'Microsoft Clarity project ID', re: /^[a-z0-9]{8,14}$/, example: 'abcd1234ef'}
  };
  const VERIFY = {
    google: {name: 'Google Search Console', meta: 'google-site-verification', re: /^[A-Za-z0-9_-]{20,80}$/},
    bing: {name: 'Bing Webmaster Tools', meta: 'msvalidate.01', re: /^[A-Fa-f0-9]{32}$/},
    meta: {name: 'Meta domain verification', meta: 'facebook-domain-verification', re: /^[a-z0-9]{20,40}$/},
    pinterest: {name: 'Pinterest', meta: 'p:domain_verify', re: /^[a-f0-9]{32}$/}
  };
  const SOCIAL = {facebook: 'facebook.com', instagram: 'instagram.com', linkedin: 'linkedin.com', youtube: 'youtube.com', tiktok: 'tiktok.com', x: 'x.com'};
  /* Business details (decision 51), site.json › business: up to two phone numbers, an email, an address, opening hours
     and holidays. Shown in Book a consultation and the footer only when filled in, written into the structured data,
     and sent to (or brought in from) Google Business Profile by the admin online (functions/api/google/). */
  const DAYS = [['mon', 'Monday', 'MONDAY'], ['tue', 'Tuesday', 'TUESDAY'], ['wed', 'Wednesday', 'WEDNESDAY'], ['thu', 'Thursday', 'THURSDAY'], ['fri', 'Friday', 'FRIDAY'], ['sat', 'Saturday', 'SATURDAY'], ['sun', 'Sunday', 'SUNDAY']];
  const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, DAY = /^\d{4}-\d{2}-\d{2}$/;
  const span = h => !!h && TIME.test(h.open || '') && TIME.test(h.close || '') && h.open < h.close;
  const hm = t => ({hours: +t.slice(0, 2), minutes: +t.slice(3)});
  const two = n => String(n || 0).padStart(2, '0');
  const business = {
    DAYS,
    blank: () => ({phones: ['', ''], email: '', address: '', mapUrl: '', hours: Object.fromEntries(DAYS.map(([k]) => [k, {open: '', close: ''}])), holidays: [], google: {location: '', title: ''}}),
    phones: b => ((b && b.phones) || []).map(p => String(p || '').trim()).filter(Boolean).slice(0, 2),
    // 077 123 4567 → +94771234567 (Sri Lankan numbers written from home); others keep their country code.
    tel(p) { let d = String(p).replace(/[^\d+]/g, ''); if (d.startsWith('+')) return d; d = d.replace(/^00/, ''); if (d.length === 10 && d.startsWith('0')) d = '94' + d.slice(1); return '+' + d; },
    any: b => !!b && (business.phones(b).length > 0 || !!b.email || !!b.address),
    // ["Mon–Fri 9:00–17:00", "Sat 9:00–13:00"]: days in a row with the same hours together; closed days left out.
    hoursLines(b) {
      const out = [], short = k => DAYS.find(d => d[0] === k)[1].slice(0, 3), t = x => x.replace(/^0/, '');
      let run = null;
      const flush = () => { if (run && run.v) out.push(`${short(run.from)}${run.to !== run.from ? '–' + short(run.to) : ''} ${run.v}`); };
      for (const [k] of DAYS) {
        const h = b && b.hours && b.hours[k], v = span(h) ? `${t(h.open)}–${t(h.close)}` : '';
        if (run && run.v === v) { run.to = k; continue; }
        flush(); run = {from: k, to: k, v};
      }
      flush();
      return out;
    },
    holidays: b => ((b && b.holidays) || []).filter(h => h && DAY.test(h.date || '')).map(h => ({date: h.date, name: String(h.name || ''), open: span(h) ? h.open : '', close: span(h) ? h.close : ''})).sort((a, c) => a.date < c.date ? -1 : 1),
    // Google Business Profile (Business Information API): the location fields to change, and the update mask.
    toGoogle(b, website) {
      const body = {}, mask = [], phones = business.phones(b).map(business.tel);
      if (phones.length) { body.phoneNumbers = {primaryPhone: phones[0], additionalPhones: phones.slice(1)}; mask.push('phoneNumbers'); }
      body.regularHours = {periods: DAYS.filter(([k]) => span(b.hours && b.hours[k])).map(([k, , G]) => ({openDay: G, openTime: hm(b.hours[k].open), closeDay: G, closeTime: hm(b.hours[k].close)}))};
      mask.push('regularHours');
      body.specialHours = {specialHourPeriods: business.holidays(b).map(h => { const [y, m, d] = h.date.split('-').map(Number), date = {year: y, month: m, day: d};
        return h.open ? {startDate: date, endDate: date, openTime: hm(h.open), closeTime: hm(h.close)} : {startDate: date, endDate: date, closed: true}; })};
      mask.push('specialHours');
      if (website) { body.websiteUri = website; mask.push('websiteUri'); }
      return {body, mask: mask.join(',')};
    },
    // A location read from Google, as business details (phones, address, hours and holidays only).
    fromGoogle(loc) {
      const b = business.blank(), pad = x => `${two(x && x.hours)}:${two(x && x.minutes)}`, pn = loc.phoneNumbers || {};
      b.phones = [pn.primaryPhone || '', ...(pn.additionalPhones || [])].concat(['', '']).slice(0, 2);
      for (const p of (loc.regularHours && loc.regularHours.periods) || []) { const d = DAYS.find(x => x[2] === p.openDay); if (d && (!p.closeDay || p.closeDay === p.openDay)) b.hours[d[0]] = {open: pad(p.openTime), close: pad(p.closeTime)}; }
      for (const x of (loc.specialHours && loc.specialHours.specialHourPeriods) || []) {
        const sd = x.startDate; if (!sd) continue;
        b.holidays.push({date: `${sd.year}-${two(sd.month)}-${two(sd.day)}`, name: '', open: x.closed ? '' : pad(x.openTime), close: x.closed ? '' : pad(x.closeTime)});
      }
      const a = loc.storefrontAddress;
      if (a) b.address = [...(a.addressLines || []), a.locality, a.postalCode].filter(Boolean).join(', ');
      return b;
    }
  };
  // A destination's own web address on the live site: /study-in-<name>/ unless the owner set another.
  const kebab = t => String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const slugOf = d => (d.seo && d.seo.slug) || 'study-in-' + kebab(d.name);
  const tracking = m => !!m && Object.keys(TRACKERS).some(k => k !== 'googleAdsLabel' && m[k]);

  /* ---------- All checks ---------- */
  // content: {site, faq, tools, stories, destinations: [...], schema}. opts.fileExists(path) checks assets.
  function validate(content, opts = {}) {
    const issues = [];
    const today = opts.today || new Date().toISOString().slice(0, 10);
    // beforeLive: a problem in a destination visitors can't see yet (a draft or paused one). It is shown as a warning
    // and doesn't block publishing; it becomes an error when the destination is switched live.
    const add = (level, area, item, field, message, hidden) => issues.push(hidden && level === 'error'
      ? {level: 'warning', area, item, field, message, beforeLive: true} : {level, area, item, field, message});
    const schema = content.schema, defs = schema.defs;
    const shape = (value, file, area, item) => {
      const out = [];
      checkSchema(value, schema.files[file], defs, '', out);
      for (const [p, m] of out) add('fatal', area, item, p.replace(/^\./, ''), `${p.replace(/^\./, '') || 'This file'} ${m}`);
    };
    shape(content.site, 'site', 'Site settings', '');
    shape(content.faq, 'faq', 'FAQ', '');
    shape(content.tools, 'tools', 'Planning tools', '');
    shape(content.stories, 'stories', 'Student stories', '');
    for (const d of content.destinations) shape(d, 'destination', 'Destinations', d.name || d.key);
    if (issues.some(i => i.level === 'fatal')) return issues;

    // Text checks across every file.
    const lint = (value, area, item, base = '', hidden = false) => {
      for (const [p, s] of strings(value, base)) {
        if (NOT_TEXT.test(p)) continue;
        for (const [level, msg] of textIssues(s)) add(level, area, item, p, `“${s.length > 60 ? s.slice(0, 57) + '…' : s}” ${msg}`, hidden);
      }
    };
    lint(content.site, 'Home page', '');
    lint(content.faq, 'FAQ', '');
    lint(content.tools, 'Planning tools', '');
    lint(content.stories, 'Student stories', '');
    for (const d of content.destinations) lint(d, 'Destinations', d.name, '', d.status !== 'live');

    const domains = content.site.officialDomains.map(x => x.domain);
    const exists = opts.fileExists || (() => true);

    // Destinations
    const seen = new Set();
    const europe = content.destinations.find(d => d.key === 'europe');
    for (const d of content.destinations) {
      const on = d.status === 'live';
      const at = (level, field, msg) => add(level, 'Destinations', d.name, field, msg, !on);
      if (seen.has(d.key)) at('fatal', 'key', `Two destinations use the web address name “${d.key}”.`);
      seen.add(d.key);
      if (d.kind === 'region' && d.group === 'europe') at('error', 'group', 'A region cannot sit under Europe.');
      if (isEuropean(d)) {
        if (d.hero) at('error', 'hero', 'European countries are shown through the Europe scene, so they have no hero scene of their own.');
        if (d.show.hero) at('error', 'show.hero', 'European countries are shown through the Europe scene: switch Home hero off.');
        if (!europe) at('error', 'group', 'A European country needs the Europe destination.');
      }
      if (d.key === 'europe' && heroReady(d)) {
        const h = d.hero;
        if (h.landscape.file !== EUROPE_LOCK.landscape || h.landscape.night !== EUROPE_LOCK.night || h.students.file !== EUROPE_LOCK.students)
          add('error', 'Destinations', d.name, 'hero', 'Europe’s hero images are locked and must stay as they are.');
      }
      const s = d.show;
      if (s.menu && !s.page) at('error', 'show.menu', 'The destinations menu links to the destination’s page: switch its page on, or the menu off.');
      if (s.hero && !isEuropean(d)) {
        if (!heroReady(d)) at('error', 'show.hero', 'Home hero needs a landscape and a student cut-out. Add them under Hero scene.');
        if (!s.page) at('error', 'show.hero', 'The hero scene’s “Explore destination” button opens the destination’s page: switch its page on, or Home hero off.');
      }
      // The hero line's city (v1.23): a real place, and typical weather that belongs to it.
      if (d.geo) {
        const g = d.geo;
        if (!g.city || !(Math.abs(g.lat) <= 90) || !(Math.abs(g.lon) <= 180) || (g.lat === 0 && g.lon === 0)) at('error', 'geo', 'The city for distance and weather needs a name, a latitude (−90 to 90) and a longitude (−180 to 180).');
        else if (!d.climate || d.climate.city !== g.city || !Array.isArray(d.climate.months) || d.climate.months.length !== 12) at('warning', 'geo', `The typical weather is not yet for ${g.city}: the top of its page shows no weather until it is. Ask Claude Code to fetch it again.`);
      }
      if (s.tools && !d.currency.code) at('error', 'show.tools', 'Planning tools work in one currency: add a three-letter currency code (for example EUR), or switch Planning tools off.');
      if (s.compare) {
        const f = d.facts;
        if (!f.ug.text || !f.pg.text || !f.intakes.text || !f.intakes.main.length) at('error', 'facts', 'Compare needs course lengths and main intakes. Add them under Facts, or switch Compare off.');
      }
      // Without a landscape the page opens on a plain header with route lines, which works but looks best with a photo.
      if (on && s.page && !isEuropean(d) && !d.hero?.landscape && !d.pageHeader) at('warning', 'show.page', 'Its page opens on a plain header with route lines. Add a landscape (Hero scene tab) or a page header photo (Photos tab) when you have one.');
      if (!d.official.length) at('error', 'official', 'Add at least one official source.');
      // Decision 53: study guides and application portals tell students where to apply, so they are not linked.
      d.official.forEach((o, i) => { if (o.kind === 'guides') at('error', `official.${i}.kind`, `“${o.label}” is a study guide or application portal. The site doesn't link these, because they tell students where to apply.`); });
      d.official.forEach((o, i) => {
        if (!domainOk(o.url, domains)) at('error', `official.${i}.url`, `“${o.label}” must link to an official government or EU website (https). Its address is not on the list of official domains.`);
        // toCheck: research found it, the owner hasn't confirmed it yet. Listed before the site goes public, not blocking.
        if (!o.checkedOn) issues.push({level: 'warning', area: 'Destinations', item: d.name, field: `official.${i}.checkedOn`, toCheck: true, message: `“${o.label}” has not been checked yet. Open it, confirm it is the current official page, then press “Checked today”.`});
        else if (monthsAgo(o.checkedOn, today) > 12) at('warning', `official.${i}.checkedOn`, `“${o.label}” has not been checked for over a year. Open it, confirm it is current, and update the date.`);
      });
      // The student guide (v1.21). Work and after-study text links to official pages (CLAUDE.md), so the card needs one.
      const g = d.guide;
      if (g) {
        const kinds = new Set(d.official.map(o => o.kind));
        if (g.work && !kinds.has('work') && !kinds.has('rules')) at('error', 'guide.work', 'Work while you study needs an official page about work rights. Add one under Official sources, of the kind “Work rules” or “Work and after-study rules”.');
        if (g.after && !kinds.has('after') && !kinds.has('rules')) at('error', 'guide.after', 'After you graduate needs an official page about staying on after study. Add one under Official sources, of the kind “After graduation” or “Work and after-study rules”.');
        if (g.timeZone && !validZone(g.timeZone)) at('error', 'guide.timeZone', `“${g.timeZone}” is not a time zone name (for example Europe/London).`);
        if (g.timeZone && !g.timeCity) at('error', 'guide.timeCity', 'Name the city the time difference is for (for example London).');
        if (s.page && GUIDE_TOPICS.some(t => g[t]) && !g.checkedOn) issues.push({level: 'warning', area: 'Destinations', item: d.name, field: 'guide.checkedOn', toCheck: true, message: 'The student guide has not been checked yet. Read it against the official pages it links to, then press “Checked today”.'});
        else if (s.page && g.checkedOn && monthsAgo(g.checkedOn, today) > 12) at('warning', 'guide.checkedOn', 'The student guide has not been checked for over a year. Rules on work and staying on change often.');
      }
      if (s.compare && !d.facts.checkedOn) issues.push({level: 'warning', area: 'Destinations', item: d.name, field: 'facts.checkedOn', toCheck: true, message: 'The typical course lengths and intakes have not been checked yet. Check them with two or three providers, then press “Checked today”.'});
      else if (s.compare && monthsAgo(d.facts.checkedOn, today) > 12) at('warning', 'facts.checkedOn', 'The typical course lengths and intakes have not been checked for over a year.');
      const f = d.facts;
      for (const m of [...f.intakes.main, ...f.intakes.some]) if (m < 1 || m > 12) at('error', 'facts.intakes', 'Months must be between 1 and 12.');
      if (f.ug.years[0] > f.ug.years[1] || f.pg.years[0] > f.pg.years[1]) at('error', 'facts', 'The usual course length cannot be longer than the longest.');
      if (heroReady(d)) {
        const h = d.hero;
        const share = h.students.headShare;
        if (share < 0.14 || share > 0.2) at('error', 'hero.students.headShare', `The cut-out’s heads measure ${share} of its width; the hero standard is ${HEAD_K}. People would look a different size from the other hero scenes. Remake it with the framing in docs/image-prompts.md §6c.`);
        else if (share < HEAD_K_MIN || share > HEAD_K_MAX) at('warning', 'hero.students.headShare', `The cut-out’s heads measure ${share} of its width (standard ${HEAD_K}). Check the preview: people should look the same size as in the other scenes.`);
        if (h.secondary.type === 'tool' && !h.secondary.tool) at('error', 'hero.secondary', 'Choose the tool the second button opens.');
        if (h.secondary.type === 'link' && !h.secondary.href) at('error', 'hero.secondary', 'Add where the second button goes.');
        for (const f2 of [`assets/${h.landscape.file}-1600w.webp`, `assets/${h.landscape.file}-2048w.webp`, `assets/${h.students.file}.webp`, `assets/${h.students.file}-1536w.webp`, ...(h.landscape.night ? [`assets/${h.landscape.night}-1600w.webp`, `assets/${h.landscape.night}-2048w.webp`] : [])])
          if (!exists(f2)) at('error', 'hero', `Missing hero image file ${f2}.`);
      }
      if (d.pageHeader) for (const f2 of [`assets/${d.pageHeader.file}-1600w.webp`, `assets/${d.pageHeader.file}-2048w.webp`]) if (!exists(f2)) at('error', 'pageHeader', `Missing page header file ${f2}.`);
      if (d.glance && (!d.glance.light || !d.glance.dark)) at('error', 'glance', 'Add both At a glance photos, the daytime one and its evening twin, or remove both.');
      if (d.glance) for (const t of ['light', 'dark']) {
        const g = d.glance[t];
        if (!g) continue;
        if (!g.head) at('error', `glance.${t}.head`, `Measure the head size of the ${t === 'light' ? 'daytime' : 'evening'} At a glance photo, so people are never shown larger than in the hero.`);
        else if (g.head < 0.1 || g.head > 0.22) at('warning', `glance.${t}.head`, `The ${t === 'light' ? 'daytime' : 'evening'} At a glance photo’s heads are ${g.head} of its height; 0.15 to 0.17 fills the section best.`);
        for (const f2 of [g.src, g.small]) if (!exists(f2)) at('error', `glance.${t}`, `Missing photo file ${f2}.`);
      }
      // v1.22: the Student guide's background (no people) and For parents (people, measured), day and evening;
      // decision 52: the Destinations menu's photo, by day and at night (drawn small, so not measured).
      for (const part of ['life', 'family', 'menu']) {
        const sp = d[part], word = {life: 'Student guide', family: 'For parents', menu: 'Destinations menu'}[part];
        if (!sp) continue;
        if (!sp.light || !sp.dark) at('error', part, `Add both ${word} photos, the daytime one and its evening twin, or remove both.`);
        for (const t of ['light', 'dark']) {
          const g = sp[t];
          if (!g) continue;
          if (part === 'family' && !g.head) at('error', `${part}.${t}.head`, `Measure the heads in the ${t === 'light' ? 'daytime' : 'evening'} ${word} photo, so people are never shown larger than in the hero.`);
          else if (part === 'family' && (g.head < 0.1 || g.head > 0.22)) at('warning', `${part}.${t}.head`, `The ${t === 'light' ? 'daytime' : 'evening'} ${word} photo’s heads are ${g.head} of its height; 0.14 to 0.18 suits the section.`);
          for (const f2 of [g.src, g.small]) if (!exists(f2)) at('error', `${part}.${t}`, `Missing photo file ${f2}.`);
        }
      }
      const ns = new Set();
      for (const g of d.gallery) {
        if (ns.has(g.n)) at('error', 'gallery', `Two campus photos are numbered ${g.n}.`);
        ns.add(g.n);
        for (const f2 of [`assets/lf-${d.key}-${g.n}.webp`, `assets/${g.large}`]) if (!exists(f2)) at('error', `gallery.${g.n}`, `Missing photo file ${f2}.`);
      }
      if (on && s.page && !isEuropean(d) && d.kind === 'country' && d.gallery.length && d.gallery.length < 3) at('warning', 'gallery', 'Campus life looks best with three photos.');
      if (!d.seo.title || !/edventure/.test(d.seo.title)) at('warning', 'seo.title', 'The page title should end with “| edventure”.');
    }
    // Web addresses of destination pages (v1.22): their own format, and no two alike.
    const slugs = new Map();
    for (const d of content.destinations) {
      const sl = slugOf(d), at = (level, field, msg) => add(level, 'Destinations', d.name, field, msg, d.status !== 'live');
      if (d.seo.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.seo.slug)) at('error', 'seo.slug', 'The page address may use only small letters, numbers and single hyphens, for example study-in-japan.');
      if (slugs.has(sl)) at('error', 'seo.slug', `${slugs.get(sl)} already uses the page address /${sl}/.`);
      slugs.set(sl, d.name);
      if (d.seo.description && d.seo.description.length < 70) at('warning', 'seo.description', 'Search engines show about 150 characters: a description under 70 says little.');
    }
    const scenes = heroScenes(content);
    if (!scenes.length) add('error', 'Home page', 'Hero', 'hero', 'The home page hero needs at least one scene.');
    if (scenes.length > MAX_SCENES) add('error', 'Home page', 'Hero', 'hero', `The hero shows at most ${MAX_SCENES} scenes (it has ${scenes.length}). Switch Home hero off for some destinations.`);
    if (europe && europe.status === 'live' && !europe.show.hero) add('warning', 'Destinations', 'Europe', 'show.hero', 'The Europe scene is switched off, so European countries have no place in the home hero.');
    const cmp = live(content).filter(d => d.show.compare);
    if (cmp.length < 2) add('warning', 'Destinations', '', 'show.compare', 'Compare needs at least two destinations, so the section is hidden.');

    // Site settings
    const site = content.site;
    if (!/edventure/.test(site.seo.title)) add('error', 'Site settings', 'Search engines', 'seo.title', 'The site title must include “edventure”.');
    for (const id of ['why', 'paths', 'how', 'compare', 'costs', 'stories', 'parents', 'faq', 'book']) {
      const sct = site.sections[id];
      if (!sct || !sct.heading) add('fatal', 'Home page', id, `sections.${id}.heading`, `The ${id} section needs a heading.`);
    }
    content.faq.forEach((f, i) => f.a.forEach(p => {
      for (const m of p.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) if (!/^https:\/\//.test(m[2])) add('error', 'FAQ', f.q, `${i}.a`, `The link “${m[1]}” must start with https://`);
      if (/<[a-z]/i.test(p)) add('error', 'FAQ', f.q, `${i}.a`, 'Answers are plain text: write links as [text](https://address).');
    }));

    // Stories
    const st = content.stories;
    st.real.forEach((s, i) => {
      if (!s.consent) add('error', 'Student stories', s.name, `real.${i}.consent`, 'A real story needs the date the student agreed to share it.');
      if (!content.destinations.some(d => d.key === s.country)) add('error', 'Student stories', s.name, `real.${i}.country`, `Unknown destination “${s.country}”.`);
      if (s.photo && !exists(s.photo)) add('error', 'Student stories', s.name, `real.${i}.photo`, `Missing photo ${s.photo}.`);
    });
    st.samples.forEach((s, i) => {
      if (/\s/.test(s.name.trim())) add('error', 'Student stories', s.name, `samples.${i}.name`, 'Sample stories use a first name only, never a full name.');
      if (!/^(University|College) name$/.test(s.university)) add('error', 'Student stories', s.name, `samples.${i}.university`, 'Sample stories never name a real university: write “University name” or “College name”.');
      if (s.photo) add('error', 'Student stories', s.name, `samples.${i}.photo`, 'Sample stories show initials, never a photo.');
    });
    if (st.showSamples && !st.real.length) add('warning', 'Student stories', '', 'showSamples', 'Sample stories are showing. Switch them off before the site goes public.');
    // The privacy notice (v1.22): someone to write to, before the site goes public.
    const pv = site.privacy;
    if (pv) {
      if (pv.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(pv.email)) add('error', 'Site settings', 'Privacy notice', 'privacy.email', `“${pv.email}” is not an email address.`);
      if (!pv.email && !site.contact.email) add('warning', 'Site settings', 'Privacy notice', 'privacy.email', 'The privacy notice needs an email address people can write to about their details. Add it under Settings › Privacy notice before the site goes public.');
      if (pv.updated && monthsAgo(pv.updated, today) > 12) add('warning', 'Site settings', 'Privacy notice', 'privacy.updated', 'The privacy notice has not been reviewed for over a year.');
    }
    // Marketing and SEO (v1.22).
    const shown = site.seo.description.replace('{destinations}', 'the UK, Australia, New Zealand, Canada, Europe and 8 more destinations');
    if (shown.length > 165) add('warning', 'Site settings', 'Search engines', 'seo.description', `Search results show about 155 characters; this description is about ${shown.length} with its list of destinations, so Google will cut it.`);
    const m = site.marketing;
    if (m) {
      const at = (level, field, msg) => add(level, 'Marketing and SEO', '', field, msg);
      for (const [k, t] of Object.entries(TRACKERS)) if (m[k] && !t.re.test(m[k])) at('error', `marketing.${k}`, `The ${t.name} “${m[k]}” is not in the usual format (for example ${t.example}).`);
      for (const [k, v] of Object.entries(VERIFY)) if (m.verify && m.verify[k] && !v.re.test(m.verify[k])) at('error', `marketing.verify.${k}`, `The ${v.name} code looks wrong. Copy only the code inside content="…", not the whole tag.`);
      for (const [k, host] of Object.entries(SOCIAL)) {
        const u = m.social && m.social[k];
        if (!u) continue;
        let ok = false; try { const h = new URL(u).hostname; ok = /^https:/.test(u) && (h === host || h.endsWith('.' + host)); } catch {}
        if (!ok) at('error', `marketing.social.${k}`, `The ${k} link must be a full https:// address on ${host}.`);
      }
      if (m.googleAdsLabel && !m.googleAds) at('error', 'marketing.googleAds', 'A lead conversion label needs the Google Ads tag ID (AW-…) too.');
      if (tracking(m) && !site.seo.domain) at('warning', 'marketing', 'Tracking runs only on your web address, never in previews. Add the address under Settings › Search engines.');
      if (tracking(m) && m.consent === false) at('warning', 'marketing.consent', 'Tracking starts without asking visitors. Many countries require consent for marketing cookies: check with an adviser before switching this off.');
    }
    // Business details (decision 51).
    const bz = site.business;
    if (bz) {
      const at = (level, field, msg) => add(level, 'Business details', '', field, msg);
      ((bz.phones || []).slice(0, 2)).forEach((p, i) => { const d = String(p || '').replace(/\D/g, ''); if (p && (d.length < 9 || d.length > 15 || /[^\d\s+()-]/.test(p))) at('error', `business.phones.${i}`, 'Write the phone number with 9 to 15 digits, for example 077 123 4567 or +94 77 123 4567.'); });
      if ((bz.phones || []).filter(Boolean).length > 2) at('error', 'business.phones', 'Up to two phone numbers.');
      if (bz.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(bz.email)) at('error', 'business.email', 'Check the email address.');
      if (bz.mapUrl && !/^https:\/\/\S+$/.test(bz.mapUrl)) at('error', 'business.mapUrl', 'The map link must be a full https:// address (for example from Google Maps › Share).');
      for (const [k, name] of DAYS) {
        const h = bz.hours && bz.hours[k];
        if (!h || (!h.open && !h.close)) continue;
        if (!TIME.test(h.open || '') || !TIME.test(h.close || '')) at('error', `business.hours.${k}`, `${name}: add both the opening and the closing time, or leave both empty for closed.`);
        else if (h.open >= h.close) at('error', `business.hours.${k}`, `${name}: the closing time must be after the opening time.`);
      }
      (bz.holidays || []).forEach((h, i) => {
        if (!DAY.test(h.date || '')) at('error', `business.holidays.${i}.date`, 'Each holiday needs a date.');
        if ((h.open || h.close) && !span(h)) at('error', `business.holidays.${i}.open`, 'Special hours need an opening time before the closing time; leave both empty when closed all day.');
      });
      if ((bz.holidays || []).length > 40) at('error', 'business.holidays', 'Up to 40 holidays and special days.');
    }
    if (!site.contact.collect && !site.contact.endpoint && !site.contact.whatsapp && !site.contact.email) add('warning', 'Booking and contact', '', 'contact', 'The booking form is not connected yet: it tells visitors nothing was sent. Switch on “Collect inquiries here” (Inquiries › Booking form).');
    return issues;
  }

  /* ---------- What changed, in plain words (for Publish and Version history) ---------- */
  const FIELD_NAMES = {name: 'name', short: 'short name', article: '“the”', menuQuestion: 'menu question', intro: 'introduction', cities: 'cities',
    currency: 'currency', askBeforeApply: 'question to ask', visa: 'visa text', official: 'official sources', facts: 'course lengths and intakes',
    page: 'page text', seo: 'page title', group: 'region', kind: 'kind', guide: 'student guide'};
  const SECTION_NAMES = {why: 'Why edventure', paths: 'Your starting point', how: 'How it works', compare: 'Compare destinations', costs: 'Costs',
    stories: 'Student stories', parents: 'For parents', faq: 'FAQ', book: 'Book a consultation'};
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function describeChanges(before, after) {
    const out = [];
    const B = Object.fromEntries((before.destinations || []).map(d => [d.key, d]));
    const A = Object.fromEntries((after.destinations || []).map(d => [d.key, d]));
    const statusWord = {live: 'now live', paused: 'paused', draft: 'back to draft'};
    for (const k of new Set([...Object.keys(B), ...Object.keys(A)])) {
      const b = B[k], a = A[k];
      if (!b) { out.push(`${a.name}: new destination (${a.status === 'live' ? 'live' : a.status}).`); continue; }
      if (!a) { out.push(`${b.name}: removed.`); continue; }
      const bits = [];
      if (a.status !== b.status) bits.push(statusWord[a.status]);
      const sw = PLACES.filter(p => a.show[p] !== b.show[p]).map(p => `${PLACE_NAMES[p]} ${a.show[p] ? 'on' : 'off'}`);
      if (sw.length) bits.push(sw.join(', '));
      const fields = Object.keys(FIELD_NAMES).filter(f => !same(a[f], b[f])).map(f => FIELD_NAMES[f]);
      if (fields.length) bits.push(`changed ${fields.join(', ')}`);
      const photos = [];
      if (!same(a.hero, b.hero)) {
        const ha = a.hero || {}, hb = b.hero || {};
        if (!same(ha.landscape?.file, hb.landscape?.file) || !same(ha.landscape?.night, hb.landscape?.night)) photos.push('hero landscape');
        if (!same(ha.students?.file, hb.students?.file) || !same(ha.students?.headShare, hb.students?.headShare)) photos.push('hero students');
        if (!photos.length) bits.push('changed hero scene');
      }
      if (!same(a.pageHeader, b.pageHeader)) photos.push('page header');
      if (!same(a.glance, b.glance)) photos.push('At a glance photos');
      if (!same(a.gallery, b.gallery)) photos.push('campus photos');
      if (photos.length) bits.push(`new or changed ${photos.join(', ')}`);
      if (bits.length) out.push(`${a.name}: ${bits.join('; ')}.`);
    }
    // Order among destinations that exist in both versions (adding or removing one is reported above).
    const order = (c, other) => (c.destinations || []).filter(d => (other.destinations || []).some(x => x.key === d.key)).sort(byOrder).map(d => d.key).join();
    if (order(before, after) !== order(after, before)) out.push('The order of destinations changed.');
    const sb = before.site || {}, sa = after.site || {};
    const secs = Object.keys(SECTION_NAMES).filter(id => !same((sa.sections || {})[id], (sb.sections || {})[id])).map(id => SECTION_NAMES[id]);
    if (secs.length) out.push(`Home page text or visibility: ${secs.join(', ')}.`);
    if (!same(sa.paths, sb.paths)) out.push('Your starting point tabs changed.');
    if (!same(sa.how, sb.how)) out.push('How it works steps changed.');
    if (!same(sa.parents, sb.parents)) out.push('For parents questions changed.');
    if (!same(sa.contact, sb.contact)) out.push('The booking form connection changed.');
    if (!same(sa.seo, sb.seo)) out.push('Search engine settings changed.');
    if (!same(sa.officialDomains, sb.officialDomains)) out.push('The list of official domains changed.');
    if (!same(sa.marketing, sb.marketing)) out.push('Marketing and SEO settings changed.');
    if (!same(after.faq, before.faq)) {
      const n = (after.faq || []).length - (before.faq || []).length;
      out.push(n > 0 ? `FAQ: ${n} question${n > 1 ? 's' : ''} added.` : n < 0 ? `FAQ: ${-n} question${n < -1 ? 's' : ''} removed.` : 'FAQ answers changed.');
    }
    if (!same(after.tools, before.tools)) out.push('Planning tools text changed.');
    const stb = before.stories || {}, sta = after.stories || {};
    if (stb.showSamples !== sta.showSamples) out.push(`Sample stories switched ${sta.showSamples ? 'on' : 'off'}.`);
    if (!same(sta.real, stb.real)) {
      const n = (sta.real || []).length - (stb.real || []).length;
      out.push(n > 0 ? `${n} real stor${n > 1 ? 'ies' : 'y'} added.` : n < 0 ? `${-n} stor${n < -1 ? 'ies' : 'y'} removed.` : 'Student stories edited.');
    }
    return out;
  }

  return {validate, textIssues, describeChanges, SECTION_NAMES, GUIDE_TOPICS, GUIDE_PARENTS, TRACKERS, VERIFY, SOCIAL, business, slugOf, kebab, tracking, heroReady, checkSchema, heroScenes, live, isEuropean, domainOk, monthsAgo, theName,
    MONTHS, PLACES, PLACE_NAMES, MAX_SCENES, HERO_AUTO_FROM, HEAD_K, HEAD_K_MIN, HEAD_K_MAX, EUROPE_LOCK};
});
