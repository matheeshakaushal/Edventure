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

  // The owner's rules: Europe's hero is locked, at most seven scenes, brand name, claims, official links.
  const lock = copy(); dest(lock, 'europe').hero.students.file = 'students-other';
  assert.ok(blocking(lock).some(i => /locked/.test(i.message)), 'Europe hero locked');
  const many = copy();
  for (let i = 0; i < 3; i++) many.destinations.push({...JSON.parse(JSON.stringify(dest(many, 'nz'))), key: 'extra' + 'abc'[i], name: 'Extra ' + i, order: 20 + i});
  assert.ok(blocking(many).some(i => /at most 7 scenes/.test(i.message)), 'Eight scenes refused');
  assert.ok(rules.textIssues('Edventure can help').some(([l]) => l === 'error'), 'Capital E refused');
  assert.ok(rules.textIssues('We guarantee a visa').some(([l]) => l === 'error'), 'A promise refused');
  assert.ok(!rules.textIssues('Ask whether places are guaranteed.').some(([l]) => l === 'error'), 'A question about guarantees is advice, not a claim');
  assert.ok(rules.textIssues('These photos are AI-generated').some(([l]) => l === 'error'), 'Never describe images as AI-generated');
  const link = copy(); dest(link, 'uk').official[0].url = 'https://visa-help.example.com/uk';
  assert.ok(blocking(link).some(i => /official government/.test(i.message)), 'Unofficial visa link refused');
  console.log('PASS Owner rules: Europe lock, seven scenes, brand, claims, official links');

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
  u.official.forEach(o => { o.checkedOn = '2026-11-30'; }); u.facts.checkedOn = '2026-11-30';
  assert.ok(!rules.validate(us, {today: '2026-11-30', fileExists: exists}).some(i => i.toCheck && i.item === 'United States'), 'Checked, nothing is left to check');
  const pu = places(base);
  assert.ok(['menu', 'compare', 'tools', 'booking', 'page'].every(v => pu[v].includes('us')) && !pu.hero.includes('us'), 'Live: menu, Compare, tools, booking and page; no hero scene without photos');
  assert.equal(runtime(base).destinations.find(d => d.key === 'us').landscape, null, 'Its page draws route lines instead of a photo');
  const draft = copy(); dest(draft, 'jp').status = 'draft'; dest(draft, 'jp').visa = 'Edventure guarantees a visa.';
  assert.ok(!blocking(draft).some(i => i.item === 'Japan') && rules.validate(draft, {today: '2026-11-30'}).some(i => i.item === 'Japan' && i.beforeLive), 'A draft’s problems wait until it goes live');
  assert.match(require('./tools/site-build.js').metaDescription(base), /and \d+ more destinations/, 'A long list of destinations is shortened in the description');
  console.log('PASS Researched destinations: live, to check before the site goes public, pages without photos');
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
  assert.equal(await status(req(sealed, undefined, {method: 'POST', body: '{}'}), 'repos/owner/site/git/refs'), 403, 'A change without the admin header');
  assert.equal(await status(req(sealed, undefined, {method: 'POST', body: '{}', headers: {'X-Edv-Admin': '1', Origin: 'https://evil.test'}}), 'repos/owner/site/git/refs'), 403, 'A change from another site');
  console.log('PASS Repository guard: owner only, this repository only, changes only from the admin');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
