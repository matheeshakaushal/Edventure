/* edventure site build, shared (v1.18)
   Turns content (the files in content/) into the generated parts of the site: the hero scenes, the site data
   (#site-data), the meta description, the footer's destination links, section text (data-c), switched-off sections
   (data-c-off), guides.json (each destination's student guide, fetched only when its page opens, v1.21), robots.txt
   and sitemap.xml. No file access here, so the same code runs in Node (tools/build.js) and
   in the browser (the hosted admin, which builds index.html into each draft it saves). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./content-rules.js'));
  else root.EdvSiteBuild = factory(root.EdvRules);
})(typeof self !== 'undefined' ? self : this, function (rules) {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

/* The functions below sit at the left margin on purpose: their template literals are the page markup. */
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
      glance: d.glance && d.glance.light && d.glance.dark ? d.glance : null,
      life: d.life && d.life.light && d.life.dark ? d.life : null, family: d.family && d.family.light && d.family.dark ? d.family : null,
      gallery: d.gallery, seoTitle: d.seo.title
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
// More than six names would make a long description: name five, then count the rest.
const list = all => {
  const names = all.length > 6 ? [...all.slice(0, 5), `${all.length - 5} more destinations`] : all;
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};
function metaDescription(content) {
  const names = rules.live(content).filter(d => !rules.isEuropean(d) && d.show.page).map(d => `${d.article ? d.article + ' ' : ''}${d.short}`);
  return content.site.seo.description.replace('{destinations}', list(names));
}
// European countries are listed on the Europe page, so the footer names them only when Europe is not in the menu.
function footerLinks(data) {
  const europeListed = data.destinations.some(d => d.key === 'europe' && d.show.menu);
  return data.destinations.filter(d => d.show.menu && !(europeListed && d.group === 'europe')).map(d => `<a href="#country/${d.key}">${esc(d.name)}</a>`).join('');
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
  html = between(html, 'head', headTags(content, null));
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
  if (!domain) return null;
  const pages = ['', ...Object.values(pathsOf(content)).map(sl => sl + '/'), 'privacy'];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>https://${domain}/${p}</loc></url>`).join('\n')}\n</urlset>\n`;
}

// The student guides of the destinations visitors can open, kept out of index.html so the home page stays light.
// The owner's check dates and sources stay in content/.
function guides(content) {
  const out = {};
  for (const d of rules.live(content)) {
    if (!d.show.page || !d.guide) continue;
    const {checkedOn, source, ...g} = d.guide;
    const keep = Object.fromEntries(Object.entries(g).filter(([, v]) => Array.isArray(v) ? v.length : v));
    if (Object.keys(keep).length) out[d.key] = keep;
  }
  return JSON.stringify({v: 1, guides: out}) + '\n';
}

/* ---------- Search engines, sharing and marketing (v1.22) ----------
   The page head: its canonical address, Open Graph and X (Twitter) cards, structured data (schema.org), the
   owner's verification codes and, when a tracking ID is set, the settings track.js reads. Every value comes from
   checked content (IDs must match their exact format in content-rules.js) and is escaped. */
const SHARE_W = 1200, SHARE_H = 630;
const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
const plain = t => String(t).replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '$1');
function destDescription(d) {
  return (d.seo && d.seo.description) || `Study in ${d.article ? d.article + ' ' : ''}${d.name} from Sri Lanka: how to apply, typical course lengths and intakes, costs to plan, work rules and the official visa pages.`;
}
function headTags(content, d, opts = {}) {
  const site = content.site, m = site.marketing || {}, domain = site.seo.domain;
  const url = domain ? `https://${domain}/${d ? rules.slugOf(d) + '/' : ''}` : '';
  const abs = p => domain ? `https://${domain}/${p}` : p;
  const title = d ? (d.seo.title || `Study in ${d.article ? d.article + ' ' : ''}${d.name} | edventure`) : site.seo.title;
  const desc = d ? destDescription(d) : metaDescription(content);
  const image = abs((d && opts.shareImage && opts.shareImage(d)) || 'assets/og/edventure.jpg');
  const out = [];
  if (url) out.push(`<link rel="canonical" href="${esc(url)}">`);
  out.push(`<meta property="og:type" content="website">`, `<meta property="og:site_name" content="edventure">`, `<meta property="og:locale" content="en_GB">`,
    `<meta property="og:title" content="${esc(title)}">`, `<meta property="og:description" content="${esc(desc)}">`);
  if (url) out.push(`<meta property="og:url" content="${esc(url)}">`);
  out.push(`<meta property="og:image" content="${esc(image)}">`, `<meta property="og:image:width" content="${SHARE_W}">`, `<meta property="og:image:height" content="${SHARE_H}">`,
    `<meta property="og:image:alt" content="${esc(d ? `Study in ${d.article ? d.article + ' ' : ''}${d.name}, with edventure` : 'edventure: plan your study abroad journey from Sri Lanka')}">`,
    `<meta name="twitter:card" content="summary_large_image">`, `<meta name="twitter:title" content="${esc(title)}">`, `<meta name="twitter:description" content="${esc(desc)}">`, `<meta name="twitter:image" content="${esc(image)}">`);
  for (const [k, v] of Object.entries(rules.VERIFY)) if (m.verify && m.verify[k] && v.re.test(m.verify[k])) out.push(`<meta name="${v.meta}" content="${esc(m.verify[k])}">`);
  // Structured data. The organisation is named by its brand: the legal name stays in the footer (CLAUDE.md).
  const social = Object.keys(rules.SOCIAL).map(k => m.social && m.social[k]).filter(Boolean);
  const org = {'@type': 'Organization', name: 'edventure', description: metaDescription(content), areaServed: {'@type': 'Country', name: 'Sri Lanka'}, address: {'@type': 'PostalAddress', addressCountry: 'LK'}};
  if (domain) Object.assign(org, {'@id': `https://${domain}/#organization`, url: `https://${domain}/`});
  if (social.length) org.sameAs = social;
  const c = site.contact || {};
  if (c.email || c.whatsapp) org.contactPoint = Object.assign({'@type': 'ContactPoint', contactType: 'customer service', areaServed: 'LK', availableLanguage: ['en', 'si', 'ta']}, c.email ? {email: c.email} : {}, c.whatsapp ? {telephone: '+' + String(c.whatsapp).replace(/\D/g, '')} : {});
  const graph = [org];
  const faq = list => ({'@type': 'FAQPage', mainEntity: list.map(f => ({'@type': 'Question', name: f.q, acceptedAnswer: {'@type': 'Answer', text: plain([].concat(f.a).join(' '))}}))});
  if (!d) {
    graph.push(Object.assign({'@type': 'WebSite', name: 'edventure', inLanguage: 'en'}, domain ? {'@id': `https://${domain}/#website`, url: `https://${domain}/`, publisher: {'@id': `https://${domain}/#organization`}} : {}));
    if (content.faq && content.faq.length) graph.push(faq(content.faq));
  } else {
    if (domain) graph.push({'@type': 'BreadcrumbList', itemListElement: [{'@type': 'ListItem', position: 1, name: 'Home', item: `https://${domain}/`}, {'@type': 'ListItem', position: 2, name: `Study in ${d.name}`, item: url}]});
    if (d.guide && d.guide.faq && d.guide.faq.length) graph.push(faq(d.guide.faq));
  }
  out.push(`<script type="application/ld+json">${json({'@context': 'https://schema.org', '@graph': graph})}</script>`);
  // Marketing tags: their settings, and track.js, which runs them only on the live address and after consent.
  if (rules.tracking(m)) {
    const cfg = {domain: domain || '', consent: m.consent !== false, text: m.consentText || ''};
    for (const [k, t] of Object.entries(rules.TRACKERS)) if (m[k] && t.re.test(m[k])) cfg[k] = m[k];
    out.push(`<script type="application/json" id="edv-track">${json(cfg)}</script>`, `<script src="track.js" defer></script>`);
  }
  return '\n' + out.join('\n') + '\n';
}

/* ---------- Pages for the host (v1.22) ----------
   tools/dist.js writes one page per destination at /<slug>/ (study-in-japan): its own title, description,
   canonical address, sharing cards and structured data, so search engines can find and list each destination.
   The page is the site itself, opened on that destination (window.EDV_ROUTE), with <base href="/"> so its files and
   links resolve from the root. The home page and these pages share window.EDV_PATHS, so links use clean addresses. */
function pathsOf(content) {
  return Object.fromEntries(runtime(content).destinations.filter(d => d.show.page).map(d => [d.key, rules.slugOf(content.destinations.find(x => x.key === d.key))]));
}
function withPaths(html, content) {
  const paths = pathsOf(content);
  // <base href="/">: files and links resolve from the root, whichever address the page shows (it changes in place).
  return html.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<base href="/">\n<script>window.EDV_PATHS=${json(paths)};</script>`)
    // The hero's and the footer's links, written as #country/<key>, take the clean addresses too.
    .replace(/href="#country\/([a-z]+)"/g, (m, k) => paths[k] ? `href="/${paths[k]}/"` : m);
}
function landingPages(indexHtml, content, opts = {}) {
  const out = {}, data = runtime(content), base = withPaths(indexHtml, content);
  for (const r of data.destinations.filter(x => x.show.page)) {
    const d = content.destinations.find(x => x.key === r.key), L = r.landscape;
    const title = d.seo.title || `Study in ${d.article ? d.article + ' ' : ''}${d.name} | edventure`;
    let html = base.replace('<base href="/">', `<base href="/">\n<script>window.EDV_ROUTE=${json('country/' + d.key)};</script>`);
    html = html.replace(/(<title>)[^<]*(<\/title>)/, (x, a, b) => a + esc(title) + b);
    html = html.replace(/(<meta name="description" content=")[^"]*(")/, (x, a, b) => a + esc(destDescription(d)) + b);
    html = between(html, 'head', headTags(content, d, opts));
    // Its header photo first; the home hero's first scene waits (lazy) until someone opens the home page.
    if (L) html = html.replace('<!-- build:head -->', `<link rel="preload" as="image" href="assets/${L.file}-1600w.webp" imagesrcset="assets/${L.file}-1600w.webp 1600w, assets/${L.file}-2048w.webp 2048w" imagesizes="100vw" fetchpriority="high">\n<!-- build:head -->`);
    html = html.replace(/fetchpriority="high" decoding="async"/g, 'loading="lazy" decoding="async"')
      .replace(/(<div class="scene-students"><img )(?![^>]*loading=)/g, '$1loading="lazy" ');
    out[`${rules.slugOf(d)}/index.html`] = html;
  }
  return out;
}
function notFound(content) {
  const dests = runtime(content).destinations.filter(d => d.show.page && d.group !== 'europe');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found | edventure</title>
<link rel="preload" href="/assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
<script>(function(){try{var t=localStorage.getItem('evtheme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();</script>
</head>
<body>
<main class="section not-found">
  <div class="wrap">
    <a class="wordmark" href="/">edventure</a>
    <svg class="nf-route" viewBox="0 0 240 90" width="240" height="90" aria-hidden="true" focusable="false"><path d="M12 72 C 70 66, 92 24, 228 20" stroke-dasharray="4 8"/><circle class="nf-from" cx="12" cy="72" r="7"/><circle class="nf-to" cx="228" cy="20" r="7"/></svg>
    <p class="eyebrow">Page not found</p>
    <h1>This route doesn’t lead anywhere.</h1>
    <p class="lede">The page may have moved, or the address may have a typing error. Start again from the home page, or choose a destination.</p>
    <div class="actions"><a class="button" href="/">Go to the home page</a><a class="button button-quiet" href="/#book">Book a consultation</a></div>
    <ul class="nf-links" role="list">${dests.map(d => `<li><a class="text-link" href="/${esc(rules.slugOf(content.destinations.find(x => x.key === d.key)))}/">Study in ${esc(d.the + d.name)}</a></li>`).join('')}</ul>
  </div>
</main>
</body>
</html>
`;
}

/* ---------- The privacy notice (v1.22, privacy.html) ----------
   Built from how the site actually works, so it stays true when the owner changes a setting: what the booking form
   collects, where requests go (contact settings), which tracking tools are set (marketing), what stays in the
   browser. The owner sets who to write to, how long requests are kept and an optional note (site.json › privacy).
   The company's legal name appears only in the page's footer, as on the home page. Relative links: it works at the
   site's root on a computer, on the host (served as /privacy) and in the demo. */
const TOOL_INFO = {
  gtm: ['Google Tag Manager', 'Google', 'Loads and manages the measuring tools below.'],
  ga4: ['Google Analytics', 'Google', 'Counts visits and which pages and destinations people read, so we know what helps.'],
  googleAds: ['Google Ads', 'Google', 'Tells us which adverts led to a consultation request, without saying who you are.'],
  metaPixel: ['Meta Pixel', 'Meta (Facebook and Instagram)', 'Measures our Facebook and Instagram adverts, and lets us show them to people who visited.'],
  tiktokPixel: ['TikTok Pixel', 'TikTok', 'Measures our TikTok adverts.'],
  linkedin: ['LinkedIn Insight Tag', 'LinkedIn', 'Measures our LinkedIn adverts.'],
  clarity: ['Microsoft Clarity', 'Microsoft', 'Shows how pages are used (clicks and scrolling, as heatmaps and recordings). What you type is hidden.']
};
function privacyPage(content) {
  const site = content.site, pv = site.privacy || {}, c = site.contact || {}, m = site.marketing || {};
  const email = pv.email || c.email, months = pv.retentionMonths || 24;
  const tools = Object.keys(TOOL_INFO).filter(k => m[k] && rules.TRACKERS[k].re.test(m[k]));
  const asks = m.consent !== false;
  const date = pv.updated ? new Date(pv.updated + 'T12:00:00Z').toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}) : '';
  const contactLine = email
    ? `Write to <a href="mailto:${esc(email)}">${esc(email)}</a>${pv.phone ? ` or call ${esc(pv.phone)}` : ''}${pv.address ? `, or by post to ${esc(pv.address)}` : ''}.`
    : 'use the booking form on our home page and tell us your request is about your details.';
  const routes = [];
  if (c.collect) routes.push('Your request is kept with our website host, Cloudflare, where only we can read it. Cloudflare’s servers may be outside Sri Lanka.');
  if (c.endpoint) routes.push('Your request is sent to the service we use to receive requests.');
  if (c.whatsapp) routes.push('If the form hands your request to WhatsApp, it is sent through WhatsApp (Meta) when you press send there.');
  if (c.email) routes.push('If the form hands your request to your email app, it is sent from your own email account when you press send.');
  if (!routes.length) routes.push('At the moment the booking form sends nothing: it shows you a summary to keep, and says so.');
  const row = (name, what, kept) => `<tr><th scope="row"><code>${name}</code></th><td>${what}</td><td>${kept}</td></tr>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Privacy notice | edventure</title>
<meta name="description" content="How edventure uses the details you share when you book a consultation, the cookies the site uses, and how to ask us to see, correct or delete your details.">
${site.seo.domain ? `<link rel="canonical" href="https://${esc(site.seo.domain)}/privacy">\n` : ''}<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%23252B31'/%3E%3Ccircle cx='10' cy='21' r='3' fill='%23B8D856'/%3E%3Ccircle cx='22' cy='11' r='3' fill='%23E7474B'/%3E%3Cpath d='M10 21c4-1 4-9 12-10' stroke='%23FAFAF6' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E">
<link rel="preload" href="assets/fonts/sora-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="styles.css">
<script>(function(){try{var t=localStorage.getItem('evtheme');var d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=d?'dark':'light';}catch(e){document.documentElement.dataset.theme='light';}})();</script>
</head>
<body>
<a class="skip" href="#privacy-main">Skip to content</a>
<header class="legal-top"><div class="wrap"><a class="wordmark" href="./">edventure</a><a class="text-link" href="./#book">Book a consultation <span aria-hidden="true">→</span></a></div></header>
<main class="section legal" id="privacy-main">
  <div class="wrap legal-wrap">
    <p class="eyebrow">Your details</p>
    <h1>Privacy notice</h1>
    <p class="lede">How edventure uses the details you share with us, the cookies this website uses, and the choices you have.${date ? ` Last updated ${date}.` : ''}</p>

    <h2>Who we are</h2>
    <p>This website belongs to edventure, a study abroad consultancy in Sri Lanka. Our company’s legal name is at the foot of this page. For anything about your details: ${contactLine}</p>

    <h2>What we collect, and why</h2>
    <ul>
      <li><strong>When you book a consultation:</strong> your name, your phone or WhatsApp number, your email if you give it, the destination, study level and start date you choose, and whether you are a parent or guardian. We use them only to arrange your consultation and follow it up.</li>
      <li><strong>The planning tools</strong> (the budget, the timeline, the document checklist and the others) work in your browser. What you type in them is not sent to us.</li>
      <li>We never ask for passport numbers, exam results or payment details on this website.</li>
    </ul>

    <h2>Where your request goes</h2>
    <ul>${routes.map(r => `<li>${r}</li>`).join('')}
      <li>We may copy it into the tools we use to manage enquiries, such as email, a spreadsheet or a customer relationship system, only to arrange your consultation.</li>
      <li>We don’t sell your details, and we don’t pass them to universities or anyone else without your agreement.</li>
    </ul>

    <h2>How long we keep it</h2>
    <p>We keep a consultation request for ${months} months after our last contact with you, then delete it. If you become our client, we keep what we need for your application for as long as we are helping you.</p>

    <h2>Cookies and storage in your browser</h2>
    <p>These are always used. They stay in your browser and are never sent to us:</p>
    <div class="legal-table"><table>
      <thead><tr><th scope="col">Name</th><th scope="col">What it does</th><th scope="col">How long</th></tr></thead>
      <tbody>${row('evtheme', 'Remembers whether you chose light or dark mode.', 'Until you clear your browser’s data')}${row('edv-seen', 'Remembers that the welcome animation has played, so it shows once per visit.', 'Until you close the tab')}${tools.length && asks ? row('edv-consent', 'Remembers your cookie choice.', 'Until you clear your browser’s data') : ''}</tbody>
    </table></div>
    ${tools.length ? `<p>${asks ? 'These are used <strong>only if you choose “Allow”</strong> in the cookie banner. You can change your choice at any time with “Cookie settings” at the foot of every page.' : 'These measuring tools are used on this website:'}</p>
    <div class="legal-table"><table>
      <thead><tr><th scope="col">Tool</th><th scope="col">Run by</th><th scope="col">Why we use it</th></tr></thead>
      <tbody>${tools.map(k => `<tr><th scope="row">${TOOL_INFO[k][0]}</th><td>${TOOL_INFO[k][1]}</td><td>${TOOL_INFO[k][2]}</td></tr>`).join('')}</tbody>
    </table></div>
    <p>Each tool sets its own cookies and follows its own privacy policy. We never give them your name, phone number or email. They may store data outside Sri Lanka.</p>` : '<p>We don’t use analytics or advertising cookies at the moment. If we start, this page will list them first, and the site will ask for your agreement.</p>'}

    <h2>Your choices</h2>
    <p>You can ask us to show you the details we hold about you, to correct them or to delete them, and you can tell us to stop contacting you at any time. ${email ? `Write to <a href="mailto:${esc(email)}">${esc(email)}</a>.` : 'Use the booking form and tell us what you need.'} Sri Lanka’s Personal Data Protection Act, No. 9 of 2022, gives you rights over your personal data.</p>

    <h2>Students under 18</h2>
    <p>Our advice is for students planning university study and their families. If you are under 18, please ask a parent or guardian to book the consultation with you.</p>

    <h2>Keeping it safe</h2>
    <p>The website sends your request over an encrypted connection (HTTPS), and only we can sign in to read requests.</p>
${pv.extra ? `\n    <h2>Also</h2>\n${String(pv.extra).split(/\n\s*\n/).map(t => `    <p>${esc(t.trim())}</p>`).join('\n')}\n` : ''}
    <h2>Changes</h2>
    <p>When we change how we use your details, we update this page and the date at the top.</p>
    <p class="legal-back"><a class="button" href="./">Back to the home page</a></p>
  </div>
</main>
<footer class="footer"><div class="wrap"><div class="footer-meta"><span>Edventure (PVT) Ltd · Sri Lanka</span><span>Study abroad planning from Sri Lanka.</span><a href="./" class="to-top">Home</a></div></div></footer>
</body>
</html>
`;
}

// Every generated file for this content, given the current index.html. sitemap is null until a domain is set.
function outputs(indexHtml, content) {
  return {'index.html': renderIndex(indexHtml, content), 'guides.json': guides(content), 'privacy.html': privacyPage(content), 'robots.txt': robots(content), 'sitemap.xml': sitemap(content)};
}
return {renderIndex, runtime, metaDescription, robots, sitemap, guides, privacyPage, outputs, headTags, landingPages, withPaths, pathsOf, notFound, destDescription};
});
