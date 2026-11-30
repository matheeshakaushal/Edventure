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
  const MAX_SCENES = 7;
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
    [/\bai[- ]generated\b|\bgenerated (by|with) ai\b|\bartificial intelligence\b|\bmidjourney\b|\bdall-?e\b/i, 'describes an image as AI-generated']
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
  const NOT_TEXT = /(\.|^)(url|src|small|file|large|night|key|kind|group|status|placeholder|placeholderNight|href|tool|bg|id|code|action|photo|consent|checkedOn|accent|mobileFocus|source|domain|endpoint|email|whatsapp)$/;

  /* ---------- Helpers shared with the build and the admin ---------- */
  const byOrder = (a, b) => (a.order - b.order) || a.key.localeCompare(b.key);
  function live(content) { return content.destinations.filter(d => d.status === 'live').sort(byOrder); }
  function isEuropean(d) { return d.group === 'europe'; }
  // Hero scenes: live standalone destinations with Home hero on and their images in place, in order.
  function heroScenes(content) { return live(content).filter(d => !isEuropean(d) && d.show.hero && d.hero); }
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

  /* ---------- All checks ---------- */
  // content: {site, faq, tools, stories, destinations: [...], schema}. opts.fileExists(path) checks assets.
  function validate(content, opts = {}) {
    const issues = [];
    const today = opts.today || new Date().toISOString().slice(0, 10);
    const add = (level, area, item, field, message) => issues.push({level, area, item, field, message});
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
    const lint = (value, area, item, base = '') => {
      for (const [p, s] of strings(value, base)) {
        if (NOT_TEXT.test(p)) continue;
        for (const [level, msg] of textIssues(s)) add(level, area, item, p, `“${s.length > 60 ? s.slice(0, 57) + '…' : s}” ${msg}`);
      }
    };
    lint(content.site, 'Home page', '');
    lint(content.faq, 'FAQ', '');
    lint(content.tools, 'Planning tools', '');
    lint(content.stories, 'Student stories', '');
    for (const d of content.destinations) lint(d, 'Destinations', d.name);

    const domains = content.site.officialDomains.map(x => x.domain);
    const exists = opts.fileExists || (() => true);

    // Destinations
    const seen = new Set();
    const europe = content.destinations.find(d => d.key === 'europe');
    for (const d of content.destinations) {
      const at = (level, field, msg) => add(level, 'Destinations', d.name, field, msg);
      if (seen.has(d.key)) at('fatal', 'key', `Two destinations use the web address name “${d.key}”.`);
      seen.add(d.key);
      if (d.kind === 'region' && d.group === 'europe') at('error', 'group', 'A region cannot sit under Europe.');
      if (isEuropean(d)) {
        if (d.hero) at('error', 'hero', 'European countries are shown through the Europe scene, so they have no hero scene of their own.');
        if (d.show.hero) at('error', 'show.hero', 'European countries are shown through the Europe scene: switch Home hero off.');
        if (!europe) at('error', 'group', 'A European country needs the Europe destination.');
      }
      if (d.key === 'europe' && d.hero) {
        const h = d.hero;
        if (h.landscape.file !== EUROPE_LOCK.landscape || h.landscape.night !== EUROPE_LOCK.night || h.students.file !== EUROPE_LOCK.students)
          at('error', 'hero', 'Europe’s hero images are locked and must stay as they are.');
      }
      const on = d.status === 'live';
      const s = d.show;
      if (s.menu && !s.page) at('error', 'show.menu', 'The destinations menu links to the destination’s page: switch its page on, or the menu off.');
      if (s.hero && !isEuropean(d)) {
        if (!d.hero) at('error', 'show.hero', 'Home hero needs a landscape, a student cut-out and their descriptions. Add them under Hero scene.');
        if (!s.page) at('error', 'show.hero', 'The hero scene’s “Explore destination” button opens the destination’s page: switch its page on, or Home hero off.');
      }
      if (s.tools && !d.currency.code) at('error', 'show.tools', 'Planning tools work in one currency: add a three-letter currency code (for example EUR), or switch Planning tools off.');
      if (s.compare) {
        const f = d.facts;
        if (!f.ug.text || !f.pg.text || !f.intakes.text || !f.intakes.main.length) at('error', 'facts', 'Compare needs course lengths and main intakes. Add them under Facts, or switch Compare off.');
      }
      if (s.page && !isEuropean(d) && !d.hero && !d.pageHeader) at('error', 'show.page', 'A destination page needs a landscape for its header: add a hero scene or a page header photo.');
      if (on && !d.official.length) at('error', 'official', 'Add at least one official source.');
      d.official.forEach((o, i) => {
        if (!domainOk(o.url, domains)) at('error', `official.${i}.url`, `“${o.label}” must link to an official government or EU website (https). Its address is not on the list of official domains.`);
        if (monthsAgo(o.checkedOn, today) > 12) at('warning', `official.${i}.checkedOn`, `“${o.label}” has not been checked for over a year. Open it, confirm it is current, and update the date.`);
      });
      if (s.compare && monthsAgo(d.facts.checkedOn, today) > 12) at('warning', 'facts.checkedOn', 'The typical course lengths and intakes have not been checked for over a year.');
      const f = d.facts;
      for (const m of [...f.intakes.main, ...f.intakes.some]) if (m < 1 || m > 12) at('error', 'facts.intakes', 'Months must be between 1 and 12.');
      if (f.ug.years[0] > f.ug.years[1] || f.pg.years[0] > f.pg.years[1]) at('error', 'facts', 'The usual course length cannot be longer than the longest.');
      if (d.hero) {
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
      if (d.glance) for (const t of ['light', 'dark']) {
        const g = d.glance[t];
        if (!g.head) at('error', `glance.${t}.head`, `Measure the head size of the ${t === 'light' ? 'daytime' : 'evening'} At a glance photo, so people are never shown larger than in the hero.`);
        else if (g.head < 0.1 || g.head > 0.22) at('warning', `glance.${t}.head`, `The ${t === 'light' ? 'daytime' : 'evening'} At a glance photo’s heads are ${g.head} of its height; 0.15 to 0.17 fills the section best.`);
        for (const f2 of [g.src, g.small]) if (!exists(f2)) at('error', `glance.${t}`, `Missing photo file ${f2}.`);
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
    if (!site.contact.endpoint && !site.contact.whatsapp && !site.contact.email) add('warning', 'Booking and contact', '', 'contact', 'The booking form is not connected yet: it tells visitors nothing was sent.');
    return issues;
  }

  return {validate, textIssues, checkSchema, heroScenes, live, isEuropean, domainOk, monthsAgo, theName,
    MONTHS, PLACES, PLACE_NAMES, MAX_SCENES, HEAD_K, HEAD_K_MIN, HEAD_K_MAX, EUROPE_LOCK};
});
