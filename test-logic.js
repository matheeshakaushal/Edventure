const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const source = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
const elements = {};
// The site's content reaches app.js as #site-data in index.html (written by tools/build.js).
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
elements['site-data'] = {textContent: html.match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/)[1]};
const context = vm.createContext({
  document: {
    getElementById(id) { return elements[id] ??= { innerHTML: '' }; },
  },
  localStorage: { getItem() {}, setItem() {} },
  Date
});
vm.runInContext(source.slice(0, source.indexOf('let photoSet')), context);
const results = vm.runInContext('results', context);

function test(name, tool, values, expected) {
  results(tool, values);
  for (const value of expected) assert.ok(elements.result.innerHTML.includes(value), name + ' missing ' + value);
  console.log('PASS ' + name);
}
const amounts = {country:'au',tuition:20000,scholarship:2000,paid:5000,living:10000,upfront:2000,fx:200};
test('Budget costs, LKR, and chart', 'budget', amounts, [
  'AUD 30,000 / LKR 6,000,000', 'AUD 25,000 / LKR 5,000,000', 'Net tuition 60%'
]);
test('Excess scholarship', 'budget', {...amounts,scholarship:20001}, ['Check amounts']);
test('Excess deposit', 'budget', {...amounts,paid:18001}, ['Check amounts']);
test('Invalid exchange rate', 'budget', {...amounts,fx:0}, ['Check amounts']);
test('Overflow rejected', 'budget', {...amounts,fx:1e308}, ['Check amounts']);
test('Decimal deposit', 'budget', {country:'ca',tuition:0.3,scholarship:0.1,paid:0.2,living:0,upfront:0,fx:100}, ['CAD 0 / LKR 0']);
test('Study path', 'path', {country:'uk',qual:'O/L or equivalent',level:'Master’s degree',subject:'Engineering',english:'Test completed'}, ['foundation','postgraduate level','scores are accepted']);
test('Intake month offsets', 'timeline', {country:'ca',month:'2027-09'}, ['September 2026','September 2027']);
test('Invalid intake', 'timeline', {country:'ca',month:'2027-13'}, ['Enter a valid start month']);
test('Readiness', 'readiness', {r0:'Prepared',r1:'Not started',r2:'Prepared',r3:'In progress',r4:'Prepared'}, ['3 of 5','value="3"','Prioritize']);
test('Consultation output escaping', 'consult', {country:'nz',level:'Bachelor’s degree',subject:'Engineering',intake:'Within 6 months',questions:'<script>'}, ['&lt;script&gt;','No appointment has been booked']);
assert.ok(!elements.result.innerHTML.includes('<script>'), 'Consultation result escaped markup');

/* ---------- Content, build and destination switches (v1.18) ---------- */
{
  const {readContent, runtime, renderIndex} = require('./tools/build.js');
  const rules = require('./tools/content-rules.js');
  const base = readContent(__dirname);
  const exists = f => fs.existsSync(path.join(__dirname, f));
  const blocking = c => rules.validate(c, {today: '2026-11-30', fileExists: exists}).filter(i => i.level !== 'warning');
  const copy = () => JSON.parse(JSON.stringify(base));
  const dest = (c, k) => c.destinations.find(d => d.key === k);
  assert.deepEqual(blocking(base).map(i => i.message), [], 'Current content has no blocking problems');
  console.log('PASS Content passes every check');

  const index = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  assert.equal(renderIndex(index, base), index, 'index.html is up to date with content/');
  assert.equal(renderIndex(renderIndex(index, base), base), index, 'Building twice gives the same file');
  console.log('PASS Build is up to date and repeatable');

  // Each switch removes the destination from its own place only.
  const places = c => {
    const r = runtime(c), html = renderIndex(index, c), on = w => r.destinations.filter(d => d.show[w]).map(d => d.key);
    return {hero: [...html.matchAll(/id="scene-panel-(\w+)"/g)].map(m => m[1]), menu: on('menu'), compare: on('compare'), tools: on('tools'), booking: on('booking'), page: on('page')};
  };
  const all = places(base);
  for (const w of rules.PLACES) {
    const c = copy(); dest(c, 'nz').show[w] = false; if (w === 'page') dest(c, 'nz').show.menu = dest(c, 'nz').show.hero = false;
    const got = places(c);
    for (const v of rules.PLACES) assert.equal(got[v].includes('nz'), v === w || (w === 'page' && ['menu', 'hero'].includes(v)) ? false : all[v].includes('nz'), `New Zealand ${w} off: ${v}`);
  }
  const paused = copy(); dest(paused, 'nz').status = 'paused';
  const pp = places(paused);
  assert.ok(rules.PLACES.every(v => !pp[v].includes('nz')) && runtime(paused).paused.some(p => p.key === 'nz'), 'A paused destination is hidden everywhere');
  console.log('PASS Every destination switch, and pausing');

  // A European country sits under Europe and never gets a hero scene (Ireland, one of the researched drafts).
  const eu = copy(), ie = dest(eu, 'ie');
  const order = runtime(eu).destinations.map(d => d.key);
  assert.equal(order[order.indexOf('europe') + 1], 'ie', 'European countries follow Europe');
  assert.ok(!places(eu).hero.includes('ie'), 'No hero scene for a European country');
  assert.ok(!renderIndex(index, eu).includes('href="#country/ie">Ireland</a>'), 'The footer lists European countries on the Europe page, not one by one');
  ie.show.hero = true;
  assert.ok(blocking(eu).some(i => i.field === 'show.hero'), 'Home hero on a European country is refused');
  console.log('PASS European countries');

  // The owner's rules: Europe's hero is locked, at most 16 scenes (decision 31), brand name, claims, official links.
  const lock = copy(); dest(lock, 'europe').hero.students.file = 'students-other';
  assert.ok(blocking(lock).some(i => /locked/.test(i.message)), 'Europe hero locked');
  const many = copy();
  assert.equal(rules.heroScenes(base).length, 13, 'Every destination outside Europe has a hero scene (decision 31)');
  for (let i = 0; i < 4; i++) many.destinations.push({...JSON.parse(JSON.stringify(dest(many, 'nz'))), key: 'extra' + 'abcd'[i], name: 'Extra ' + i, order: 20 + i});
  assert.ok(blocking(many).some(i => /at most 16 scenes/.test(i.message)), 'Seventeen scenes refused');
  assert.ok(rules.textIssues('Edventure can help').some(([l]) => l === 'error'), 'Capital E refused');
  assert.ok(rules.textIssues('We guarantee a visa').some(([l]) => l === 'error'), 'A promise refused');
  assert.ok(!rules.textIssues('Ask whether places are guaranteed.').some(([l]) => l === 'error'), 'A question about guarantees is advice, not a claim');
  assert.ok(rules.textIssues('These photos are AI-generated').some(([l]) => l === 'error'), 'Never describe images as AI-generated');
  const link = copy(); dest(link, 'uk').official[0].url = 'https://visa-help.example.com/uk';
  assert.ok(blocking(link).some(i => /official government/.test(i.message)), 'Unofficial visa link refused');
  console.log('PASS Owner rules: Europe lock, at most 16 scenes, brand, claims, official links');

  // Researched destinations (v1.20): switched live on the owner's word before their links and facts were checked.
  // Unchecked items are listed to check before the site goes public, never blocking and never given a made-up date.
  const researched = base.destinations.filter(d => /^Switched live on 30 November 2026/.test(d.notes || ''));
  assert.ok(researched.length >= 26, 'The researched destinations are there');
  const shown = runtime(base).destinations.map(d => d.key);
  assert.ok(researched.every(d => d.status === 'live' && shown.includes(d.key)), 'They are live and shown');
  const domains = base.site.officialDomains.map(x => x.domain);
  assert.ok(researched.every(d => d.official.every(o => rules.domainOk(o.url, domains))), 'Every researched visa link is on an official domain');
  const all2 = rules.validate(base, {today: '2026-11-30', fileExists: exists});
  assert.ok(researched.every(d => all2.some(i => i.toCheck && i.item === d.name && i.level === 'warning')), 'Unchecked links and facts are listed to check, not blocking');
  assert.ok(researched.every(d => d.official.every(o => !o.checkedOn) && !d.facts.checkedOn), 'No checked date was filled in by research');
  const us = copy(), u = dest(us, 'us');
  u.official.forEach(o => { o.checkedOn = '2026-11-30'; }); u.facts.checkedOn = '2026-11-30'; u.guide.checkedOn = '2026-11-30';
  assert.ok(!rules.validate(us, {today: '2026-11-30', fileExists: exists}).some(i => i.toCheck && i.item === 'United States'), 'Checked, nothing is left to check');
  const pu = places(base);
  assert.ok(['menu', 'compare', 'tools', 'booking', 'page', 'hero'].every(v => pu[v].includes('us')), 'Live everywhere, with its own hero scene (decision 31)');
  // A destination switched on before its photos arrive (v1.20): route lines instead of a photo, and no hero scene.
  const bare = copy(), bu = dest(bare, 'us');
  bu.hero = null; bu.gallery = []; bu.glance = null; bu.show.hero = false;
  assert.ok(!rules.validate(bare, {today: '2026-11-30', fileExists: exists}).some(i => i.item === 'United States' && i.level !== 'warning'), 'Live without photos is allowed');
  assert.equal(runtime(bare).destinations.find(d => d.key === 'us').landscape, null, 'Its page draws route lines instead of a photo');
  assert.ok(!places(bare).hero.includes('us'), 'No hero scene without photos');
  // With the owner's photos (decision 30), the worldwide destinations have a landscape and a cut-out, ready for a hero scene.
  const ready = base.destinations.filter(d => ['us', 'my', 'sg', 'ae', 'jp', 'kr', 'cn', 'in'].includes(d.key));
  assert.ok(ready.every(d => rules.heroReady(d) && d.gallery.length === 3 && d.glance?.light && d.glance?.dark), 'The eight worldwide destinations have every photo');
  const draft = copy(); dest(draft, 'jp').status = 'draft'; dest(draft, 'jp').visa = 'Edventure guarantees a visa.';
  assert.ok(!blocking(draft).some(i => i.item === 'Japan') && rules.validate(draft, {today: '2026-11-30'}).some(i => i.item === 'Japan' && i.beforeLive), 'A draft’s problems wait until it goes live');
  assert.match(require('./tools/site-build.js').metaDescription(base), /and \d+ more destinations/, 'A long list of destinations is shortened in the description');
  console.log('PASS Researched destinations: live, to check before the site goes public, pages without photos');

  // Student guides (v1.21, decision 33): researched for every destination page, kept out of index.html, with official
  // pages beside the work and after-study rules, and left for the owner to check. At least two questions each: decision
  // 53 took out Italy's and India's questions about application portals.
  const site = require('./tools/site-build.js');
  const guidesFile = fs.readFileSync(path.join(__dirname, 'guides.json'), 'utf8'), G = JSON.parse(guidesFile).guides;
  assert.equal(guidesFile, site.guides(base), 'guides.json is up to date with content/');
  const pages = runtime(base).destinations.filter(d => d.show.page);
  assert.ok(pages.length >= 31 && pages.every(d => G[d.key] && rules.GUIDE_TOPICS.filter(t => G[d.key][t]).length >= 6 && G[d.key].faq.length >= 2 && G[d.key].register && G[d.key].money && G[d.key].emergency), 'Every destination page has a guide');
  assert.ok(!index.includes(G.uk.apply.slice(0, 40)) && !JSON.stringify(runtime(base)).includes('"guide"'), 'The guides stay out of index.html');
  assert.ok(pages.filter(d => d.kind !== 'region').every(d => G[d.key].timeZone && G[d.key].timeCity), 'Parents see the time difference');
  assert.ok(base.destinations.every(d => d.guide && !d.guide.checkedOn), 'Research left every guide unchecked');
  assert.equal(new Set(all2.filter(i => i.toCheck && i.field === 'guide.checkedOn').map(i => i.item)).size, pages.length, 'Each unchecked guide is listed to check, not blocking');
  const guideLinks = d => d.official.filter(o => ['work', 'after', 'rules'].includes(o.kind));
  assert.ok(base.destinations.every(d => (!d.guide.work && !d.guide.after) || guideLinks(d).length), 'Work and after-study rules sit beside an official page');
  const nolink = copy(); dest(nolink, 'uk').official = dest(nolink, 'uk').official.filter(o => !['work', 'rules'].includes(o.kind));
  assert.ok(blocking(nolink).some(i => i.field === 'guide.work'), 'Work rules without their official page are refused');
  const tz = copy(); dest(tz, 'jp').guide.timeZone = 'Asia/Atlantis';
  assert.ok(blocking(tz).some(i => i.field === 'guide.timeZone'), 'An unknown time zone is refused');
  const promise = copy(); dest(promise, 'ca').guide.after = 'We guarantee a work permit.';
  assert.ok(blocking(promise).some(i => i.field === 'guide.after'), 'No promises in the guide');
  const nopage = copy(); Object.assign(dest(nopage, 'nz').show, {page: false, menu: false, hero: false});
  assert.ok(!JSON.parse(site.guides(nopage)).guides.nz, 'A destination without a page has no guide online');
  // The time difference for parents, worked out on the page (app.js).
  const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const fn = name => app.slice(app.indexOf(name), app.indexOf('\n}\n', app.indexOf(name)) + 2);
  const timeAnswer = new Function('esc', fn('function zoneOffset') + app.slice(app.indexOf('const hoursText'), app.indexOf('\n', app.indexOf('const hoursText'))) + '\n' + fn('function timeAnswer') + '\nreturn timeAnswer;')(String);
  assert.match(timeAnswer({timeZone: 'Europe/London', timeCity: 'London'}), /^London is 4½ to 5½ hours behind Sri Lanka, depending on the time of year\. Right now, 8 pm in Colombo is [23]:30 pm in London\.$/);
  assert.match(timeAnswer({timeZone: 'Asia/Tokyo', timeCity: 'Tokyo'}), /^Tokyo is 3½ hours ahead of Sri Lanka all year\. Right now, 8 pm in Colombo is 11:30 pm in Tokyo\.$/);
  assert.match(timeAnswer({timeZone: 'Pacific/Auckland', timeCity: 'Auckland'}), /the next day in Auckland\.$/);
  assert.match(timeAnswer({timeZone: 'Asia/Kolkata', timeCity: 'New Delhi'}), /^New Delhi keeps the same time as Sri Lanka/);
  console.log('PASS Student guides: every destination, kept out of the home page, official pages beside the rules, to check');

  // Marketing and SEO (v1.22, decision 34): IDs in their exact format, tags only with consent and on the live address,
  // each destination's own page for search engines, a real 404, and share cards.
  const mk = copy(); Object.assign(mk.site.marketing, {gtm: 'GTM-ABC1234', ga4: 'G-ABCDE12345', metaPixel: '123456789012345'});
  assert.ok(!blocking(mk).length, 'Well-formed IDs pass');
  assert.ok(rules.validate(mk, {today: '2026-12-01', fileExists: exists}).some(i => i.field === 'marketing' && /web address/.test(i.message)), 'Tracking without a web address is flagged');
  const bad = copy(); Object.assign(bad.site.marketing, {gtm: 'GTM-123"><script>', metaPixel: 'abc'}); bad.site.marketing.verify.google = '<meta name=x>'; bad.site.marketing.social.facebook = 'http://evil.example/x';
  assert.deepEqual(blocking(bad).map(i => i.field).sort(), ['marketing.gtm', 'marketing.metaPixel', 'marketing.social.facebook', 'marketing.verify.google'], 'Malformed IDs, codes and links are refused');
  mk.site.seo.domain = 'edventure.example'; mk.site.marketing.verify.google = 'abcdefghijklmnopqrstuvwxyz0123';
  const headHome = site.headTags(mk, null), jpD = dest(mk, 'jp'), headJp = site.headTags(mk, jpD, {shareImage: d => `assets/og/${d.key}.jpg`});
  assert.ok(/rel="canonical" href="https:\/\/edventure\.example\/"/.test(headHome) && /og:image" content="https:\/\/edventure\.example\/assets\/og\/edventure\.jpg"/.test(headHome), 'Canonical address and share card on the home page');
  assert.ok(/google-site-verification" content="abcdefghijklmnopqrstuvwxyz0123"/.test(headHome) && /"FAQPage"/.test(headHome) && /"WebSite"/.test(headHome) && /id="edv-track"/.test(headHome) && /src="track\.js" defer/.test(headHome), 'Verification, structured data and the tag settings');
  assert.ok(/canonical" href="https:\/\/edventure\.example\/study-in-japan\/"/.test(headJp) && /assets\/og\/jp\.jpg/.test(headJp) && /"BreadcrumbList"/.test(headJp), 'A destination has its own address, card and breadcrumbs');
  assert.ok(!/edv-track/.test(site.headTags(base, null)) && !/canonical/.test(site.headTags(base, null)), 'No tags and no canonical address until they are set');
  assert.ok(!/Edventure \(PVT\)/.test(headHome), 'Structured data uses the brand name, not the legal name');
  const pagesOut = site.landingPages(index, mk);
  assert.equal(Object.keys(pagesOut).length, runtime(mk).destinations.filter(d => d.show.page).length, 'One page per destination with a page');
  const jpPage = pagesOut['study-in-japan/index.html'];
  assert.ok(jpPage.includes('<base href="/">') && jpPage.includes('window.EDV_ROUTE="country/jp"') && /<title>Study in Japan from Sri Lanka \| edventure<\/title>/.test(jpPage) && /rel="preload" as="image" href="assets\/scene-jp-1600w\.webp"/.test(jpPage), 'Its page opens on the destination, with its title and header photo first');
  assert.ok(!/href="#country\//.test(site.withPaths(index, base)), 'Links use the clean addresses on the host');
  assert.ok(/noindex/.test(site.notFound(base)) && /Page not found/.test(site.notFound(base)), 'A real page for unknown addresses');
  assert.ok(site.sitemap(mk).includes('https://edventure.example/study-in-japan/') && site.sitemap(base) === null, 'The sitemap lists every destination page once there is an address');
  const twin = copy(); dest(twin, 'jp').seo.slug = 'study-in-china';
  assert.ok(blocking(twin).some(i => i.field === 'seo.slug'), 'Two destinations cannot share an address');
  assert.ok(base.destinations.every(d => fs.existsSync(path.join(__dirname, `assets/og/${d.key}.jpg`))) && fs.existsSync(path.join(__dirname, 'assets/og/edventure.jpg')), 'Every destination has a share card');
  assert.ok(site.metaDescription(base).length <= 160, 'The home page description fits search results');
  // Destination section photos (v1.22): both themes or neither, and families measured.
  const half = copy(); dest(half, 'jp').family = {light: {src: 'assets/bg/parents-light.webp', small: 'assets/bg/parents-light-960w.webp', w: 1448, h: 1086, head: 0.18}, dark: null};
  assert.ok(blocking(half).some(i => i.field === 'family'), 'A section photo needs its evening twin');
  half.destinations.find(d => d.key === 'jp').family.dark = {src: 'assets/bg/parents-dark.webp', small: 'assets/bg/parents-dark-960w.webp', w: 1448, h: 1086};
  assert.ok(blocking(half).some(i => i.field === 'family.dark.head'), 'Families are measured');
  // The Destinations menu photo (decision 52): every destination has both, a night photo alone is refused, and the
  // site data carries the pair only.
  assert.ok(base.destinations.every(d => d.menu && d.menu.light && d.menu.dark && fs.existsSync(path.join(__dirname, d.menu.dark.small))), 'Every destination has its menu photos, day and night');
  const lone = copy(); dest(lone, 'jp').menu = {light: null, dark: dest(base, 'jp').menu.dark};
  assert.ok(blocking(lone).some(i => i.field === 'menu'), 'A menu photo needs its day twin');
  assert.ok(runtime(base).destinations.every(d => d.menu && d.menu.light.src && d.menu.dark.src), 'The menu photos reach the site data');
  // Decision 53: the site never says where or through what students apply.
  assert.ok(rules.textIssues('For most bachelor’s degrees you apply through UCAS.').some(([l]) => l === 'error') && rules.textIssues('Students apply directly to each university.').some(([l]) => l === 'error') && rules.textIssues('Applications go through the national admissions portal.').some(([l]) => l === 'error'), 'Application portals and routes are refused');
  assert.ok(!rules.textIssues('Check the requirements on the EU Immigration Portal.').length && !rules.textIssues('You apply for a residence permit through Identità.').length, 'Visa portals and visa steps still pass');
  assert.ok(base.destinations.every(d => !d.official.some(o => o.kind === 'guides')), 'No study guide or application portal is linked');
  const portal = copy(); dest(portal, 'jp').official.push({label: 'Study in Japan', url: 'https://www.studyinjapan.go.jp/en/', kind: 'guides', checkedOn: ''});
  assert.ok(blocking(portal).some(i => /official\.\d+\.kind/.test(i.field)), 'A study guide link is refused');
  // The tag script: never runs away from the live address, and sends no personal details.
  const trackJs = fs.readFileSync(path.join(__dirname, 'track.js'), 'utf8');
  assert.ok(/host !== String\(C\.domain\)/.test(trackJs) && /consent', 'default'/.test(trackJs) && !/(phone|email|name)\s*:/.test(trackJs.replace(/content_name|destination_name/g, '')), 'Tags run only on the live address, consent first, without personal details');
  console.log('PASS Marketing and SEO: IDs checked, consent first, a page per destination, 404, sitemap, share cards');

  // The privacy notice (v1.22): built from the settings, listing only the tools that are set, linked where details are asked for.
  const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const pvBase = plain(site.privacyPage(base));
  assert.equal(site.outputs(index, base)['privacy.html'], fs.readFileSync(path.join(__dirname, 'privacy.html'), 'utf8'), 'The build writes privacy.html, up to date');
  assert.ok(!/Google Tag Manager|Meta Pixel|edv-consent/.test(pvBase) && /evtheme/.test(pvBase), 'With no tracking IDs it lists only the site’s own storage');
  const pv = copy(); Object.assign(pv.site.marketing, {gtm: 'GTM-ABC1234', metaPixel: '123456789012345', clarity: 'abcd1234ef'});
  pv.site.privacy.email = 'hello@example.lk'; pv.site.privacy.retentionMonths = 18; pv.site.contact.collect = true;
  const pvHtml = site.privacyPage(pv), pvText = plain(pvHtml);
  assert.ok(['Google Tag Manager', 'Meta Pixel', 'Microsoft Clarity', 'edv-consent', 'hello@example.lk', '18 months', 'Cloudflare'].every(x => pvText.includes(x)) && !pvText.includes('TikTok'), 'It names the tools that are set, the email, the time kept and where requests are stored');
  assert.equal((pvHtml.match(/Edventure \(PVT\) Ltd/g) || []).length, 1, 'The legal name appears once, in the footer');
  assert.ok(!/\bEdventure\b(?! \(PVT\))/.test(pvHtml), 'The brand name stays lowercase');
  assert.ok(/href="privacy\.html"[^>]*>Privacy notice/.test(index) && /see our <a href="privacy\.html">privacy notice<\/a>/.test(index) && /href="privacy\.html">Privacy notice/.test(trackJs), 'Linked from the footer, the booking form and the cookie banner');
  assert.ok(site.sitemap(mk).includes('https://edventure.example/privacy'), 'The sitemap lists it');
  const noMail = copy(); noMail.site.privacy.email = ''; noMail.site.contact.email = '';
  assert.ok(rules.validate(noMail, {today: '2026-12-01', fileExists: exists}).some(i => i.field === 'privacy.email' && i.level === 'warning'), 'It asks for an email people can write to');
  const badMail = copy(); badMail.site.privacy.email = 'not-an-email';
  assert.ok(blocking(badMail).some(i => i.field === 'privacy.email'), 'A wrong email is refused');
  console.log('PASS Privacy notice: built from the settings, the tools that are set, linked where details are asked for');

  // v1.23: the owner's logo, a two-column footer, and the destination hero line's city and typical weather.
  assert.ok(/<symbol id="edv-logo" viewBox="[\d. ]+">/.test(index) && (index.match(/href="#edv-logo"/g) || []).length === 3, 'The logo is defined once and used in the header, footer and page loader');
  assert.ok(!/class="wordmark"[^>]*>edventure</.test(index) && site.privacyPage(base).includes('<svg class="logo"') && site.notFound(base).includes('<svg class="logo"'), 'No name set as text: the logo everywhere, privacy and 404 pages too');
  assert.ok(/fill="currentColor"/.test(site.LOGO.body) && /#B8D656/i.test(site.LOGO.body) && /#ED1C24/i.test(site.LOGO.body), 'Lettering in the text colour (black or white), marks in their own colours');
  assert.ok(['edventure-logo.svg', 'edventure-logo-white.svg', 'edventure-mark.svg', 'edventure-logo.png'].every(f => fs.existsSync(path.join(__dirname, 'assets/logo', f))) && /rel="icon" href="assets\/logo\/edventure-mark\.svg"/.test(index), 'Logo files and the tab icon');
  const footN = (index.match(/<!-- build:footer-destinations -->([\s\S]*?)<!-- \/build:footer-destinations -->/)[1].match(/<a /g) || []).length;
  assert.ok(footN > 8 && new RegExp(`<div class="foot-cols" style="--rows:${Math.ceil(footN / 2)}">`).test(index), 'More than eight destinations: two columns in the footer');
  const rt = runtime(base), rtDe = rt.destinations.find(d => d.key === 'de');
  assert.ok(rt.home && rt.home.city === 'Colombo' && rt.home.months.length === 12 && rtDe.geo.city === 'Berlin' && rtDe.geo.months.length === 12 && rtDe.geo.months.every(m => m.length === 3), 'Colombo and each city carry their typical weather by month');
  assert.equal(rt.destinations.find(d => d.key === 'europe').geo, null, 'A region has no city: its line shows no distance or weather');
  const moved = copy(); dest(moved, 'de').geo.city = 'Munich';
  assert.ok(rules.validate(moved, {today: '2026-12-01', fileExists: exists}).some(i => i.field === 'geo' && i.level === 'warning') && runtime(moved).destinations.find(d => d.key === 'de').geo.months === null, 'Typical weather must belong to the city it is shown for');
  const nowhere = copy(); dest(nowhere, 'de').geo.lat = 200;
  assert.ok(rules.validate(nowhere, {today: '2026-12-01', fileExists: exists}).some(i => /^geo/.test(i.field) && /fatal|error/.test(i.level)), 'A city needs real coordinates');
  console.log('PASS Logo everywhere, two-column footer, the hero line’s city and typical weather');
}

/* ---------- Smooth scrolling (v1.25) ---------- */
{
  const appSrc = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert.match(appSrc, /const TAU = 130;/, 'The wheel glide follows with a 130 ms time constant');
  assert.match(appSrc, /const ease = bezier\(\.4, 0, \.2, 1\);/, 'Links glide on the site\u2019s one easing curve');
  assert.match(appSrc, /if \(motionIsReduced\(\)\) \{ window\.scrollTo\(\{top: end, behavior: 'instant'\}\); return; \}/, 'With reduced motion a link jumps');
  assert.match(appSrc, /innerHeight \* 1\.5\) window\.scrollTo/, 'A long way cuts to a screen short first');
  assert.match(appSrc, /for \(const type of \['touchstart', 'keydown'\]\)/, 'Touch and keys take over a link\u2019s glide');
  assert.match(appSrc, /u\.pathname !== location\.pathname \|\| u\.search !== location\.search/, 'Only links to the page you are on are glided; others are left to the host\u2019s own handling');
  assert.match(appSrc, /if \(window\.smoothScroll\) smoothScroll\.to\(target\)/, 'Sections are reached through the glide');
  assert.match(appSrc, /const onHistory = \(\) => \{ if \(location\.href !== shownUrl\) renderLocation\(\); \};/, 'Back and Forward draw a page once');
  console.log('PASS Smooth scrolling: one engine for the wheel and links, reduced motion, takeover, history');
}

/* ---------- Photos in order, at full quality (v1.23) ---------- */
{
  const appSrc = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  // The home page's section photos wait for the hero's first scene, with a fallback even if no script runs.
  assert.match(page, /classList\.add\('photos-wait'\)/, 'index.html sets photos-wait before the page is drawn');
  assert.match(page, /setTimeout\(function\(\)\{document\.documentElement\.classList\.remove\('photos-wait'\);\},2500\)/, 'photos-wait is lifted after 2.5 s even without app.js');
  assert.match(appSrc, /setTimeout\(go, 2500\)/, 'Section photos wait at most 2.5 s for the hero (v1.25)');
  // v1.25: the rest start together right after the first scene, never one at a time behind the visitor, and wait while
  // a destination page is open.
  assert.match(appSrc, /sectionPhotos\.then\(\(\) => idle\(loadRest\)\)/, 'The home page\u2019s other photos start after the first scene, not the second');
  assert.ok(!/await arrived\(img\)/.test(appSrc) && !/fetchPriority = 'low'/.test(appSrc), 'No photo waits for the one before it, and none is forced to low priority');
  assert.match(appSrc, /classList\.contains\('on-subpage'\)\) \{ document\.addEventListener\('page-change'/, 'Home photos wait while a destination page is open');
  assert.match(css, /\.photos-wait #homepage \.bleed img\{display:none\}/, 'Waiting section photos are hidden, so the browser does not fetch them');
  assert.match(appSrc, /document\.addEventListener\('hero-first', go/, 'The hero’s first scene lets the section photos through');
  assert.match(appSrc, /sectionPhotos\.then\(\(\) => e\.target\.querySelectorAll\('\.bleed img'\)/, 'The look-ahead loader waits too');
  // A destination page's At a glance photo waits for its header photo; the same addresses come back.
  assert.match(appSrc, /glancePic = glancePic\.replace\(\/ \(src\|srcset\)="\/g, ' data-\$1="'\)\.replace\('<img ', '<img data-held '\)/, 'The At a glance photo is held');
  assert.match(appSrc, /arrived\(head, 3000\)/, 'A destination page\u2019s header photo comes first, at most 3 s');
  assert.match(appSrc, /if \(img\.loading === 'lazy'\) img\.loading = 'eager';\n        release\(img\);/, 'inOrder then gives every photo, held ones included, its addresses at once');
  assert.match(appSrc, /if \(frugal\(\) \|\| !soon\) \{ held\.forEach\(release\)/, 'With Save-Data or 2G, held photos are given back at once');
  // Quality: no photo is drawn from a smaller copy than before (sizes unchanged), and the hero keeps its 1600 and 2048 px copies.
  assert.match(appSrc, /sizes="\(max-width:960px\) 180vw, 120vw"/, 'At a glance keeps its sizes');
  assert.match(appSrc, /-1600w\.webp 1600w, assets\/\$\{L\.file\}-2048w\.webp 2048w/, 'The header landscape keeps both copies');
  console.log('PASS Photos in order at full quality: section photos wait for the hero, At a glance waits for the header photo');
}

/* ---------- Review fixes (v1.24) ---------- */
{
  const SB = require('./tools/site-build.js');
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const data = JSON.parse(html.match(/<script type="application\/json" id="site-data">([\s\S]*?)<\/script>/)[1]);
  // "Ask before you apply" is text, kept apart from the Student guide photos (both were called life until v1.24).
  for (const d of data.destinations) assert.equal(typeof d.ask, 'string', `${d.key}: ask is text`);
  const appSrc = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
  assert.ok(!/\$\{d\.life\}/.test(appSrc), 'app.js never prints the photo pair as text');
  assert.match(appSrc, /function routeCue\(pick, n\)/, 'Long route pickers get arrows and a count');
  // A month, name or acronym keeps its capital inside a sentence; no "usually mainly".
  const lowerSrc = appSrc.match(/const lower = t => (.*);\n/)[1];
  const lowerFn = new Function('t', `return (${lowerSrc.replace(/^t => /, '')})`);
  assert.equal(lowerFn('September, with some courses in January'), 'September, with some courses in January');
  assert.equal(lowerFn('Mainly October'), 'mainly October');
  assert.ok(!/usually \$\{lower\(f\.intakes\)\}/.test(appSrc), 'No "usually mainly" before the intakes');
  // Touch screens: hover motion is undone, so a tapped card does not stay lifted.
  const cssSrc = fs.readFileSync(path.join(__dirname, 'styles.css'), 'utf8');
  assert.match(cssSrc, /@media \(hover:none\),\(pointer:coarse\)\{[\s\S]*?\.tool:hover[^{]*\{--lift:0px;transform:none\}/, 'Hover lift is off on touch screens');
  // The hero's people (decision 43): their own width, never past the 1,536 px file, standing on the bottom edge.
  assert.match(cssSrc, /:root\{--hero-people-w:min\(121\.07svh,112vw,1536px\)\}/, 'Hero people sized like a normal screen');
  assert.match(cssSrc, /@media \(orientation:portrait\)\{:root\{--hero-people-w:min\(150vw,1536px\)\}\}/, 'Upright screens: as wide as keeps both faces in view');
  assert.match(cssSrc, /\.scene-students,\.destination-enhanced \.destination-scene \.scene-students\{bottom:min\(-40px,calc\(var\(--pw\) \/ -15\)\)\}/, 'Upright phones: people stand past the bottom edge');
  assert.match(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), /students-uk-1536w\.webp 1536w" sizes="\(orientation: portrait\) min\(150vw, 1536px\), \(min-aspect-ratio: 17\/10\) and \(min-height: 521px\) min\(140svh, 112vw, 1536px\), min\(121\.1svh, 112vw, 1536px\)"/, 'The cut-outs ask for the size they are drawn at');
  assert.ok(!/\.rail-node\[aria-current=step\] \.rail-dot\{background:#E4F68A/.test(cssSrc), 'The slide indicator has no lime highlight');
  assert.match(cssSrc, /\.rail-node \.rail-dot\{display:none\}/, 'The slide indicator has no dots');
  // The navigation bar: even spacing, buttons at the right edge when the links are hidden (phones and tablets).
  assert.match(cssSrc, /\.nav-shell\{justify-content:space-between\}/, 'Bar parts evenly spaced');
  assert.match(cssSrc, /\.nav-shell\{padding-left:18px\}\n  \.nav-links \+ \.nav-actions\{margin-left:auto\}/, 'Phones: menu and theme buttons at the right edge');
  assert.match(cssSrc, /@media \(min-aspect-ratio:17\/10\) and \(min-height:521px\)\{\n  :root\{--hero-people-w:min\(140svh,112vw,1536px\)\}/, 'Wide screens: larger people, never past the file');
  console.log('PASS Review fixes: Ask before you apply is text, long pickers show their length, hero people grounded, quiet indicator');
}

/* ---------- Online admin: sign-in session and the repository guard (v1.19) ---------- */
(async () => {
  const S = await import('./edge/session.js');
  const gh = await import('./functions/api/gh/[[path]].js');
  const env = {GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', GITHUB_REPO: 'owner/site', ADMIN_GITHUB_LOGIN: 'Owner', SESSION_SECRET: 'x'.repeat(40), GITHUB_API: 'http://127.0.0.1:9'};
  const sealed = await S.seal({t: 'token', l: 'owner', e: Date.now() + 60000}, env.SESSION_SECRET);
  assert.equal((await S.unseal(sealed, env.SESSION_SECRET)).t, 'token');
  assert.equal(await S.unseal(sealed, 'y'.repeat(40)), null, 'Another secret cannot open the session');
  assert.equal(await S.unseal(sealed.slice(0, -2) + 'AA', env.SESSION_SECRET), null, 'A changed cookie is refused');
  const req = (cookie, url = 'https://site.test/api/gh/repos/owner/site/git/ref/heads/main', init = {}) => new Request(url, {...init, headers: {Cookie: `${S.COOKIE}=${cookie}`, ...(init.headers || {})}});
  assert.ok(await S.session(req(sealed), env), 'The owner’s session is accepted (login is not case-sensitive)');
  const stranger = await S.seal({t: 'token', l: 'someone', e: Date.now() + 60000}, env.SESSION_SECRET);
  assert.equal(await S.session(req(stranger), env), null, 'Only ADMIN_GITHUB_LOGIN');
  const old = await S.seal({t: 'token', l: 'owner', e: Date.now() - 1}, env.SESSION_SECRET);
  assert.equal(await S.session(req(old), env), null, 'An expired session is refused');
  assert.ok(S.missing({...S.config({}), secret: ''}).length >= 4, 'Missing settings are listed');
  console.log('PASS Sign-in session: sealed, owner only, expiry');
  const status = async (r, path) => (await gh.onRequest({request: r, env, params: {path: path.split('/')}})).status;
  assert.equal(await status(req('nope'), 'repos/owner/site/git/ref/heads/main'), 401, 'Signed out');
  assert.equal(await status(req(sealed), 'repos/other/site/git/ref/heads/main'), 403, 'Another repository');
  assert.equal(await status(req(sealed), 'user'), 403, 'Outside the repository');
  assert.equal(await status(req(sealed), 'repos/owner/site/../other/x'), 403, 'Dot segments');
  // Encoded dot segments: the address GitHub would get must still be inside this repository.
  for (const p of ['repos/owner/site/%2e%2e/%2e%2e/user', 'repos/owner/site/%2E%2E/other/x', 'repos/owner/site/.%2e/other/x', 'repos/owner/site/x%2f..%2f..%2fother', 'repos/owner/site/%252e%252e/x'])
    assert.equal(await status(req(sealed), p), 403, 'Encoded escape: ' + p);
  assert.equal(gh.target('https://api.github.com', 'owner/site', ['repos', 'Owner', 'Site', 'git', 'ref', 'heads', 'main'], '?x=1')?.href, 'https://api.github.com/repos/Owner/Site/git/ref/heads/main?x=1', 'The repository name is not case-sensitive');
  assert.equal(gh.target('https://api.github.com', 'owner/site', ['repos', 'owner', 'site-other', 'x'], ''), null, 'A repository whose name only starts the same');
  assert.equal(await status(req(sealed, undefined, {method: 'POST', body: '{}'}), 'repos/owner/site/git/refs'), 403, 'A change without the admin header');
  assert.equal(await status(req(sealed, undefined, {method: 'POST', body: '{}', headers: {'X-Edv-Admin': '1', Origin: 'https://evil.test'}}), 'repos/owner/site/git/refs'), 403, 'A change from another site');
  console.log('PASS Repository guard: owner only, this repository only, changes only from the admin');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });

/* ---------- Inquiries: checking, forwarding to each place, settings, and the host's functions (v1.20) ---------- */
(async () => {
  const L = require('./tools/leads.js');
  const now = Date.UTC(2026, 11, 1, 9, 30);
  const form = {name: 'Nimal Perera', phone: '077 123 4567', email: 'Nimal@Example.com', destination: 'uk', destinationName: 'United Kingdom', level: 'Master’s degree', start: '6–12 months', parent: true, website: '', t: now - 60000, page: '/#book'};
  const q = L.normalize(form, now).inquiry;
  assert.equal(q.firstName, 'Nimal'); assert.equal(q.lastName, 'Perera'); assert.equal(q.email, 'nimal@example.com'); assert.equal(q.status, 'new'); assert.ok(q.parent);
  assert.ok(L.normalize({...form, website: 'http://spam.test'}, now).spam, 'The hidden field filled in: spam');
  assert.ok(L.normalize({...form, t: now - 800}, now).spam, 'Sent faster than a person can: spam');
  assert.equal(L.normalize({...form, name: ' '}, now).field, 'name');
  assert.equal(L.normalize({...form, phone: '12345'}, now).field, 'phone');
  assert.equal(L.normalize({...form, phone: '077 123 4567; DROP'}, now).field, 'phone');
  assert.equal(L.normalize({...form, email: 'not-an-email'}, now).field, 'email');
  assert.equal(L.normalize({...form, destination: '../x'}, now).inquiry.destination, 'unsure', 'Odd destinations become “not sure”');
  assert.equal(L.normalize({...form, name: 'Madonna'}, now).inquiry.lastName, 'Madonna', 'One name goes in the last name, which CRMs require');
  assert.equal(L.whatsappNumber('077 123 4567'), '94771234567'); assert.equal(L.whatsappNumber('+44 7700 900123'), '447700900123');
  assert.match(L.csv([{...q, name: '=HYPERLINK("x")'}]), /"'=HYPERLINK\(""x""\)"/, 'Spreadsheet formulas are neutralised in the CSV');
  q.id = '8235000000000-abc';
  // Each connector, with a stand-in for fetch that records what would be sent.
  const fake = (...answers) => { const calls = []; const f = async (url, o = {}) => { calls.push({url, ...o}); const [status, body] = answers[Math.min(calls.length - 1, answers.length - 1)]; return new Response(status === 302 || status === 204 ? null : typeof body === 'string' ? body : JSON.stringify(body), {status, headers: status === 302 ? {Location: 'https://x.test'} : {}}); }; f.calls = calls; return f; };
  let f = fake([200, {id: 'e1'}]), r = await L.send('email', q, {apiKey: 're_secret', to: 'a@x.lk, b@x.lk'}, f);
  assert.ok(r.ok); assert.equal(f.calls[0].url, 'https://api.resend.com/emails'); assert.equal(f.calls[0].headers.Authorization, 'Bearer re_secret');
  let body = JSON.parse(f.calls[0].body); assert.deepEqual(body.to, ['a@x.lk', 'b@x.lk']); assert.equal(body.reply_to, 'nimal@example.com'); assert.match(body.text, /Requested by: a parent or guardian/);
  f = fake([302]); r = await L.send('sheets', q, {url: 'https://script.google.com/macros/s/AKfy/exec'}, f);
  assert.ok(r.ok, 'Google’s redirect means the row was added'); assert.equal(f.calls[0].redirect, 'manual'); assert.equal(JSON.parse(f.calls[0].body).whatsapp, '94771234567');
  r = await L.send('sheets', q, {url: 'https://script.google.com/macros/s/AKfy/exec'}, fake([500, 'Script error']));
  assert.ok(!r.ok); assert.match(r.detail, /Script error/);
  f = fake([409, {message: 'Contact already exists. Existing ID: 551'}], [200, {id: '551'}], [201, {id: 'n1'}]);
  r = await L.send('hubspot', q, {token: 'pat-1'}, f);
  assert.ok(r.ok && /Contact 551, with the request as a note/.test(r.detail), 'HubSpot: an existing contact is updated, with a note');
  assert.equal(f.calls[1].method, 'PATCH'); assert.match(f.calls[1].url, /contacts\/551$/); assert.equal(JSON.parse(f.calls[0].body).properties.lifecyclestage, 'lead');
  assert.equal(JSON.parse(f.calls[2].body).associations[0].to.id, '551');
  f = fake([201, {id: '9'}], [201, {id: 'n'}]); r = await L.send('hubspot', q, {token: 'pat-1'}, f); assert.ok(r.ok && f.calls.length === 2, 'HubSpot: a new contact and its note');
  r = await L.send('hubspot', q, {token: 'bad'}, fake([401, {message: 'Authentication credentials not found.'}])); assert.ok(!r.ok && r.status === 401 && /credentials/.test(r.detail));
  f = fake([200, '']); r = await L.send('salesforce', q, {orgId: '00D5g000004ABCD'}, f);
  const sf = new URLSearchParams(f.calls[0].body); assert.ok(r.ok); assert.equal(sf.get('oid'), '00D5g000004ABCD'); assert.equal(sf.get('last_name'), 'Perera'); assert.equal(sf.get('lead_source'), 'Web');
  f = fake([201, {data: {id: 7}}], [201, {data: {id: 'lead-1'}}], [201, {data: {id: 3}}]); r = await L.send('pipedrive', q, {apiToken: 'tok en'}, f);
  assert.ok(r.ok); assert.deepEqual(f.calls.map(c => c.url.split('?')[0].split('/').pop()), ['persons', 'leads', 'notes']); assert.match(f.calls[0].url, /api_token=tok%20en/);
  assert.equal(JSON.parse(f.calls[1].body).person_id, 7); assert.equal(JSON.parse(f.calls[2].body).lead_id, 'lead-1');
  f = fake([200, {result: 12}]); r = await L.send('bitrix', q, {url: 'https://co.bitrix24.com/rest/1/abc123'}, f);
  assert.ok(r.ok); assert.equal(f.calls[0].url, 'https://co.bitrix24.com/rest/1/abc123/crm.lead.add.json'); assert.equal(JSON.parse(f.calls[0].body).fields.LAST_NAME, 'Perera');
  f = fake([200, 'ok']); r = await L.send('webhook', q, {url: 'https://hooks.zapier.com/hooks/catch/1/x', secret: 's3'}, f);
  assert.ok(r.ok); assert.equal(f.calls[0].headers['X-Edventure-Secret'], 's3'); assert.equal(JSON.parse(f.calls[0].body).destinationName, 'United Kingdom');
  f = fake([200, 'ok']); assert.ok((await L.send('zoho', q, {url: 'https://flow.zoho.com/123/flow/webhook/incoming?zapikey=x'}, f)).ok);
  f = fake([200, 'ok']); r = await L.send('zoho', q, {url: 'https://example.com/hook'}, f); assert.ok(!r.ok && f.calls.length === 0, 'A setting that cannot work is not sent');
  r = await L.send('webhook', q, {url: 'https://hooks.test/x'}, async () => { throw new Error('getaddrinfo ENOTFOUND'); }); assert.ok(!r.ok && /Could not reach/.test(r.detail), 'Never throws');
  const sent = await L.forward(q, {channels: {webhook: {on: true, url: 'https://hooks.test/x'}, email: {on: false, apiKey: 'k', to: 'a@x.lk'}}}, fake([200, 'ok']));
  assert.deepEqual(sent.map(x => [x.channel, x.ok]), [['webhook', true]], 'Only places switched on');
  assert.ok(!L.describe('webhook', q, {url: 'https://hooks.test/x', secret: 'shh'}).includes('shh') && !L.describe('bitrix', q, {url: 'https://co.bitrix24.com/rest/1/abc123'}).includes('abc123'), 'The demo’s description hides secrets');
  // Settings: secrets are kept and never sent back.
  const stored = {channels: {hubspot: {on: true, token: 'pat-na1-secret-9z8y', last: {ok: true}}, webhook: {on: true, url: 'https://hooks.test/x', secret: 'abc'}}};
  const masked = L.mask(stored);
  assert.deepEqual(masked.channels.hubspot.token, {saved: true, hint: '…9z8y'}); assert.ok(!JSON.stringify(masked).includes('secret-9z8y'));
  const merged = L.merge(stored, {channels: {hubspot: {on: true, token: {saved: true}}, webhook: {on: false, url: 'https://hooks.test/y', secret: '', clear: ['secret']}, email: {on: true, apiKey: 're_new', to: 'x'}}});
  assert.equal(merged.channels.hubspot.token, 'pat-na1-secret-9z8y', 'A saved secret is kept'); assert.ok(merged.channels.hubspot.last, 'The last test result is kept');
  assert.equal(merged.channels.webhook.secret, '', 'A secret can be removed'); assert.equal(merged.channels.webhook.url, 'https://hooks.test/y');
  assert.deepEqual(L.problems(merged).map(p => p[0]), ['email'], 'Places switched on that cannot work are listed');
  console.log('PASS Inquiries: checked, spam kept out, sent to email, Sheets and each CRM, secrets kept');

  // The host's functions, with a stand-in for its storage.
  const S = await import('./edge/session.js');
  const post = (await import('./functions/api/inquiry.js')).onRequestPost;
  const admin = (await import('./functions/api/inquiries/[[path]].js')).onRequest;
  const kvMap = new Map(), kv = {
    async get(k) { return kvMap.get(k)?.v ?? null; }, async put(k, v, o = {}) { kvMap.set(k, {v: String(v), m: o.metadata}); }, async delete(k) { kvMap.delete(k); },
    async list({prefix}) { return {keys: [...kvMap.keys()].filter(k => k.startsWith(prefix)).sort().map(name => ({name, metadata: kvMap.get(name).m})), list_complete: true}; }
  };
  const env = {GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', GITHUB_REPO: 'owner/site', SESSION_SECRET: 'z'.repeat(40), ADMIN_GITHUB_LOGIN: 'owner', INQUIRIES: kv};
  const site = 'https://site.test';
  const visitor = (b, h = {}) => new Request(site + '/api/inquiry', {method: 'POST', headers: {'Content-Type': 'application/json', Origin: site, ...h}, body: JSON.stringify({...b, t: Date.now() - 60000})});
  const waits = [], ctx = request => ({request, env, waitUntil: p => waits.push(p)});
  assert.equal((await post({request: visitor(form), env: {}})).status, 503, 'Without storage the form is told, and falls back');
  assert.equal((await post(ctx(visitor(form, {Origin: 'https://evil.test'})))).status, 403, 'Only from this site');
  assert.equal((await post(ctx(visitor({...form, website: 'x'})))).status, 200); assert.equal([...kvMap.keys()].filter(k => k.startsWith('q:')).length, 0, 'Spam is answered politely and not kept');
  const bad = await post(ctx(visitor({...form, phone: '1'}))); assert.equal(bad.status, 400); assert.equal((await bad.json()).field, 'phone');
  const cookie = await S.seal({t: 'token', l: 'owner', e: Date.now() + 60000}, env.SESSION_SECRET);
  const call = (method, p, b, h = {}) => admin({request: new Request(`${site}/api/inquiries/${p}`, {method, headers: {Cookie: `${S.COOKIE}=${cookie}`, 'Content-Type': 'application/json', ...h}, body: b ? JSON.stringify(b) : undefined}), env, params: {path: p ? p.split('/') : undefined}});
  const ok = (method, p, b) => call(method, p, b, {'X-Edv-Admin': '1', Origin: site}).then(x => x.json());
  await ok('PUT', 'settings', {channels: {webhook: {on: true, url: 'https://hooks.test/lead', secret: 'shared-secret-1'}}});
  assert.ok(!kvMap.get('settings').v.includes('shared-secret-1') && !kvMap.get('settings').v.includes('hooks.test'), 'Settings are stored encrypted');
  const realFetch = globalThis.fetch, hook = fake([200, 'ok']); globalThis.fetch = hook;
  try {
    assert.equal((await post(ctx(visitor(form)))).status, 200); await Promise.all(waits);
    assert.equal(hook.calls.length, 1, 'Forwarded after answering'); assert.equal(hook.calls[0].headers['X-Edventure-Secret'], 'shared-secret-1');
    const inbox = await ok('GET', '');
    assert.equal(inbox.items.length, 1); assert.equal(inbox.items[0].name, 'Nimal Perera'); assert.equal(inbox.items[0].forwardOk, 1);
    const id = inbox.items[0].id;
    assert.equal((await admin({request: new Request(`${site}/api/inquiries/`), env, params: {}})).status, 401, 'Signed out');
    assert.equal((await call('PATCH', id, {status: 'contacted'})).status, 403, 'A change without the admin header');
    assert.equal((await ok('PATCH', id, {status: 'booked', notes: 'Called on Monday'})).status, 'booked');
    assert.equal((await ok('PATCH', id, {status: 'hacked'})).status, 'booked', 'Unknown statuses are ignored');
    assert.match((await call('GET', 'export').then(x => x.text())), /Nimal Perera,.*Consultation booked,Called on Monday/);
    assert.equal((await ok('GET', 'settings')).channels.webhook.secret.hint, '…et-1');
    assert.ok((await ok('POST', 'test', {channel: 'webhook'})).ok); assert.equal(JSON.parse(hook.calls[1].body).name, 'Test Lead edventure');
    assert.ok((await ok('GET', 'settings')).channels.webhook.last.ok, 'The test result is kept');
    assert.equal((await ok('POST', `${id}/forward`, {channel: 'webhook'})).forwards.length, 1, 'Sending again replaces the earlier result');
    assert.equal((await call('GET', '../settings')).status, 404, 'Odd addresses are refused');
    await ok('DELETE', id); assert.equal((await ok('GET', '')).items.length, 0, 'Deleted for good');
    for (let i = 0; i < 6; i++) await post(ctx(visitor({...form, name: 'Flood ' + i})));
    assert.equal((await post(ctx(visitor(form)))).status, 429, 'At most eight requests in ten minutes from one address');
  } finally { globalThis.fetch = realFetch; }
  assert.deepEqual(await admin({request: new Request(`${site}/api/inquiries`, {headers: {Cookie: `${S.COOKIE}=${cookie}`}}), env: {...env, INQUIRIES: undefined}, params: {}}).then(x => x.json()).then(x => [x.ready, x.items.length]), [false, 0], 'Without storage the admin explains how to add it');
  console.log('PASS Inquiries online: kept, forwarded, owner only, encrypted settings, flood limit');
})().catch(e => { console.error('FAIL', e.message, e.stack); process.exit(1); });

/* ---------- The weather now on the live site (v1.23): /api/weather ---------- */
(async () => {
  const W = await import('./functions/api/weather.js');
  assert.deepEqual(['clearsky_day', 'fair_night', 'partlycloudy_day', 'cloudy', 'lightrainshowers_day', 'heavysnow', 'rainandthunder', 'fog'].map(W.kindOf), ['sun', 'moon', 'partly', 'cloud', 'rain', 'snow', 'thunder', 'fog']);
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const env = {ASSETS: {fetch: async () => new Response(html)}, WEATHER_API: 'https://met.test/compact'};
  const calls = [], realFetch = globalThis.fetch, store = new Map();
  globalThis.fetch = async (u, o) => {
    calls.push([String(u), o.headers['User-Agent']]);
    const home = Math.abs(+new URL(u).searchParams.get('lat') - 6.9271) < .01;
    return new Response(JSON.stringify({properties: {timeseries: [{time: '2026-12-06T06:00:00Z', data: {instant: {details: {air_temperature: home ? 29.4 : 2.6}}, next_1_hours: {summary: {symbol_code: home ? 'lightrain' : 'cloudy'}}}}]}}));
  };
  globalThis.caches = {default: {match: async k => store.has(k.url) ? store.get(k.url).clone() : undefined, put: async (k, r) => { store.set(k.url, r); }}};
  try {
    const waits = [], get = k => W.onRequestGet({request: new Request('https://edventure.test/api/weather?k=' + encodeURIComponent(k)), env, waitUntil: p => waits.push(p)});
    const j = await (await get('de')).json(); await Promise.all(waits);
    assert.deepEqual([j.from.t, j.from.kind, j.to.t, j.to.kind], [29, 'rain', 3, 'cloud'], 'Colombo and Berlin now');
    assert.ok(calls.length === 2 && calls.every(c => c[1] === 'edventure-site/1.0 https://edventure.test') && calls.some(c => /lat=52\.5200&lon=13\.4050/.test(c[0])), 'MET Norway is asked for the two places, with the site named');
    await get('de'); assert.equal(calls.length, 2, 'Each place is fetched at most every 30 minutes');
    assert.equal((await get('zz')).status, 404); assert.equal((await get('europe')).status, 404, 'A region has no city'); assert.equal((await get('../x')).status, 400, 'Odd requests are refused');
    globalThis.fetch = async () => new Response('busy', {status: 503}); store.clear();
    assert.equal((await get('jp')).status, 503, 'If MET Norway is down, the page keeps the typical weather');
  } finally { globalThis.fetch = realFetch; delete globalThis.caches; }
  console.log('PASS The weather now: two places, the site named, cached for 30 minutes, typical weather when it fails');
})().catch(e => { console.error('FAIL', e.message, e.stack); process.exit(1); });

/* ---------- Business details and Google Business Profile mapping (decision 51) ---------- */
{
  const R = require('./tools/content-rules.js'), B = R.business, b = B.blank();
  b.phones = ['077 123 4567', '+44 20 7946 0000'];
  for (const k of ['mon', 'tue', 'wed', 'thu', 'fri']) b.hours[k] = {open: '09:00', close: '17:30'};
  b.hours.sat = {open: '09:00', close: '13:00'};
  b.holidays = [{date: '2026-12-25', name: 'Christmas Day', open: '', close: ''}, {date: '2026-12-24', name: 'Eve', open: '09:00', close: '12:00'}];
  assert.deepEqual(B.hoursLines(b), ['Mon–Fri 9:00–17:30', 'Sat 9:00–13:00'], 'Days with the same hours together, closed days left out');
  assert.equal(B.tel('077 123 4567'), '+94771234567'); assert.equal(B.tel('+44 20 7946 0000'), '+442079460000');
  const g = B.toGoogle(b, 'https://example.lk/');
  assert.equal(g.mask, 'phoneNumbers,regularHours,specialHours,websiteUri');
  assert.equal(g.body.regularHours.periods.length, 6);
  assert.deepEqual(g.body.specialHours.specialHourPeriods[0], {startDate: {year: 2026, month: 12, day: 24}, endDate: {year: 2026, month: 12, day: 24}, openTime: {hours: 9, minutes: 0}, closeTime: {hours: 12, minutes: 0}}, 'Holidays in date order, special hours kept');
  assert.equal(g.body.specialHours.specialHourPeriods[1].closed, true);
  const back = B.fromGoogle(g.body);
  assert.deepEqual([back.hours.sat, back.hours.sun, back.phones[0], back.holidays.length], [{open: '09:00', close: '13:00'}, {open: '', close: ''}, '+94771234567', 2], 'Google’s answer reads back the same');
  const content = require('./tools/build.js').readContent(__dirname);
  const issues = c => R.validate(c, {today: '2026-12-06', fileExists: () => true}).filter(i => i.area === 'Business details').map(i => i.field);
  content.site.business = Object.assign(B.blank(), {phones: ['12', ''], email: 'not-an-email', mapUrl: 'http://maps', hours: Object.assign(B.blank().hours, {mon: {open: '17:00', close: '09:00'}, tue: {open: '09:00', close: ''}}), holidays: [{date: '', name: '', open: '', close: ''}]});
  assert.deepEqual(issues(content).sort(), ['business.email', 'business.holidays.0.date', 'business.hours.mon', 'business.hours.tue', 'business.mapUrl', 'business.phones.0'].sort(), 'Each wrong field is named');
  content.site.business = B.blank();
  assert.deepEqual(issues(content), [], 'Empty details are fine (nothing shows)');
  console.log('PASS Business details: hours, phone numbers, checks, and the Google Business Profile mapping both ways');
}

/* ---------- Google Business Profile, online (decision 51): owner only, a stand-in Google ----------
   Runs once every other test has finished: the others swap the global fetch too. */
process.once('beforeExit', () => (async () => {
  const S = await import('./edge/session.js');
  const google = (await import('./functions/api/google/[[path]].js')).onRequest;
  const kvMap = new Map(), kv = {async get(k) { return kvMap.get(k) ?? null; }, async put(k, v) { kvMap.set(k, String(v)); }, async delete(k) { kvMap.delete(k); }};
  const env = {GITHUB_CLIENT_ID: 'id', GITHUB_CLIENT_SECRET: 'secret', GITHUB_REPO: 'owner/site', SESSION_SECRET: 'g'.repeat(40), ADMIN_GITHUB_LOGIN: 'owner', INQUIRIES: kv,
    GOOGLE_CLIENT_ID: 'gid', GOOGLE_CLIENT_SECRET: 'gsecret', GOOGLE_AUTH: 'https://auth.test/o', GOOGLE_TOKEN: 'https://auth.test/token', GOOGLE_ACCOUNTS: 'https://acc.test/v1', GOOGLE_INFO: 'https://info.test/v1'};
  const site = 'https://site.test', owner = await S.seal({t: 'token', l: 'owner', e: Date.now() + 60000}, env.SESSION_SECRET);
  const calls = [], realFetch = globalThis.fetch;
  // Other tests swap fetch too and run at the same time: arm this stand-in before each call.
  const standIn = async (u, o = {}) => {
    u = String(u); calls.push([o.method || 'GET', u, o.body]);
    const j = (d, s = 200) => new Response(JSON.stringify(d), {status: s, headers: {'Content-Type': 'application/json'}});
    if (u === 'https://auth.test/token') { const f = new URLSearchParams(o.body); return j(f.get('grant_type') === 'authorization_code' ? (f.get('code') === 'good' ? {access_token: 'a1', refresh_token: 'r1'} : {error: 'invalid_grant'}) : {access_token: 'a2'}); }
    if (u === 'https://acc.test/v1/accounts') return j({accounts: [{name: 'accounts/1'}, {name: '../evil'}]});
    if (u.startsWith('https://info.test/v1/accounts/1/locations')) return j({locations: [{name: 'locations/42', title: 'edventure', storefrontAddress: {addressLines: ['12 Galle Road']}}, {name: 'locations/../x', title: 'bad'}]});
    if (u.startsWith('https://info.test/v1/locations/42?updateMask=')) return j({});
    if (u.startsWith('https://info.test/v1/locations/42?readMask=')) return j({phoneNumbers: {primaryPhone: '+94771234567'}, regularHours: {periods: [{openDay: 'MONDAY', openTime: {hours: 9}, closeDay: 'MONDAY', closeTime: {hours: 17}}]}});
    return j({}, 404);
  };
  try {
    const req = (path, init = {}, cookie = owner, more = '') => new Request(site + '/api/google' + path, {...init, headers: {Cookie: `${S.COOKIE}=${cookie}${more}`, ...(init.headers || {})}});
    const run = (path, init, cookie, more) => { globalThis.fetch = standIn; return google({request: req(path, init, cookie, more), env, params: {path: path.split('/').filter(Boolean)}}); };
    const admin = {'X-Edv-Admin': '1', Origin: site, 'Content-Type': 'application/json'};
    assert.equal((await run('', {}, 'nope')).status, 401, 'Signed out');
    assert.deepEqual(await (await google({request: req(''), env: {...env, GOOGLE_CLIENT_ID: ''}, params: {}})).json().then(d => d.ready), false, 'Not set up: says so');
    assert.equal((await (await run('')).json()).connected, false);
    const go = await run('/connect'); assert.equal(go.status, 302);
    const to = new URL(go.headers.get('Location')); assert.equal(to.searchParams.get('scope'), 'https://www.googleapis.com/auth/business.manage', 'Asks only to manage the Business Profile');
    const stateCookie = go.headers.get('Set-Cookie').match(/__Host-edv-gstate=([^;]+)/)[1], state = to.searchParams.get('state');
    const cb = (q, more) => { globalThis.fetch = standIn; return google({request: new Request(`${site}/api/google/callback?${q}`, {headers: {Cookie: more}}), env, params: {path: ['callback']}}); };
    assert.match((await cb(`state=${state}&code=good`, '')).headers.get('Location'), /google=expired/, 'Without the state cookie (another browser), refused');
    assert.match((await cb(`state=other&code=good`, `__Host-edv-gstate=${stateCookie}`)).headers.get('Location'), /google=expired/, 'A different state, refused');
    assert.match((await cb(`state=${state}&code=good`, `__Host-edv-gstate=${stateCookie}`)).headers.get('Location'), /google=connected#business/, 'Connected');
    assert.ok(!/r1/.test(kvMap.get('google')), 'The Google sign-in is stored sealed');
    assert.equal((await run('/locations', {method: 'GET'})).status, 200);
    assert.deepEqual((await (await run('/locations')).json()).locations, [{name: 'locations/42', title: 'edventure', address: '12 Galle Road'}], 'Only well-formed accounts and locations');
    assert.equal((await run('/location', {method: 'PUT', body: JSON.stringify({name: 'locations/42', title: 'edventure'})})).status, 403, 'A change without the admin header');
    assert.equal((await run('/location', {method: 'PUT', headers: admin, body: JSON.stringify({name: '../x'})})).status, 400, 'Only a location name');
    assert.equal((await run('/location', {method: 'PUT', headers: admin, body: JSON.stringify({name: 'locations/42', title: 'edventure'})})).status, 200);
    const R = require('./tools/content-rules.js'), b = R.business.blank(); b.phones = ['077 123 4567', '']; b.hours.mon = {open: '09:00', close: '17:00'}; b.holidays = [{date: '2026-12-25', name: 'Christmas Day', open: '', close: ''}];
    const pushed = await run('/push', {method: 'POST', headers: admin, body: JSON.stringify({business: {...b, evil: 'x'}, website: 'javascript:alert(1)'})});
    assert.equal(pushed.status, 200);
    const patch = calls.find(c => c[0] === 'PATCH');
    assert.equal(new URL(patch[1]).searchParams.get('updateMask'), 'phoneNumbers,regularHours,specialHours', 'A bad web address is left out');
    assert.deepEqual(Object.keys(JSON.parse(patch[2])).sort(), ['phoneNumbers', 'regularHours', 'specialHours'], 'Only the fields Google gets');
    const pulled = (await (await run('/pull')).json()).business;
    assert.deepEqual([pulled.phones[0], pulled.hours.mon], ['+94771234567', {open: '09:00', close: '17:00'}], 'Brought in from Google');
    assert.equal((await (await run('/disconnect', {method: 'POST', headers: admin})).json()).connected, false);
    assert.equal((await (await run('')).json()).connected, false, 'Disconnected');
    console.log('PASS Google Business Profile: owner only, sealed sign-in, state checked, only well-formed locations, only the right fields sent');
  } finally { globalThis.fetch = realFetch; }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); }));
