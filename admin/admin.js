/* edventure admin (v1.20)
   Everything the owner changes here is saved as a draft in content/ (through tools/admin-server.js, which also
   rebuilds the site), checked with tools/content-rules.js (the same checks the build runs), previewed, then
   published. Plain words throughout: no "slug", "deploy" or "commit". Built for a beginner: every screen has
   step-by-step help, every destination has a checklist of what it needs before visitors can see it, and line
   icons in the site's style mark the screens, switches and tabs. */
(() => {
'use strict';
const R = window.EdvRules;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clone = x => JSON.parse(JSON.stringify(x));
const MONTHS = R.MONTHS, MON = MONTHS.map(m => m.slice(0, 3));
// Kinds of official link, and where each shows on the destination's page.
const OFFICIAL_KINDS = [['visa', 'Visa or study permit'], ['checklist', 'Document checklist'], ['other', 'Other official page'],
  ['work', 'Work rules (student guide)'], ['after', 'After graduation (student guide)'], ['rules', 'Work and after-study rules (student guide)'],
  ['health', 'Health cover (student guide)'], ['register', 'Recognised providers (for parents)']];
const TOOLS = [['path', 'Find my study path'], ['budget', 'Fund estimator'], ['compare', 'Compare destinations'], ['timeline', 'Intake planner'], ['checklist', 'Document checklist'], ['readiness', 'Readiness check'], ['consult', 'Prepare a consultation']];
const PLACE_HELP = {
  hero: 'Its own scene in the scroll-driven hero at the top of the home page.',
  menu: 'A card in the Destinations menu and the phone menu, and a link in the footer.',
  compare: 'A stop on the Compare destinations route, with its typical course lengths and intakes.',
  tools: 'A choice in the study path finder, fund estimator, intake planner and the cost estimate.',
  booking: 'A choice in the consultation form.',
  page: 'Its own page, with the hero landscape, At a glance, the route, campus life and official sources.'
};

/* ---------- Icons: line icons in the site's style (24 px grid, 1.7 px stroke, round ends) ---------- */
const ICON = {
  overview: '<path d="M4 14a8 8 0 1 1 16 0"/><path d="m12 14 4.2-4.2"/><circle cx="12" cy="14" r="1.3"/><path d="M4 19h16"/>',
  destinations: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z"/>',
  home: '<path d="m4 11 8-6.5 8 6.5"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  stories: '<path d="M4.5 5.5h15v10h-9l-6 4.5z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/>',
  faq: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.4"/><path d="M12 16.6h.01"/>',
  tools: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h2m4 0h2m-8 4h2m4 0h2"/>',
  contact: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 6 7.5-6"/>',
  photos: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
  marketing: '<path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H8l6 4V4.5l-6 4H5.5A1.5 1.5 0 0 0 4 10z"/><path d="M17.5 9a4 4 0 0 1 0 6M8 15.5l1.2 4"/>',
  business: '<path d="M4.5 9.5 6 4.5h12l1.5 5"/><path d="M4 9.5h16v.5a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0A2.7 2.7 0 0 1 4 10z"/><path d="M5.5 12.5V20h13v-7.5M10 20v-4.5h4V20"/>',
  'site-settings': '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
  preview: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  publish: '<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/>',
  hero: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="m3.5 16 5-5 4 4 2.5-2.5 5.5 5"/><circle cx="16" cy="8.5" r="1.5"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h10"/>',
  compare: '<path d="M4 8h15m-4-4 4 4-4 4m5 4H5m4-4-4 4 4 4"/>',
  booking: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4m8-4v4m-7 8 2 2 4-4"/>',
  page: '<path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4M9 12h6m-6 3.5h6"/>',
  tip: '<path d="M9 18h6m-5 3h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.9v.2h5v-.2c0-.8.4-1.5 1-1.9A6 6 0 0 0 12 3z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  dot: '<circle cx="12" cy="12" r="3.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  checklist: '<path d="M10 6h10m-10 6h10m-10 6h10M3 5l1.5 1.5L7 4M3 11l1.5 1.5L7 10M3 17l1.5 1.5L7 16"/>',
  basics: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 7.9h.01"/>',
  where: '<rect x="2.5" y="6.5" width="19" height="11" rx="5.5"/><circle cx="16" cy="12" r="3"/>',
  text: '<path d="M5 6h14M5 10h14M5 14h9M5 18h6"/>',
  facts: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  guide: '<path d="M4 5.5c2.7-1.3 5.3-1.3 8 0v13c-2.7-1.3-5.3-1.3-8 0z"/><path d="M12 5.5c2.7-1.3 5.3-1.3 8 0v13c-2.7-1.3-5.3-1.3-8 0"/>',
  sources: '<path d="M12 3.5 5 6v5.5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  seo: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  live: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/>',
  draft: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  paused: '<circle cx="12" cy="12" r="8.5"/><path d="M10 9v6m4-6v6"/>',
  notes: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6m-6 4h6m-6 4h3"/>',
  world: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5S9.4 5.9 12 3.5z"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  inquiries: '<path d="M4 13.5 6.5 5h11l2.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M4 13.5h4.5l1.5 2.5h4l1.5-2.5H20"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
  chat: '<path d="M4 19.5 5.3 16A7.5 7.5 0 1 1 8 18.7z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="m4.5 7.5 7.5 6 7.5-6"/>',
  download: '<path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
  plug: '<path d="M9 7V3.5M15 7V3.5M7 7h10v4a5 5 0 0 1-10 0z"/><path d="M12 16v4.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  trash: '<path d="M4.5 7h15M10 4h4M6.5 7l1 12.5h9l1-12.5"/>'
};
ICON.places = {hero: ICON.hero, menu: ICON.menu, compare: ICON.compare, tools: ICON.tools, booking: ICON.booking, page: ICON.page};
const icon = (name, size = 20) => `<svg class="adm-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[name] || ''}</svg>`;
const store = {
  get(k) { try { return sessionStorage.getItem(k) ?? localStorage.getItem(k); } catch { return null; } },
  set(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch {} }
};

/* ---------- Help: step by step, on every screen ----------
   Open the first time a screen is visited; closing it is remembered in this browser. */
const HELP = {
  overview: ['Start here: how the admin works', [
    '<strong>Change something.</strong> Pick a screen on the left, for example Destinations or Home page. Every field says what it is for.',
    '<strong>Save a draft.</strong> Press <em>Save draft</em> at the bottom of the screen. Drafts are safe: visitors don’t see them yet.',
    '<strong>Check it.</strong> Open <em>Preview</em> to see the website with your drafts, at laptop, tablet or phone size.',
    '<strong>Publish.</strong> On <em>Publish and history</em>, press <em>Publish</em>. Every version is kept, so you can always put an earlier one back.'],
    'A red dot means something must be fixed before you can publish. A grey dot is only worth a look. Press <em>/</em> to find anything, and <em>Ctrl+S</em> (<em>⌘S</em> on a Mac) to save.'],
  destinations: ['How to switch a destination on or off', [
    '<strong>Find it.</strong> Use the filters or the search box. <em>Drafts</em> have never been shown to visitors.',
    '<strong>Check it is ready.</strong> Under each name you see <em>Ready to go live</em>, or what is left to do. Open the destination for its checklist.',
    '<strong>Switch it live.</strong> Turn on its <em>Live</em> switch. The other switches choose where it appears (see below).',
    '<strong>Publish.</strong> Switches save as drafts straight away. Visitors see the change after you publish.'],
    'To stop advising on a destination for a while, switch <em>Live</em> off. It is paused: hidden everywhere, with everything kept. Each switch can be undone from the message at the bottom. Europe’s countries fold under Europe: press <em>Show its countries</em> to see them.'],
  'dest-checklist': ['What this checklist is for', [
    'It lists what this destination needs before visitors can see it. A lime tick means done.',
    '<em>Needed</em> items must be done before it can go live. <em>To check</em> items are facts and links found by research: confirm them before the site goes public. <em>Optional</em> items make its pages look better, and can come later.',
    'When everything needed is done, press <em>Switch live</em>. Then publish.'],
    'Keep reminders in <em>Your notes</em>. Only you see them; they never appear on the website.'],
  'dest-basics': ['Naming the destination', [
    'The <strong>name</strong> appears in menus, Compare and on its page. The <strong>short name</strong> is used where space is tight.',
    'The <strong>menu question</strong> sits under the name in the menu, and heads the At a glance section of its page.',
    'Press <em>Save draft</em> when you’re done.']],
  'dest-where': ['Choosing where it appears', [
    'Each switch adds the destination to one part of the website. The icons match the ones on the Destinations list.',
    'A switch that can’t be turned on yet says why underneath, and what to add first.',
    'Nothing shows until the destination is live and you publish.']],
  'dest-hero': ['Adding a home hero scene', [
    'Upload a <strong>landscape</strong> (16:9, at least 2,048 px wide, no people) and a <strong>student cut-out</strong> (two students, transparent background, 3:2).',
    'When you add the cut-out, a window opens. Drag its two lines to the top of the hair and the chin of the largest head. This keeps people the same size as in the other scenes.',
    'Write the title, city line and summary, press <em>Save draft</em>, then switch <em>Home hero</em> on under <em>Where it shows</em>.'],
    'The prompts that make matching photos are in docs/image-prompts.md §6c. Without photos the page still works, with route-line artwork in its header.'],
  'dest-page': ['Writing the page', [
    'These words appear on the destination’s page and in Compare.',
    'Keep the visa text factual and point to the official sources. Never promise an outcome.',
    'The <strong>currency code</strong> (three capital letters, for example EUR) lets the planning tools work in that currency.']],
  'dest-guide': ['The student guide on its page', [
    'The guide answers what students and parents ask before they apply: eight short topics, a part for parents and guardians, and questions. Leave a box empty to leave that part out.',
    'Keep to typical patterns and point to the official pages. <strong>Work while you study</strong> and <strong>After you graduate</strong> need an official page of their kind under <em>Official sources</em>, because those rules change often.',
    'Read the guide against the official pages it links to, then press <em>Checked today</em>. Research filled it in on 1 December 2026, so it starts as <em>To check</em>.'],
    'Never promise an admission, a visa, a scholarship or a job. The time difference for parents is worked out on the page from the time zone, so it stays right all year.'],
  'dest-facts': ['Course lengths and intakes', [
    'Enter the usual course lengths, and the months when courses start, from a source you have checked.',
    'Click a month to choose it, and again to remove it. <em>Main intakes</em> are when most courses start.',
    'After checking them, press <em>Checked today</em>.'],
    'They are shown as typical patterns, never as promises.'],
  'dest-photos': ['Photos for its page', [
    'Every photo here is optional. Without them the page uses its landscape or route-line artwork.',
    '<strong>At a glance</strong> needs a daytime photo and its evening twin together. <strong>Campus life</strong> looks best with three photos.',
    'A window opens to measure the people in each photo, so no one looks larger than in the home hero.']],
  'dest-sources': ['Official sources', [
    'Add the official government pages for visas or study permits. The first one is used in Compare and in the last step on its page.',
    'The <strong>kind</strong> says where a link shows: visa, study guides, checklist and other pages under <em>Check the official requirements</em>; work, after-graduation, health and recognised-provider pages beside those topics in the student guide.',
    'Open each link, check it is still current, then press <em>Checked today</em>.',
    'Only official government or EU websites are allowed. <a href="#site-settings">Settings</a> lists them.']],
  'dest-search': ['Search engines and sharing', [
    'The <strong>page title</strong> shows in the browser tab and as the link in search results. Keep it under 60 characters and end it with “| edventure”.',
    'The <strong>description</strong> is the text under it, and the text when someone shares the page. Leave it empty for the usual one.',
    'The <strong>page address</strong> is set once. Change it only before the site is public.']],
  new: ['Adding a destination, step by step', [
    'Give it a name and a web address name (lowercase letters, for example <em>ie</em>). Say whether it is part of Europe.',
    'Fill in what you know. Anything missing is listed at the end, and you can add it later.',
    'It is created as a <strong>draft</strong>: visitors see nothing until you switch it live and publish.']],
  home: ['Changing the home page', [
    'Choose a part of the home page with the tabs.',
    'Change the words, then press <em>Save draft</em>. <em>Preview</em> shows how they look.',
    'Switching a section off hides it, and its link in the menu.']],
  stories: ['Student stories', [
    'Add a story only with the student’s permission, in their own words, with the date they agreed.',
    'Sample stories preview the section while there are no real ones. Switch them off before the site goes public.']],
  faq: ['Questions and answers', [
    'Write each question the way a parent or student would ask it.',
    'Leave an empty line between paragraphs. Write a link as [link text](https://address).',
    'Use <em>Move up</em> and <em>Move down</em> to change the order.']],
  tools: ['Planning tools', ['Change the names and descriptions of the planning tools. How they calculate stays the same.']],
  contact: ['The booking form', [
    'Switch on <strong>Collect inquiries here</strong> so each request reaches your Inquiries inbox. Then publish: this changes the website.',
    'Optionally add a WhatsApp number or email address. They are used only if a request can’t reach the inbox.',
    'With nothing switched on, the form tells visitors plainly that nothing was sent.']],
  inquiries: ['Your inquiries', [
    'Each request from the booking form arrives here, newest first, marked <em>New</em>.',
    'Open one to call, WhatsApp or email the person, and to note what you discussed.',
    'Move it along as you go: <em>Contacted</em>, <em>Consultation booked</em>, <em>Applying</em>, <em>Closed</em>. The filters show each group.',
    '<em>Download as a spreadsheet</em> gives you every inquiry as a CSV file for Excel or Google Sheets.'],
    'Set up <em>Where they go</em> to have each new request emailed to you, or added to your CRM as a lead.'],
  'inq-forwarding': ['Sending inquiries on', [
    'Pick a place below and open <em>How to set it up</em>: it lists the few steps in that service, usually copying one key or address.',
    'Paste it here, switch the place on, and press <em>Save connections</em>.',
    'Press <em>Send a test lead</em>. A test person called “Test Lead edventure” should appear there. Delete it afterwards.',
    'From then on, every new request is sent there as it arrives. Each inquiry shows where it was sent, and can be sent again.'],
    'Your CRM isn’t listed? Use <em>Any other tool</em> with Zapier, Make or n8n: they connect to thousands of CRMs. Keys and tokens you paste are kept encrypted on the host and are never shown again.'],
  photos: ['Adding photos', [
    '<strong>Many at once:</strong> name each file after its slot (for example <em>lf-us-1.png</em>; the name is under each slot), then drop them all on <em>Drop photos here</em>. Photos with other names wait for you to choose their slot.',
    '<strong>One at a time:</strong> drop a photo on its slot, or press <em>Add</em> under it.',
    'A window opens for each photo with people: drag the two lines to the top of the hair and the chin of the largest head, then press <em>Use this measurement</em>.',
    'Each destination is saved as a draft as soon as its photos are in. Check the photos’ descriptions on its Photos tab, then publish.'],
    'Use <em>Missing photos</em> to see only the destinations still waiting for photos.'],
  marketing: ['Marketing and SEO, step by step', [
    '<strong>Set your web address first</strong> (Settings › Search engines). Tracking runs only there, never in previews or on your computer, so test visits never count.',
    '<strong>Paste each ID</strong> from its own account: Google Tag Manager (GTM-…), Google Analytics 4 (G-…), Google Ads (AW-… and the lead conversion label), Meta Pixel, TikTok Pixel, LinkedIn Insight Tag and Microsoft Clarity. Leave the ones you don’t use empty.',
    '<strong>Verify your site</strong> with Google Search Console, Bing, Meta and Pinterest: paste only the code inside content="…".',
    '<strong>Save, then Publish.</strong> After publishing, open your site and use each tool’s own test (Tag Assistant, Meta Pixel Helper) to see the tags arrive.'],
    'Visitors are asked first (a small banner, Allow or No, thanks), and the tools never receive names, phone numbers or emails. Leads count only when a booking request is actually sent. Using Tag Manager? Then you don’t need the Analytics and Ads IDs here as well: set those up in Tag Manager instead, with its edv_ events.'],
  business: ['Business details', [
    '<strong>Contact:</strong> up to two phone numbers, an email and an address. Each shows on the website (Book a consultation and the footer) only once you fill it in.',
    '<strong>Opening hours:</strong> the time you open and close each day. Leave both empty on a day you are closed.',
    '<strong>Holidays and special days:</strong> add a date, its name, and the hours if you open for part of the day. The footer shows the next ones three weeks ahead.',
    '<strong>Save, then Publish.</strong> On the live admin, <em>Send to Google</em> puts the phones, hours and holidays on your Google Business Profile too.'],
    'Social pages are set under Marketing and SEO, where search engines read them; the footer shows them as small icons.'],
  'site-settings': ['Settings', [
    '<strong>Search engines:</strong> the site’s title and description.',
    '<strong>Privacy notice:</strong> who people write to about their details, and how long you keep requests. The rest of the page follows your settings by itself.',
    '<strong>Official domains:</strong> visa links must go to one of these. Add a domain only after checking that it belongs to a government or the EU.']],
  preview: ['Previewing your drafts', [
    'This is the website with your drafts. Choose laptop, tablet or phone size.',
    'Click around as a visitor would. Nothing here changes the live website.']],
  publish: ['Publishing', [
    'Read the list of changes.',
    'Fix anything marked <em>blocks publishing</em>. Each problem links to its field.',
    'Press <em>Publish</em>. Every version is kept below, and <em>Put this version back</em> undoes a publish.']]
};
function help(id, extra = '') {
  const h = HELP[id]; if (!h) return '';
  const [title, steps, tip] = h;
  const open = store.get('edv-admin-help-' + id) !== 'closed';
  return `<details class="adm-help" data-help="${id}"${open ? ' open' : ''}><summary><span class="adm-help-ico">${icon('tip', 18)}</span><span class="adm-help-title">${esc(title)}</span><span class="adm-help-toggle" aria-hidden="true"></span></summary><div class="adm-help-body"><ol>${steps.map(x => `<li>${x}</li>`).join('')}</ol>${tip ? `<p class="adm-help-tip"><strong>Tip:</strong> ${tip}</p>` : ''}${extra}</div></details>`;
}

let S = null;          // what the server last told us: content, checks, photo files, unpublished changes
let ed = null;         // the page being edited: {file, draft, base, dirty}
let view = '';         // current route
let wiz = null;        // add-a-destination wizard
let MODE = {mode: 'local'};   // 'local' (tools/admin-server.js), 'github' (online, admin/hosted.js) or 'demo' (tools/demo.js)
const online = () => MODE.mode === 'github';
const demo = () => MODE.mode === 'demo';

/* ---------- Talking to the server ---------- */
async function call(method, url, body, raw) {
  if (demo()) return window.EdvDemo.request(method, url, body, raw);
  if (online()) {
    try { return await window.EdvHosted.request(method, url, body, raw); }
    catch (e) { if (e.status === 401) signedOut(); throw e; }
  }
  const opts = {method, headers: {'X-Edv-Admin': '1'}};
  if (raw) opts.body = raw;
  else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  let res;
  try { res = await fetch(url, opts); } catch { throw new Error('The admin cannot reach its server. Is “node tools/admin-server.js” still running?'); }
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) throw Object.assign(new Error(data.error || 'Something went wrong.'), {status: res.status, data});
  return data;
}
const take = d => { if (d && d.content) S = Object.assign(S || {}, d); };

/* ---------- Small helpers ---------- */
const getAt = (o, p) => p.split('.').reduce((x, k) => x == null ? undefined : x[k], o);
function setAt(o, p, v) {
  const ks = p.split('.'); let x = o;
  ks.slice(0, -1).forEach((k, i) => { if (x[k] == null) x[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; x = x[k]; });
  x[ks[ks.length - 1]] = v;
}
const byOrder = (a, b) => (a.order - b.order) || a.key.localeCompare(b.key);
const dests = () => S.content.destinations.slice().sort(byOrder);
const destBy = k => S.content.destinations.find(d => d.key === k);
const theName = d => `${d.article ? d.article + ' ' : ''}${d.name}`;
const fileOf = d => 'destinations/' + d.key;
const plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;
const fmtDate = iso => { try { return new Date(iso).toLocaleString('en-GB', {day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'}); } catch { return iso; } };
let toastTimer;
// A short message at the bottom. With an action (for example Undo), it stays longer and offers a button.
function toast(msg, action) {
  const t = $('#toast');
  t.textContent = msg;
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'adm-toast-act'; b.textContent = action.label; b.addEventListener('click', () => { t.classList.remove('is-on'); action.run(); }, {once: true}); t.append(' ', b); }
  t.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('is-on'), action ? 9000 : 4200);
}
// The destination list in the order visitors see it: European countries follow Europe.
function ordered() {
  const all = dests(), eu = all.filter(d => d.group === 'europe');
  const out = all.filter(d => d.group !== 'europe').flatMap(d => d.key === 'europe' ? [d, ...eu] : [d]);
  return destBy('europe') ? out : [...out, ...eu];
}
// The content with the page being edited put in place, for live checks.
function contentNow() {
  const c = clone(S.content);
  if (ed && ed.draft) {
    if (ed.file.startsWith('destinations/') || ed.file === 'wizard') {
      const i = c.destinations.findIndex(d => d.key === ed.draft.key);
      if (i >= 0) c.destinations[i] = clone(ed.draft); else c.destinations.push(clone(ed.draft));
    } else c[ed.file] = clone(ed.draft);
  }
  return c;
}
function check(c = contentNow()) {
  const set = new Set(S.assets);
  try { return R.validate(c, {today: S.today, fileExists: f => set.has(f)}); } catch (e) { return [{level: 'fatal', area: '', item: '', field: '', message: e.message}]; }
}
const AREA_OF_FILE = {site: ['Home page', 'Site settings', 'Booking and contact', 'Marketing and SEO', 'Business details'], faq: ['FAQ'], tools: ['Planning tools'], stories: ['Student stories']};
// Four screens edit site.json: each shows its own notes, and errors from any of them (they block publishing).
const AREA_OF_VIEW = {home: 'Home page', 'site-settings': 'Site settings', contact: 'Booking and contact', marketing: 'Marketing and SEO', business: 'Business details'};
function issuesForEditor(all) {
  if (!ed) return [];
  if (ed.file.startsWith('destinations/')) return all.filter(i => i.area === 'Destinations' && i.item === ed.draft.name);
  const area = AREA_OF_VIEW[view.split('/')[0]];
  return all.filter(i => (AREA_OF_FILE[ed.file] || []).includes(i.area) && (!area || i.area === area || i.level !== 'warning'));
}
// Where to fix a problem.
function linkFor(i) {
  if (i.area === 'Destinations') {
    const d = S.content.destinations.find(x => x.name === i.item);
    if (!d) return '#destinations';
    const f = i.field || '';
    const tab = f === 'notes' ? 'checklist' : /^show\./.test(f) ? 'where' : /^hero/.test(f) ? 'hero' : /^facts/.test(f) ? 'facts' : /^official/.test(f) ? 'sources'
      : /^(gallery|glance|life|family|pageHeader|menu(\.|$))/.test(f) ? 'photos' : /^seo/.test(f) ? 'search' : /^guide/.test(f) ? 'guide' : /^(page|visa|cities|currency|askBeforeApply)/.test(f) ? 'page' : 'basics';
    return `#dest/${d.key}/${tab}`;
  }
  return {'Home page': '#home', FAQ: '#faq', 'Planning tools': '#tools', 'Student stories': '#stories', 'Booking and contact': '#contact', 'Site settings': '#site-settings', 'Marketing and SEO': '#marketing', 'Business details': '#business'}[i.area] || '#publish';
}
function problemList(list, {links = true, limit = 50} = {}) {
  if (!list.length) return '';
  const sorted = list.slice().sort((a, b) => (a.level === 'warning') - (b.level === 'warning'));
  return `<ul class="adm-problems">${sorted.slice(0, limit).map(i => `<li class="${i.level === 'warning' ? 'is-warning' : ''}"><span><span class="where">${esc([i.area, i.item].filter(Boolean).join(' › '))}${i.beforeLive ? ' · before it goes live' : i.toCheck ? ' · to check before the site goes public' : i.level === 'warning' ? ' · worth a look' : ' · blocks publishing'}</span>${esc(i.message)}${links ? ` <a href="${linkFor(i)}">Fix this</a>` : ''}</span></li>`).join('')}</ul>${sorted.length > limit ? `<p class="note">And ${sorted.length - limit} more.</p>` : ''}`;
}

/* ---------- Form pieces (rendered as HTML, bound by data-bind paths) ---------- */
let uid = 0;
const fmt = (v, kind) => kind === 'csv' ? (v || []).join(', ') : kind === 'paras' ? (v || []).join('\n\n') : kind === 'lines' ? (v || []).join('\n') : v ?? '';
function field(path, label, o = {}) {
  const id = 'f' + (++uid), v = fmt(getAt(ed.draft, path), o.kind);
  const max = o.max ? ` data-max="${o.max}"` : '';
  const desc = [o.hint ? `${id}-h` : '', `${id}-e`].filter(Boolean).join(' ');
  const attrs = `id="${id}" data-bind="${path}" data-kind="${o.kind || 'text'}"${max} aria-describedby="${desc}"${o.placeholder ? ` placeholder="${esc(o.placeholder)}"` : ''}${o.readonly ? ' readonly' : ''}${o.required ? ' aria-required="true"' : ''}`;
  const control = o.area ? `<textarea ${attrs} rows="${o.rows || 4}">${esc(v)}</textarea>`
    : o.options ? `<select ${attrs}>${o.options.map(([val, lab]) => `<option value="${esc(val)}"${String(val) === String(v) ? ' selected' : ''}>${esc(lab)}</option>`).join('')}</select>`
    : `<input ${attrs} type="${o.type || 'text'}" value="${esc(v)}"${o.step ? ` step="${o.step}"` : ''}${o.min != null ? ` min="${o.min}"` : ''}${o.maxv != null ? ` max="${o.maxv}"` : ''}${o.type === 'url' ? ' inputmode="url"' : ''}>`;
  return `<div class="field${o.wide ? ' wide' : ''}"><span class="adm-label-row"><label for="${id}">${esc(label)}</label>${o.max ? `<span class="adm-count" data-count-for="${id}" aria-hidden="true">${String(v).length}/${o.max}</span>` : ''}</span>${control}${o.hint ? `<p class="adm-hint" id="${id}-h">${o.hint}</p>` : ''}<p class="adm-err" id="${id}-e" data-err-for="${path}"></p></div>`;
}
function swBtn(attrs, on, label, reason, showText = true) {
  const id = 'r' + (++uid);
  return `<button type="button" class="adm-switch" role="switch" aria-checked="${on}" ${attrs}${reason ? ` aria-disabled="true" aria-describedby="${id}"` : ''}><span class="sw" aria-hidden="true"></span><span class="sw-text">${esc(label)}${showText ? `: ${on ? 'On' : 'Off'}` : ''}</span><span class="sw-state" aria-hidden="true">${on ? 'On' : 'Off'}</span></button>${reason ? `<span class="adm-reason" id="${id}">${esc(reason)}</span>` : ''}`;
}
const toggle = (path, label, reason) => swBtn(`data-switch="${path}"`, !!getAt(ed.draft, path), label, reason);
function months(path, label) {
  const sel = getAt(ed.draft, path) || [];
  return `<fieldset class="adm-fieldset"><legend>${esc(label)}</legend><div class="adm-months">${MON.map((m, i) => `<button type="button" class="pill" aria-pressed="${sel.includes(i + 1)}" data-month-path="${path}" data-month="${i + 1}" >${m}<span class="sr-only">${MONTHS[i].slice(m.length)}</span></button>`).join('')}</div><p class="adm-err" data-err-for="${path}"></p></fieldset>`;
}
const listTools = (path, i, n, min = 0) => `<div class="adm-item-tools"><button type="button" class="button button-quiet adm-small" data-act="up" data-path="${path}" data-i="${i}"${i === 0 ? ' disabled' : ''}>Move up</button><button type="button" class="button button-quiet adm-small" data-act="down" data-path="${path}" data-i="${i}"${i === n - 1 ? ' disabled' : ''}>Move down</button>${n > min ? `<button type="button" class="button button-quiet adm-small" data-act="remove" data-path="${path}" data-i="${i}">Remove</button>` : ''}</div>`;
function actionBar(extra = '') {
  return `<div class="adm-actionbar"><p class="adm-dirty${ed.dirty ? ' is-dirty' : ''}" id="dirty" role="status">${ed.dirty ? 'Unsaved changes' : 'All changes saved as a draft'}</p>${extra}<button type="button" class="button button-quiet" data-revert${ed.dirty ? '' : ' disabled'}>Undo unsaved changes</button><button type="button" class="button" data-save>Save draft</button></div>`;
}
// Where this screen sits: Destinations › Japan › Photos. Screens at the top level show their name instead.
function crumbs() {
  const [top, a, b] = view.split('/');
  if (top === 'dest' && destBy(a)) return [['#destinations', 'Destinations'], [`#dest/${a}/checklist`, destBy(a).name], [null, (DEST_TABS.find(t => t[0] === (b || 'checklist')) || DEST_TABS[0])[1]]];
  if (top === 'new') return [['#destinations', 'Destinations'], [null, 'Add a destination']];
  if (top === 'home') return [['#home', 'Home page'], [null, (HOME_TABS.find(t => t[0] === (a || 'sections')) || HOME_TABS[0])[1]]];
  if (top === 'inquiries' && a && a !== 'inbox') return [['#inquiries', 'Inquiries'], [null, (INQ_TABS.find(t => t[0] === a) || INQ_TABS[0])[1]]];
  if (top === 'inquiry') return [['#inquiries', 'Inquiries'], [null, INQ.detail[a]?.name || 'Inquiry']];
  return null;
}
function head(eyebrow, title, lede = '', actions = '') {
  const c = crumbs();
  const where = c ? `<nav class="adm-crumbs" aria-label="You are here"><ol>${c.map(([href, label]) => `<li>${href ? `<a href="${href}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}</li>`).join('')}</ol></nav>` : `<p class="eyebrow">${esc(eyebrow)}</p>`;
  return `<div class="adm-head"><div>${where}<h1 tabindex="-1" id="page-title">${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;
}

/* ---------- Editing a file ---------- */
function edit(file, data) {
  if (ed && ed.file === file && (ed.dirty || ed.keep)) return;
  ed = {file, draft: clone(data), base: S.hashes[file] || null, dirty: false};
}
function markDirty() {
  if (!ed) return;
  ed.dirty = true;
  const d = $('#dirty'); if (d) { d.textContent = 'Unsaved changes'; d.classList.add('is-dirty'); }
  const r = $('[data-revert]'); if (r) r.disabled = false;
}
async function save(force) {
  if (!ed) return;
  const btn = $('[data-save]'); if (btn) btn.setAttribute('aria-disabled', 'true');
  try {
    const r = await call('PUT', `/api/file?name=${encodeURIComponent(ed.file)}`, {data: ed.draft, base: ed.base, force: !!force});
    take(r); ed.base = r.hash; ed.dirty = false;
    toast('Saved as a draft. Visitors see it after you publish.');
    render(true);
  } catch (e) {
    if (e.status === 409 && e.data.current) {
      openDialog('Changed somewhere else', `<p>${esc(e.message)} Load the newer version (your unsaved changes here are lost), or keep your version and replace it.</p><div class="actions"><button type="button" class="button" data-c="load">Load the newer version</button><button type="button" class="button button-quiet" data-c="mine">Keep my version</button></div>`, box => {
        box.addEventListener('click', ev => {
          const c = ev.target.closest('[data-c]')?.dataset.c;
          if (c === 'load') { closeDialog(); call('GET', '/api/state').then(st => { take(st); ed = null; render(); toast('The newer version is loaded.'); }).catch(err => toast(err.message)); }
          if (c === 'mine') { closeDialog(); save(true); }
        });
      });
    } else if (e.data && e.data.problems) {
      const box = $('#ed-problems');
      if (box) box.innerHTML = problemList(e.data.problems.map(p => ({level: 'error', area: 'This page', item: '', field: p.field, message: p.message})), {links: false});
      toast(e.message);
    } else toast(e.message);
  } finally { if (btn) btn.removeAttribute('aria-disabled'); }
}
function showIssues() {
  if (!ed) return;
  const mine = issuesForEditor(check());
  for (const p of $$('[data-err-for]')) {
    const path = p.dataset.errFor;
    const hits = mine.filter(i => i.field === path || (i.field && i.field.startsWith(path + '.')));
    const hit = hits.find(i => i.level !== 'warning') || hits[0];
    p.textContent = hits.map(i => i.message).join(' ');
    p.classList.toggle('is-warning', !!hit && hit.level === 'warning');
    const input = p.id ? $(`[aria-describedby~="${p.id}"]`) : null;
    if (input) input.setAttribute('aria-invalid', String(!!hit && hit.level !== 'warning'));
  }
  // What a hidden destination needs before going live, and what is still to check before the site goes public,
  // are on its Checklist tab and beside each field, so the box at the top lists only the rest.
  const top = mine.filter(i => !i.beforeLive && !i.toCheck), box = $('#ed-problems');
  if (box) box.innerHTML = top.length ? `<h2 class="sr-only">Problems on this page</h2>${problemList(top)}` : '';
}
let checkTimer;
const scheduleCheck = () => { clearTimeout(checkTimer); checkTimer = setTimeout(showIssues, 250); };

/* ---------- Navigation ---------- */
const NAV = [['overview', 'Overview'], ['inquiries', 'Inquiries'], ['destinations', 'Destinations'], ['home', 'Home page'], ['stories', 'Student stories'], ['faq', 'FAQ'], ['tools', 'Planning tools'], ['contact', 'Booking form'], ['photos', 'Photos'], ['site-settings', 'Settings'], ['business', 'Business details'], ['marketing', 'Marketing and SEO'], ['preview', 'Preview'], ['publish', 'Publish and history']];
// The menu in four groups, in the order the work usually goes.
const NAV_GROUPS = [['', ['overview', 'inquiries']], ['Website content', ['destinations', 'photos', 'home', 'stories', 'faq', 'tools']], ['Setup', ['site-settings', 'business', 'marketing']], ['Go live', ['preview', 'publish']]];
const HOME_TABS = [['sections', 'Section text'], ['paths', 'Your starting point'], ['how', 'How it works'], ['parents', 'For parents'], ['hero', 'Hero order']];
// Find: destinations (by name, short name, key or city), screens, home page parts and FAQ questions.
function findResults(q) {
  q = q.trim().toLowerCase();
  if (!q) return [];
  const has = x => String(x || '').toLowerCase().includes(q), out = [];
  for (const d of ordered()) if ([d.name, d.short, d.key, ...d.cities].some(has)) out.push([`#dest/${d.key}/checklist`, d.name, d.group === 'europe' ? 'European country' : d.kind === 'region' ? 'Region' : 'Destination']);
  for (const [id, label] of NAV) if (has(label)) out.push([`#${id}`, label, 'Screen']);
  for (const [t, l] of HOME_TABS) if (has(l)) out.push([`#home/${t}`, l, 'Home page']);
  for (const [id, name] of Object.entries(R.SECTION_NAMES)) if (has(name)) out.push(['#home/sections', name, 'Home page section']);
  for (const f of S.content.faq) if (has(f.q)) out.push(['#faq', f.q, 'FAQ']);
  for (const q of INQ.items || []) if ([q.name, q.phone, q.email].some(has)) out.push([`#inquiry/${q.id}`, q.name, 'Inquiry']);
  return out.slice(0, 8);
}
function showFind() {
  const q = $('#adm-find')?.value || '', list = $('#adm-find-list'), res = findResults(q);
  list.hidden = !q.trim();
  list.innerHTML = res.length ? res.map(([href, label, kind]) => `<li><a href="${href}" data-find-go>${esc(label)}<small>${esc(kind)}</small></a></li>`).join('') : `<li class="adm-find-none">Nothing found for “${esc(q.trim())}”.</li>`;
}
function renderNav() {
  const top = view.split('/')[0], sect = top === 'dest' || top === 'new' ? 'destinations' : ['inquiry', 'contact'].includes(top) ? 'inquiries' : top;
  const errors = S.issues.filter(i => i.level !== 'warning').length, missing = photoStats().missing, fresh = newCount();
  const nav = $('#adm-nav');
  if (!$('#adm-find')) nav.innerHTML = `<div class="adm-find" role="search">${icon('search', 18)}<label class="sr-only" for="adm-find">Find a destination, screen or question</label><input id="adm-find" type="search" placeholder="Find anything  ( / )" autocomplete="off"><ul class="adm-find-list" id="adm-find-list" hidden></ul></div><div id="adm-nav-list"></div>`;
  const badge = id => id === 'publish' && S.changes.length ? `<small>${S.changes.length}<span class="sr-only"> unpublished</span></small>`
    : id === 'overview' && errors ? `<small>${errors}<span class="sr-only"> problems</span></small>`
    : id === 'photos' && missing ? `<small class="is-quiet">${missing}<span class="sr-only"> photos to add</span></small>`
    : id === 'inquiries' && fresh ? `<small>${fresh}<span class="sr-only"> new</span></small>` : '';
  const link = id => { const label = NAV.find(n => n[0] === id)[1]; return `<li><a href="#${id}"${sect === id ? ' aria-current="page"' : ''}><span class="adm-node" aria-hidden="true"></span>${icon(id, 18)}<span class="adm-nav-label">${label}</span>${badge(id)}</a></li>`; };
  $('#adm-nav-list').innerHTML = NAV_GROUPS.map(([title, ids]) => `${title ? `<h2 class="adm-nav-h">${title}</h2>` : ''}<ol class="adm-route">${ids.map(link).join('')}</ol>`).join('') + `<p class="adm-nav-foot">${demo() ? '<strong>Demo:</strong> everything stays in this browser; nothing reaches GitHub or the website. <button type="button" class="text-link adm-signout" data-demo-reset>Start the demo again</button>' : 'Changes save as drafts. Visitors see them after you publish.'}${online() ? `<br>Signed in as <strong>${esc(MODE.user)}</strong>. <button type="button" class="text-link adm-signout" data-signout>Sign out</button>` : ''}</p>`;
  const st = $('#adm-state'), n = S.changes.length;
  st.textContent = n ? `${plural(n, 'change')} not published` : 'Everything is published';
  st.classList.toggle('has-changes', !!n);
}
function render(keepFocus) {
  uid = 0;
  const [top, a, b] = view.split('/');
  const V = VIEWS[top] || VIEWS.overview;
  const active = document.activeElement, focusKey = active?.dataset?.focus || (active?.id && keepFocus ? active.id : null);
  $('#view').innerHTML = V(a, b);
  renderNav();
  showIssues();
  if (keepFocus && focusKey) { const el = $(`[data-focus="${focusKey}"]`) || document.getElementById(focusKey); if (el) el.focus({preventScroll: true}); }
}
function go() {
  if (!S || document.body.classList.contains('adm-signed-out')) return;
  const next = location.hash.slice(1) || 'overview';
  if (INQ.dirty && view === 'inquiries/forwarding' && next !== view) {
    history.replaceState(null, '', '#' + view);
    ask('Leave without saving?', 'You changed some connections. Leave without saving them, or cancel and press Save connections.', 'Leave without saving').then(yes => {
      if (!yes) return;
      INQ.dirty = false; INQ.edit = null; history.replaceState(null, '', '#' + next); go();
    });
    return;
  }
  if (ed && ed.dirty && !ed.file.startsWith('wizard') && !sameEditor(view, next)) {
    // Stay here, and ask; leaving goes on only if they choose to.
    history.replaceState(null, '', '#' + view);
    ask('Leave without saving?', 'You have unsaved changes on this page. Leave without saving them, or cancel and press Save draft.', 'Leave without saving').then(yes => {
      if (!yes) return;
      ed = null; history.replaceState(null, '', '#' + next); go();
    });
    return;
  }
  if (!sameEditor(view, next)) ed = null;
  view = next;
  if (inqWatched()) freshInq(3000);
  $('#adm-nav').classList.remove('is-open'); $('#adm-menu').setAttribute('aria-expanded', 'false');
  render();
  scrollTo(0, 0);
  $('#page-title')?.focus({preventScroll: true});
}
// Moving between the tabs of one destination, or of the home page, keeps its unsaved changes.
function sameEditor(a, b) { const x = a.split('/'), y = b.split('/'); return x[0] === y[0] && (x[0] !== 'dest' || x[1] === y[1]) && ['dest', 'home'].includes(x[0]); }

/* ---------- Dialogs ---------- */
let dlgReturn = null;
function openDialog(title, html, bind) {
  const d = $('#dlg'); dlgReturn = document.activeElement;
  $('#dlg-title').textContent = title; $('#dlg-body').innerHTML = html;
  if (bind) bind($('#dlg-body'));
  d.showModal();
  ($('#dlg-body [autofocus]') || $('#dlg-body input, #dlg-body button'))?.focus();
}
function closeDialog() { const d = $('#dlg'); if (d.open) d.close(); }
$('#dlg').addEventListener('close', () => { $('#dlg-body').innerHTML = ''; dlgReturn?.focus?.(); });
$('#dlg').addEventListener('click', e => { if (e.target.closest('[data-dlg-close]')) closeDialog(); });
// A yes-or-no question in the admin's own dialog. Resolves true only when the person presses the action button.
function ask(title, message, action) {
  return new Promise(resolve => {
    let done = false;
    openDialog(title, `<p>${esc(message)}</p><div class="actions"><button type="button" class="button" data-yes autofocus>${esc(action)}</button><button type="button" class="button button-quiet" data-dlg-close>Cancel</button></div>`, box => {
      $('[data-yes]', box).addEventListener('click', () => { done = true; closeDialog(); resolve(true); });
    });
    $('#dlg').addEventListener('close', () => { if (!done) resolve(false); }, {once: true});
  });
}
function confirmTyped(title, message, word, action) {
  return new Promise(resolve => {
    let done = false;
    openDialog(title, `<p>${message}</p><div class="field"><label for="typed">Type <strong>${esc(word)}</strong> to confirm</label><input id="typed" autocomplete="off" autofocus></div><div class="actions"><button type="button" class="button" data-yes aria-disabled="true">${esc(action)}</button><button type="button" class="button button-quiet" data-dlg-close>Cancel</button></div>`, box => {
      const inp = $('#typed', box), yes = $('[data-yes]', box);
      inp.addEventListener('input', () => yes.setAttribute('aria-disabled', String(inp.value.trim() !== word)));
      yes.addEventListener('click', () => { if (inp.value.trim() !== word) { inp.focus(); return; } done = true; closeDialog(); resolve(true); });
    });
    $('#dlg').addEventListener('close', () => { if (!done) resolve(false); }, {once: true});
  });
}

/* ---------- Measuring people (head height: top of the hair to the chin) ---------- */
function measure({src, w, h, basis, start, guide, title}) {
  return new Promise(resolve => {
    let top = start[0], chin = start[1], done = false;
    const share = () => basis === 'width' ? ((chin - top) * h / w) : (chin - top);
    const text = () => `Head height: ${(share() * 100).toFixed(1)}% of the photo’s ${basis}. ${guide}`;
    openDialog(title || 'Measure the people in this photo', `<p>Pick the person whose head looks largest. Drag the two lines, or use the sliders, to the top of their hair and to their chin. The site uses this to draw people no larger than in the hero.</p>
      <div class="adm-measure" id="ms"><img src="${esc(src)}" alt="The photo being measured"><div class="adm-line" id="l-top"><span>Top of hair</span></div><div class="adm-line is-chin" id="l-chin"><span>Chin</span></div></div>
      <div class="adm-grid"><div class="field"><label for="ms-top">Top of the hair (from the top, %)</label><input id="ms-top" type="range" min="0" max="100" step="0.1"></div><div class="field"><label for="ms-chin">Chin (from the top, %)</label><input id="ms-chin" type="range" min="0" max="100" step="0.1"></div></div>
      <p class="adm-measure-out" id="ms-out" role="status"></p>
      <div class="actions"><button type="button" class="button" data-ok>Use this measurement</button><button type="button" class="button button-quiet" data-dlg-close>Cancel</button></div>`, box => {
      const lt = $('#l-top', box), lc = $('#l-chin', box), it = $('#ms-top', box), ic = $('#ms-chin', box), out = $('#ms-out', box), area = $('#ms', box);
      const draw = () => { lt.style.top = top * 100 + '%'; lc.style.top = chin * 100 + '%'; it.value = (top * 100).toFixed(1); ic.value = (chin * 100).toFixed(1); out.textContent = text(); };
      it.addEventListener('input', () => { top = Math.min(+it.value / 100, chin - 0.01); draw(); });
      ic.addEventListener('input', () => { chin = Math.max(+ic.value / 100, top + 0.01); draw(); });
      let dragging = null;
      const at = e => { const r = area.getBoundingClientRect(); return Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)); };
      area.addEventListener('pointerdown', e => { const y = at(e); dragging = Math.abs(y - top) < Math.abs(y - chin) ? 'top' : 'chin'; area.setPointerCapture(e.pointerId); move(e); });
      const move = e => { if (!dragging) return; const y = at(e); if (dragging === 'top') top = Math.min(y, chin - 0.01); else chin = Math.max(y, top + 0.01); draw(); };
      area.addEventListener('pointermove', move);
      area.addEventListener('pointerup', () => { dragging = null; });
      $('[data-ok]', box).addEventListener('click', () => { done = true; closeDialog(); resolve(+share().toFixed(3)); });
      draw();
    });
    $('#dlg').addEventListener('close', () => { if (!done) resolve(null); }, {once: true});
  });
}

/* ---------- Photos: upload, check and place in the draft ---------- */
const asset = p => demo() ? window.EdvDemo.assetUrl(p) : online() ? window.EdvHosted.assetUrl(p) : '../' + p;
// The site with the drafts: on a computer the admin's own server; online, the host's preview of the drafts branch.
const previewBase = () => demo() ? 'preview.html' : online() && MODE.previewUrl ? MODE.previewUrl.replace(/\/$/, '') + '/' : '../';
const exists = p => S.assets.includes(p);
const heroBlank = d => ({title: d.name, cityLine: '', summary: '', landscape: null, students: null, mobileFocus: '50%', accent: '', secondary: {type: 'tool', tool: 'path', label: 'Find my study path'}});
async function upload(input) {
  const file = input.files[0]; input.value = '';
  if (!file) return;
  const {kind, n = ''} = input.dataset, d = ed.draft, key = d.key || ed.draft.country || 'student';
  let replace = '';
  if (input.dataset.existing === '1') {
    const ok = await confirmTyped('Replace the hero images?', `The home page hero is the standard for the whole site, so its images change only when you decide to. The current files stay in Version history. Replacing the ${kind === 'hero-students' ? 'student cut-out' : 'landscape'} of ${esc(theName(d))}:`, d.name, 'Replace');
    if (!ok) return;
    replace = '&replace=1';
  }
  toast('Checking the photo…');
  let r;
  try { r = await call('POST', `/api/upload?kind=${kind}&key=${encodeURIComponent(input.dataset.key || key)}&n=${encodeURIComponent(n)}${replace}`, undefined, file); }
  catch (e) { toast(e.message); return; }
  S.assets = r.assets;
  await placePhoto(d, kind, r, {path: input.dataset.path});
  markDirty(); render(true);
  toast(r.warnings?.length ? r.warnings.join(' ') : 'Photo added. Add its description, then save the draft.');
}
// Put an uploaded photo in its place in a destination (or story), measuring the people in it.
// o.bulk: added with others at once, so it gets a starting description and a measuring title that says which.
const BULK_ALT = {1: 'Students walking and talking on campus', 2: 'A small group studying together at a table', 3: d => `Two students in a street in ${d.cities[0] || d.name}`};
async function placePhoto(d, kind, r, o = {}) {
  const title = o.label ? `Measure the people · ${o.label}` : undefined;
  // A fresh copy of a file just replaced (an address made in this browser needs no marker, and breaks with one).
  const v = Date.now(), fresh = u => u.startsWith('blob:') ? u : `${u}?v=${v}`;
  if (kind === 'hero-landscape') {
    d.hero ||= heroBlank(d);
    const old = d.hero.landscape || {};
    d.hero.landscape = {file: r.file, w: r.w, h: r.h, alt: old.alt || (o.bulk ? `${theName(d).replace(/^the /, 'The ')} landscape` : ''), night: old.night || null, placeholder: r.placeholder, placeholderNight: old.placeholderNight || null};
  } else if (kind === 'hero-night') {
    d.hero.landscape.night = r.file; d.hero.landscape.placeholderNight = r.placeholder;
  } else if (kind === 'hero-students') {
    d.hero ||= heroBlank(d);
    const old = d.hero.students || {};
    const top = r.top ?? 0.03;
    const share = await measure({src: fresh(asset(`assets/${r.file}-1536w.webp`)), w: r.w, h: r.h, basis: 'width', start: [top, Math.min(0.95, top + 0.25)], guide: `The hero standard is ${(R.HEAD_K * 100).toFixed(1)}% of the width.`, title});
    d.hero.students = {file: r.file, w: r.w, h: r.h, large: r.large, alt: old.alt || (o.bulk ? 'Two students walking and talking' : ''), headShare: share ?? old.headShare ?? R.HEAD_K};
  } else if (kind === 'page-header') {
    d.pageHeader = {file: r.file, w: r.w, h: r.h, alt: d.pageHeader?.alt || `${d.name} landscape`, night: d.pageHeader?.night || null, placeholder: r.placeholder, placeholderNight: d.pageHeader?.placeholderNight || null};
  } else if (kind === 'page-night') {
    d.pageHeader.night = r.file; d.pageHeader.placeholderNight = r.placeholder;
  } else if (/^(life|family|menu)-(light|dark)$/.test(kind)) {
    // v1.22: the Student guide's background (no people) and For parents (a family: measured, like At a glance);
    // decision 52: the Destinations menu photo (drawn small, so its people stay well under the hero's scale).
    const [part, t] = kind.split('-');
    d[part] ||= {light: null, dark: null};
    const share = part === 'family' ? await measure({src: fresh(asset(r.src)), w: r.w, h: r.h, basis: 'height', start: [0.3, 0.46], guide: '14 to 18% suits the section.', title}) : null;
    d[part][t] = {src: r.src, small: r.small, w: r.w, h: r.h, ...(part === 'family' ? {head: share ?? d[part][t]?.head ?? 0.16} : {})};
  } else if (kind === 'glance-light' || kind === 'glance-dark') {
    const t = kind.split('-')[1];
    d.glance ||= {light: null, dark: null};
    const share = await measure({src: fresh(asset(r.src)), w: r.w, h: r.h, basis: 'height', start: [0.32, 0.48], guide: '15 to 17% fills the section best.', title});
    d.glance[t] = {src: r.src, small: r.small, w: r.w, h: r.h, head: share ?? 0.16};
  } else if (kind === 'gallery') {
    const share = await measure({src: fresh(asset('assets/' + r.large)), w: r.w, h: r.w * 9 / 16, basis: 'height', start: [0.3, 0.47], guide: '16 to 18% keeps people at the hero’s size in large views.', title});
    const old = d.gallery.find(g => g.n === r.n), alt = BULK_ALT[r.n];
    d.gallery = d.gallery.filter(g => g.n !== r.n).concat({n: r.n, alt: old?.alt || (o.bulk && alt ? (typeof alt === 'function' ? alt(d) : alt) : ''), head: share ?? old?.head ?? 0.17, large: r.large, w: r.w}).sort((a, b) => a.n - b.n);
  } else if (kind === 'story-photo') {
    setAt(d, o.path, r.photo);
  }
}
function slot({title, src, info, filled, cutout, portrait, upload: up, measureBtn, removeBtn, note, locked, id, where}) {
  return `<div class="adm-slot${filled ? ' is-filled' : ''}"${id ? ` data-slot-id="${id}"` : ''}><h3>${esc(title)}</h3>${where || ''}
    <div class="adm-thumb${cutout ? ' is-cutout' : ''}${portrait ? ' is-portrait' : ''}">${filled && src ? `<img src="${esc(src)}" alt="" loading="lazy">` : `<span class="adm-empty">${locked ? 'Locked' : 'No photo yet'}</span>`}</div>
    ${info ? `<p class="note">${info}</p>` : ''}${note ? `<p class="adm-hint">${note}</p>` : ''}
    <div class="actions">${up && !locked ? `<label class="button button-quiet adm-small adm-file">${filled ? 'Replace' : 'Upload a photo'}<input type="file" accept="image/jpeg,image/png,image/webp" ${up}></label>` : ''}${measureBtn || ''}${removeBtn || ''}</div></div>`;
}

/* ---------- What each switch needs (the reason it is off-limits, or '') ---------- */
function reasonFor(d, place, content = S.content) {
  if (place === 'hero') {
    if (d.group === 'europe') return 'Shown through the Europe scene';
    if (!R.heroReady(d)) return 'Needs a landscape and a cut-out (Hero scene)';
    if (!d.show.page) return 'Needs its page';
    const n = R.heroScenes({...content, destinations: content.destinations.map(x => x.key === d.key ? {...x, status: 'live', show: {...x.show, hero: true}} : x)}).length;
    if (!d.show.hero && n > R.MAX_SCENES) return `The hero already shows ${R.MAX_SCENES} scenes`;
  }
  if (place === 'menu' && !d.show.page) return 'Needs its page';
  if (place === 'tools' && !d.currency.code) return 'Needs a currency code (Page)';
  if (place === 'compare') { const f = d.facts; if (!f.ug.text || !f.pg.text || !f.intakes.text || !f.intakes.main.length) return 'Needs course lengths and intakes (Facts)'; }
  return '';
}
// Switching a place on or off, with what depends on it.
function applySwitch(d, place, on) {
  d.show[place] = on;
  const notes = [];
  if (place === 'page' && !on) { if (d.show.menu) { d.show.menu = false; notes.push('Destinations menu'); } if (d.show.hero) { d.show.hero = false; notes.push('Home hero'); } }
  return notes.length ? `${notes.join(' and ')} switched off too, because they link to the page.` : '';
}

/* ---------- Readiness: what a destination needs before visitors can see it ---------- */
// The problems that would block publishing if it were live. For a draft or paused destination the checks mark
// these "beforeLive"; for a live one they are errors. issues defaults to the last full check.
function blockers(d, issues = S.issues) {
  return issues.filter(i => i.area === 'Destinations' && i.item === d.name && (i.beforeLive || i.level === 'error' || i.level === 'fatal'));
}
// Its checklist: needed items (they block going live) and optional ones (photos), each with the tab that fixes it.
function checklist(d, issues) {
  const f = d.facts, eu = d.group === 'europe', live = d.status === 'live';
  const fresh = d.official.length && d.official.every(o => o.checkedOn && R.monthsAgo(o.checkedOn, S.today) <= 12);
  const factsChecked = !!f.checkedOn && R.monthsAgo(f.checkedOn, S.today) <= 12;
  const others = blockers(d, issues);
  const items = [
    {need: true, ok: !!(d.name && d.menuQuestion && d.intro), title: 'Name, menu question and introduction', why: 'How it is named in menus, and the first lines of its page.', tab: 'basics'},
    {need: true, ok: !!(d.cities.length && d.visa && d.currency.label), title: 'Cities, currency and visa text', why: 'Shown on its page and in Compare.', tab: 'page'},
    {need: d.show.compare, ok: !!(f.ug.text && f.pg.text && f.intakes.text && f.intakes.main.length), title: 'Typical course lengths and intakes', why: d.show.compare ? 'Compare shows them.' : 'Needed only if Compare is on.', tab: 'facts'},
    {need: d.show.compare ? 'check' : false, ok: factsChecked, title: 'Course lengths and intakes checked by you', why: factsChecked ? `Last checked ${f.checkedOn}.` : 'Compare them with two or three providers, then press “Checked today”.', tab: 'facts'},
    {need: d.show.tools, ok: !!d.currency.code, title: 'A three-letter currency code', why: d.show.tools ? 'The planning tools work in it.' : 'Needed only if Planning tools is on.', tab: 'page'},
    ...(R.GUIDE_TOPICS.some(t => d.guide?.[t]) ? [{need: d.show.page ? 'check' : false, ok: !!(d.guide.checkedOn && R.monthsAgo(d.guide.checkedOn, S.today) <= 12), title: 'Student guide checked by you', why: d.guide.checkedOn ? `Last checked ${d.guide.checkedOn}.` : 'Read it against the official pages it links to, then press “Checked today”.', tab: 'guide'}]
      : [{need: false, ok: false, title: 'Student guide', why: 'Topics, answers for parents and questions for its page.', tab: 'guide'}]),
    {need: 'check', ok: !!fresh, title: 'Official sources checked by you in the last year', why: !d.official.length ? 'Visa links to a government website.' : fresh ? `${plural(d.official.length, 'link')}, oldest check ${d.official.map(o => o.checkedOn).sort()[0]}.` : 'Open each link, confirm it is current, then press “Checked today”.', tab: 'sources'},
    {need: true, ok: !others.length, title: 'Nothing else that blocks going live', why: others.length ? others.map(i => i.message).slice(0, 2).join(' ') : 'Every other check passes.', tab: others.length ? linkFor(others[0]).split('/').pop() : 'where'},
    eu ? {need: false, ok: !!d.pageHeader, title: 'Page header photo', why: 'Without one, its page uses Europe’s landscape.', tab: 'photos'}
      : {need: false, ok: !!(d.hero?.landscape || d.pageHeader), title: 'Landscape for its page header', why: 'Without one, its page header shows route-line artwork.', tab: 'hero'},
    ...(eu || d.kind === 'region' ? [] : [{need: false, ok: R.heroReady(d), title: 'Home hero scene (landscape and student cut-out)', why: 'Lets it have its own scene at the top of the home page.', tab: 'hero'}]),
    {need: false, ok: !!(d.life?.light && d.life?.dark), title: 'Student guide background, day and evening', why: 'A still life behind the guide’s cards, like the home page’s sections.', tab: 'photos'},
    {need: false, ok: !!(d.family?.light && d.family?.dark), title: 'For parents photo, day and evening', why: 'A family planning together, beside the answers for parents.', tab: 'photos'},
    {need: false, ok: !!(d.glance?.light && d.glance?.dark), title: 'At a glance photos, day and evening', why: 'Otherwise it uses a campus photo or its landscape.', tab: 'photos'},
    {need: false, ok: menuOwn(d), title: 'Destinations menu photo, day and night', why: 'A student from the destination at its landmark, shown when the menu points at it. Otherwise the menu shows its lead campus photo.', tab: 'photos'},
    ...(d.kind === 'region' ? [] : [{need: false, ok: d.gallery.length >= 3, title: 'Three campus life photos', why: d.gallery.length ? `${d.gallery.length} of 3 added.` : 'Without them, its page has no campus life section.', tab: 'photos'}])
  ];
  const needed = items.filter(x => x.need === true), todo = needed.filter(x => !x.ok), checks = items.filter(x => x.need === 'check' && !x.ok);
  return {items, needed, todo, checks, ready: !todo.length, live};
}
// One line under a destination's name in the list.
function readyLine(d) {
  const c = checklist(d), n = c.todo.length, k = c.checks.length;
  const check = k ? `<span class="adm-ready is-check">${icon('sources', 15)}${plural(k, 'thing')} to check before the site goes public</span>` : '';
  if (d.status === 'live') return n ? `<span class="adm-ready is-todo">${icon('basics', 15)}${plural(n, 'problem')} to fix</span>${check}` : check;
  return n ? `<span class="adm-ready is-todo">${icon('dot', 15)}${plural(n, 'thing')} to do before going live</span>` : `<span class="adm-ready is-ok">${icon('check', 15)}Ready to go live</span>${check}`;
}
const toCheck = d => S.issues.some(i => i.toCheck && i.item === d.name);
// Switching a draft live from the list: if it isn't ready, say what is missing and offer its checklist.
function goLiveDialog(d) {
  const c = checklist(d);
  return new Promise(resolve => {
    let done = false;
    openDialog(`${d.name} isn’t ready to go live yet`, `<p>Visitors would see ${esc(theName(d))} once you publish, but these are still needed. You can switch it live now and finish them before publishing, or open its checklist.</p>
      <ul class="adm-check">${c.todo.map(x => `<li><span class="mark" aria-hidden="true"></span><span class="txt"><strong>${esc(x.title)}</strong><small>${esc(x.why)}</small></span></li>`).join('')}</ul>
      <div class="actions"><a class="button" href="#dest/${d.key}/checklist" data-c="list">Open its checklist</a><button type="button" class="button button-quiet" data-c="anyway">Switch live anyway</button><button type="button" class="button button-quiet" data-dlg-close>Cancel</button></div>`, box => {
      box.addEventListener('click', ev => { const c2 = ev.target.closest('[data-c]')?.dataset.c; if (!c2) return; done = true; closeDialog(); resolve(c2); });
    });
    $('#dlg').addEventListener('close', () => { if (!done) resolve(null); }, {once: true});
  });
}

/* ---------- Screens ---------- */
const VIEWS = {};

VIEWS.overview = () => {
  const c = S.content, live = c.destinations.filter(d => d.status === 'live');
  const scenes = R.heroScenes(c).length, errors = S.issues.filter(i => i.level !== 'warning'), warnings = S.issues.filter(i => i.level === 'warning' && !i.beforeLive && !i.toCheck);
  const unchecked = live.filter(toCheck).length;
  const st = c.stories, contact = c.site.contact;
  const stale = live.some(d => d.official.some(o => R.monthsAgo(o.checkedOn, S.today) > 12));
  const launch = [
    [!!(contact.collect || contact.endpoint || contact.whatsapp || contact.email), 'The booking form is connected', 'Until then it tells visitors nothing was sent. Switch on “Collect inquiries here”.', '#inquiries/form'],
    [!st.showSamples || st.real.length > 0, 'Sample stories are switched off', 'They preview the section and are labelled as samples.', '#stories'],
    [!!c.site.seo.domain, 'The site’s web address is set', 'Needed for search engines, once hosting is chosen.', '#site-settings'],
    [!!((c.site.privacy || {}).email || contact.email), 'The privacy notice has an email', 'People write there to see, correct or delete their details. Settings › Privacy notice.', '#site-settings'],
    [!stale && !unchecked, 'Official sources and typical facts checked', unchecked ? `${plural(unchecked, 'live destination')} still to check. Each one’s checklist shows what.` : 'Open each official link once a year and confirm it is current.', '#destinations/check'],
    [!errors.length, 'Nothing blocks publishing', 'Problems are listed below.', '#publish']
  ];
  const count = st2 => c.destinations.filter(d => d.status === st2).length;
  const readyDrafts = c.destinations.filter(d => d.status !== 'live' && checklist(d).ready).length;
  const tasks = [['inquiries', '#inquiries', newCount() ? `See ${plural(newCount(), 'new inquiry', 'new inquiries')}` : 'See inquiries'], ['destinations', '#destinations', 'Switch a destination on or off'], ['plus', '#new', 'Add a new destination'], ['home', '#home', 'Change the home page words'],
    ['photos', '#photos', 'Add or replace photos'], ['preview', '#preview', 'See your changes'], ['publish', '#publish', 'Publish your changes']];
  return head('Overview', 'Your website at a glance', 'Switch destinations on and off, change the text and photos, preview, then publish. Everything you change is a draft until you publish it.')
    + help('overview')
    + `<section class="adm-card" aria-labelledby="qt-t"><h2 id="qt-t">What would you like to do?</h2><ul class="adm-tasks">${tasks.map(([ic, href, t]) => `<li><a href="${href}"><span class="adm-task-ico">${icon(ic)}</span><span>${t}</span>${icon('arrow', 18)}</a></li>`).join('')}</ul></section>`
    + (demo() ? '<div class="adm-notice"><p><strong>This is a demo to try everything.</strong> It works like the real admin, with the same checks, but everything stays in this browser: nothing reaches GitHub or the real website. Preview shows the website with your changes. “Start the demo again” is under the menu.</p></div>' : '')
    + `<div class="adm-cards">
      <div class="adm-card adm-stat"><span class="note">Live destinations</span><b>${live.length}</b><span class="note">${plural(count('draft'), 'draft')} (${readyDrafts} ready to go live) · ${count('paused')} paused · ${plural(scenes, 'scene')} in the home hero</span><a class="text-link" href="#destinations">Manage destinations <span aria-hidden="true">→</span></a></div>
      <div class="adm-card adm-stat"><span class="note">New inquiries</span><b>${INQ.items ? newCount() : '…'}</b><span class="note">${INQ.items ? `${plural(INQ.items.length, 'inquiry', 'inquiries')} in all` : 'Loading'}</span><a class="text-link" href="#inquiries">Open the inbox <span aria-hidden="true">→</span></a></div>
      <div class="adm-card adm-stat"><span class="note">Not published yet</span><b>${S.changes.length}</b><span class="note">${S.lastPublish ? `Last published ${fmtDate(S.lastPublish.date)}` : 'Not published from here yet'}</span><a class="text-link" href="#publish">Review and publish <span aria-hidden="true">→</span></a></div>
      <div class="adm-card adm-stat"><span class="note">Problems to fix</span><b>${errors.length}</b><span class="note">${plural(warnings.length, 'thing')} worth a look</span><a class="text-link" href="#publish">See them all <span aria-hidden="true">→</span></a></div>
    </div>
    <section class="adm-card" aria-labelledby="launch-t"><h2 id="launch-t">Before the site goes public</h2><p class="note">These come from the owner’s rules for an honest site.</p>
      <ul class="adm-problems">${launch.map(([ok, t, why, href]) => `<li class="${ok ? 'is-warning' : ''}"><span><strong>${ok ? 'Done: ' : 'To do: '}${t}.</strong> ${why} ${ok ? '' : `<a href="${href}">Go there</a>`}</span></li>`).join('')}</ul></section>
    ${errors.length ? `<section class="adm-card" aria-labelledby="prob-t"><h2 id="prob-t">Problems that block publishing</h2><p class="note">Each one links to the field to fix.</p>${problemList(errors, {limit: 8})}</section>` : ''}`;
};

// Filters for the destination list, kept for this browser session.
const DF = (() => { try { return Object.assign({status: 'all', region: 'all', q: '', euOpen: false}, JSON.parse(sessionStorage.getItem('edv-admin-dest-filter') || '{}')); } catch { return {status: 'all', region: 'all', q: '', euOpen: false}; } })();
const saveDF = () => store.set('edv-admin-dest-filter', JSON.stringify(DF), true);
const filtering = () => DF.status !== 'all' || DF.region !== 'all' || !!DF.q.trim();
function destRows() {
  const q = DF.q.trim().toLowerCase();
  return ordered().filter(d => (DF.status === 'all' || (DF.status === 'check' ? toCheck(d) : d.status === DF.status))
    && (DF.region === 'all' || (DF.region === 'europe' ? d.group === 'europe' || d.key === 'europe' : d.group !== 'europe' && d.key !== 'europe'))
    && (!q || [d.name, d.short, d.key, ...d.cities].some(x => String(x).toLowerCase().includes(q))));
}
function destTable() {
  const all = ordered(), lock = filtering(), euCount = all.filter(d => d.group === 'europe').length;
  // Without filters, European countries fold under Europe so the list stays short; filters show every match.
  const folded = !lock && !DF.euOpen && all.some(d => d.key === 'europe');
  const rows = destRows().filter(d => !(folded && d.group === 'europe'));
  const cell = (d, place, label) => {
    if (place === 'hero' && d.group === 'europe') return `<td data-label="${label}"><span class="adm-via">Via Europe</span></td>`;
    const reason = d.show[place] ? '' : reasonFor(d, place);
    return `<td data-label="${label}">${swBtn(`data-dest-switch="${place}" data-key="${d.key}" data-focus="sw-${d.key}-${place}"`, d.show[place], `${label} for ${d.name}`, reason, true)}</td>`;
  };
  const groupOf = d => d.group === 'europe' ? 'europe' : 'main';
  const siblings = d => all.filter(x => groupOf(x) === groupOf(d));
  const short = p => R.PLACE_NAMES[p].replace('Destinations menu', 'Menu').replace('Planning tools', 'Tools').replace('Destination page', 'Page');
  if (!rows.length) return `<div class="adm-card adm-empty-state"><p><strong>No destination matches.</strong></p><p class="note">Try another word, or <button type="button" class="text-link" data-filter-clear>show every destination</button>.</p></div>`;
  const fold = d => d.key === 'europe' && euCount && !lock ? `<button type="button" class="adm-fold" data-eu-toggle aria-expanded="${!folded}">${icon('arrow', 14)}${folded ? `Show its ${euCount} countries` : `Hide its ${euCount} countries`}</button>` : '';
  return `<p class="note adm-count-line" role="status">${lock ? `Showing ${rows.length} of ${all.length} · clear the filters to change the order` : folded ? `${plural(all.length, 'destination')}, with Europe’s ${euCount} countries folded under Europe` : plural(all.length, 'destination')}</p>
    <div class="adm-card"><table class="adm-matrix"><caption class="sr-only">Destinations and where each appears</caption><thead><tr><th scope="col">Destination</th><th scope="col"><span class="adm-th">${icon('live', 18)}<span>Live</span></span></th>${R.PLACES.map(p => `<th scope="col"><span class="adm-th">${icon(p === 'tools' ? 'tools' : p, 18)}<span>${short(p)}</span></span></th>`).join('')}<th scope="col">Order</th></tr></thead><tbody>
    ${rows.map(d => { const sib = siblings(d), i = sib.indexOf(d); return `<tr${lock ? '' : ' draggable="true"'} data-row="${d.key}" data-group="${groupOf(d)}">
      <td><div class="adm-dest is-${d.status}${d.group === 'europe' ? ' is-child' : ''}"><span class="adm-node" aria-hidden="true"></span><span><a href="#dest/${d.key}/checklist">${esc(d.name)}</a> <span class="adm-status is-${d.status}">${{live: 'Live', paused: 'Paused', draft: 'Draft'}[d.status]}</span><small>${d.kind === 'region' ? 'Region with its own countries' : d.group === 'europe' ? 'European country' : 'Destination'}</small>${readyLine(d)}${fold(d)}</span></div></td>
      <td data-label="Live">${swBtn(`data-dest-live data-key="${d.key}" data-focus="sw-${d.key}-live"`, d.status === 'live', `Live for ${d.name}`, '', true)}</td>
      ${R.PLACES.map(p => cell(d, p, R.PLACE_NAMES[p])).join('')}
      <td data-label="Order"><span class="adm-order"><button type="button" class="iconbtn" data-move="-1" data-key="${d.key}" data-focus="mv-${d.key}-up" aria-label="Move ${esc(d.name)} up"${i === 0 || lock ? ' disabled' : ''}>↑</button><button type="button" class="iconbtn" data-move="1" data-key="${d.key}" data-focus="mv-${d.key}-down" aria-label="Move ${esc(d.name)} down"${i === sib.length - 1 || lock ? ' disabled' : ''}>↓</button></span></td>
    </tr>`; }).join('')}
    </tbody></table></div>`;
}
VIEWS.destinations = filter => {
  if (filter === 'check') { DF.status = 'check'; saveDF(); view = 'destinations'; history.replaceState(null, '', '#destinations'); }
  const all = ordered(), scenes = R.heroScenes(S.content).length;
  const n = st => all.filter(d => d.status === st).length;
  const seg = (key, opts, label) => `<div class="adm-seg" role="group" aria-label="${label}">${opts.map(([v, l]) => `<button type="button" class="pill" aria-pressed="${DF[key] === v}" data-filter="${key}" data-value="${v}">${l}</button>`).join('')}</div>`;
  const legend = `<ul class="adm-legend">${[['live', 'Live', 'Visitors can see it once you publish. Off means paused: hidden everywhere, everything kept.'], ...R.PLACES.map(p => [p, R.PLACE_NAMES[p], PLACE_HELP[p]])].map(([ic, t, why]) => `<li>${icon(ic, 20)}<span><strong>${t}</strong>${why}</span></li>`).join('')}</ul>`;
  return head('Destinations', 'Destinations', `Switch each destination on or off for every place it appears. European countries sit under Europe and are shown through the Europe scene. The hero shows ${plural(scenes, 'scene')} now (at most ${R.MAX_SCENES})${scenes > R.HERO_AUTO_FROM ? ', and plays by itself' : ''}.`, `<a class="button" href="#new">${icon('plus', 18)}Add a destination</a>`)
    + help('destinations')
    + `<details class="adm-help adm-legend-box" data-help="legend"${store.get('edv-admin-help-legend') === 'open' ? ' open' : ''}><summary><span class="adm-help-ico">${icon('where', 18)}</span><span class="adm-help-title">What each switch does</span><span class="adm-help-toggle" aria-hidden="true"></span></summary><div class="adm-help-body">${legend}</div></details>`
    + `<div class="adm-filters">
      ${seg('status', [['all', `All <small>${all.length}</small>`], ['live', `Live <small>${n('live')}</small>`], ['draft', `Drafts <small>${n('draft')}</small>`], ['paused', `Paused <small>${n('paused')}</small>`], ['check', `To check <small>${all.filter(toCheck).length}</small>`]], 'Show by status')}
      ${seg('region', [['all', 'Everywhere'], ['world', 'Outside Europe'], ['europe', 'Europe']], 'Show by region')}
      <div class="adm-search">${icon('search', 18)}<label class="sr-only" for="dest-q">Find a destination</label><input id="dest-q" type="search" placeholder="Find a destination or city" value="${esc(DF.q)}" autocomplete="off"></div>
    </div>
    <div id="dest-list">${destTable()}</div>
    <p class="note">Drag a row, or use the arrows, to change the order. The order is the same everywhere: hero scenes, menu, Compare, tools and the booking form.</p>`;
};

const DEST_TABS = [['checklist', 'Checklist', 'checklist'], ['basics', 'Basics', 'basics'], ['where', 'Where it shows', 'where'], ['hero', 'Hero scene', 'hero'], ['page', 'Page text', 'text'], ['guide', 'Student guide', 'guide'], ['facts', 'Facts', 'facts'], ['photos', 'Photos', 'photos'], ['sources', 'Official sources', 'sources'], ['search', 'Search', 'seo']];
VIEWS.dest = (key, tab = 'checklist') => {
  const src = destBy(key);
  if (!src) return head('Destinations', 'Destination not found', 'It may have been removed.', '<a class="button" href="#destinations">Back to destinations</a>');
  edit('destinations/' + key, src);
  const d = ed.draft, mine = issuesForEditor(check());
  const tabErr = t => mine.some(i => i.level !== 'warning' && linkFor(i).endsWith('/' + t));
  if (!DEST_TAB_VIEWS[tab]) tab = 'checklist';
  const body = help('dest-' + tab) + DEST_TAB_VIEWS[tab](d, mine);
  return head('Destinations', `${esc(d.name)} <span class="adm-status is-${d.status}">${{live: 'Live', paused: 'Paused', draft: 'Draft'}[d.status]}</span>`, '', `<a class="button button-quiet" href="${previewBase()}#country/${d.key}" target="_blank" rel="noopener">Preview page <span aria-hidden="true">↗</span></a><a class="button button-quiet" href="#destinations">All destinations</a>`)
    + `<nav class="adm-tabs" aria-label="Parts of ${esc(d.name)}">${DEST_TABS.map(([t, l, ic]) => `<a class="pill" href="#dest/${key}/${t}"${t === tab ? ' aria-current="page"' : ''}>${icon(ic, 16)}${l}${tabErr(t) ? '<span class="dot" aria-hidden="true"></span><span class="sr-only"> (has problems)</span>' : ''}</a>`).join('')}</nav>
    <div id="ed-problems"></div>${body}${actionBar()}`;
};
const DEST_TAB_VIEWS = {
  checklist: (d, mine) => {
    const c = checklist(d, mine), places = R.PLACES.filter(p => d.show[p] && !(p === 'hero' && d.group === 'europe'));
    const row = x => `<li class="${x.ok ? 'is-done' : ''}${x.need === true ? ' is-needed' : x.need ? ' is-check' : ''}"><span class="mark" aria-hidden="true">${x.ok ? icon('check', 16) : ''}</span><span class="txt"><strong>${esc(x.title)}</strong><small>${esc(x.why)}</small></span><span class="tag">${x.ok ? 'Done' : x.need === true ? 'Needed' : x.need ? 'To check' : 'Optional'}</span><a class="text-link" href="#dest/${d.key}/${x.tab}">${x.ok ? 'View' : 'Open'}<span class="sr-only">: ${esc(x.title)}</span> <span aria-hidden="true">→</span></a></li>`;
    const status = d.status === 'live'
      ? `<div class="adm-notice${c.checks.length ? '' : ' is-ok'}"><p><strong>${esc(d.name)} is live.</strong> Visitors see it in the places below${S.changes.length ? ' once you publish your drafts' : ''}.${c.checks.length ? ` ${plural(c.checks.length, 'thing')} to check before the site goes public: see the checklist below.` : ''} To hide it for a while, pause it: everything is kept.</p></div><button type="button" class="button button-quiet" data-golive="paused">${icon('paused', 18)}Pause ${esc(d.name)}</button>`
      : c.ready
        ? `<div class="adm-notice is-ok"><p><strong>Ready to go live.</strong> Everything needed is in. Switch it live, then publish, and visitors will see it in the places below.</p></div><button type="button" class="button" data-golive="live">${icon('live', 18)}Switch ${esc(d.name)} live</button>`
        : `<div class="adm-notice"><p><strong>${plural(c.todo.length, 'thing')} to do before ${esc(d.name)} can go live.</strong> It is ${d.status === 'paused' ? 'paused' : 'a draft'}, so visitors don’t see it yet.</p></div><button type="button" class="button button-quiet" aria-disabled="true" aria-describedby="golive-why">${icon('live', 18)}Switch ${esc(d.name)} live</button><span class="adm-reason" id="golive-why">Finish the needed items first.</span>`;
    return `<section class="adm-card" aria-labelledby="ck-t"><h2 id="ck-t">${d.status === 'live' ? 'Live' : 'Going live'}</h2>${status}
      <h3 class="adm-sub">Where visitors will see it</h3><ul class="adm-places">${places.map(p => `<li>${icon(p, 18)}${R.PLACE_NAMES[p]}</li>`).join('')}${d.group === 'europe' ? `<li>${icon('world', 18)}Under Europe, in the menu and on the Europe page</li>` : ''}</ul>
      <p class="note"><a class="text-link" href="#dest/${d.key}/where">Change where it shows <span aria-hidden="true">→</span></a></p></section>
    <section class="adm-card" aria-labelledby="ck2-t"><h2 id="ck2-t">Checklist</h2><p class="note">Needed items come first, then what to check before the site goes public. Optional ones can come later.</p>
      <ul class="adm-check">${[true, 'check', false].map(k => c.items.filter(x => x.need === k).map(row).join('')).join('')}</ul></section>
    <section class="adm-card" aria-labelledby="nt-t"><h2 id="nt-t">${icon('notes', 20)}Your notes</h2><div class="adm-grid">${field('notes', 'Notes for you', {area: true, rows: 4, max: 800, wide: true, hint: 'Only you see these. They never appear on the website.'})}</div></section>`;
  },
  basics: d => `<section class="adm-card" aria-labelledby="b-t"><h2 id="b-t">Basics</h2><p class="note">How the destination is named across the site.</p><div class="adm-grid">
      ${field('name', 'Name', {max: 40, hint: 'For example: United Kingdom'})}${field('short', 'Short name', {max: 20, hint: 'Used where space is tight, for example UK.'})}
      ${field('key', 'Web address name', {readonly: true, hint: `Part of its page address (#country/${esc(d.key)}). Set when it was added.`})}
      <div class="field"><span>Written with “the”</span>${toggle('article', 'Write “the” before the name')}<p class="adm-hint">For names such as the United Kingdom or the Netherlands.</p></div>
      ${field('menuQuestion', 'Menu question', {max: 60, wide: true, hint: 'Shown under the name in the menu and as the At a glance heading.'})}
      ${field('intro', 'Introduction', {area: true, max: 240, wide: true, hint: 'The first lines of its page.'})}
    </div></section>
    <section class="adm-card" aria-labelledby="s-t"><h2 id="s-t">Status</h2><p class="note">Live: visitors see it after you publish. Paused: hidden everywhere, with its content kept. Draft: never been live.</p>
      <div class="adm-months" role="group" aria-label="Status">${['draft', 'live', 'paused'].map(s => `<button type="button" class="pill" aria-pressed="${d.status === s}" data-status="${s}">${{draft: 'Draft', live: 'Live', paused: 'Paused'}[s]}</button>`).join('')}</div>
      ${d.kind !== 'region' ? `<div class="adm-switch-row"><p><strong>Part of Europe</strong><span class="adm-reason">European countries sit under Europe and are shown through the Europe scene.${d.status !== 'draft' ? ' Can be changed while it is a draft.' : ''}</span></p>${swBtn('data-european', d.group === 'europe', 'Part of Europe', d.status !== 'draft' ? 'Only while a draft' : '')}</div>` : ''}
    </section>
    ${d.key !== 'europe' ? `<section class="adm-card" aria-labelledby="r-t"><h2 id="r-t">Remove for good</h2><p class="note">Pausing is usually better: it hides the destination and keeps everything. Removing deletes its content (photos stay in the files and in Version history).</p><button type="button" class="button button-quiet" data-remove${d.status === 'live' ? ' aria-disabled="true" aria-describedby="rm-why"' : ''}>Remove ${esc(d.name)}</button>${d.status === 'live' ? '<span class="adm-reason" id="rm-why">Pause it first.</span>' : ''}</section>` : ''}`,
  where: d => `<section class="adm-card" aria-labelledby="w-t"><h2 id="w-t">Where ${esc(d.name)} appears</h2><p class="note">${d.status === 'live' ? 'It is live.' : `It is ${d.status === 'paused' ? 'paused' : 'a draft'}, so visitors see none of these until it is live and published.`}</p>
    ${R.PLACES.map(p => { const europe = p === 'hero' && d.group === 'europe'; const reason = europe ? 'Shown through the Europe scene' : d.show[p] ? '' : reasonFor(d, p, contentNow()); return `<div class="adm-switch-row"><p class="adm-with-icon">${icon(p, 20)}<span><strong>${R.PLACE_NAMES[p]}</strong><span class="adm-reason">${PLACE_HELP[p]}</span></span></p>${europe ? '<span class="adm-via">Via Europe</span>' : toggle('show.' + p, R.PLACE_NAMES[p], reason)}</div><p class="adm-err" data-err-for="show.${p}"></p>`; }).join('')}</section>`,
  hero: d => {
    if (d.group === 'europe') return `<div class="adm-notice"><p>European countries are shown through the Europe scene in the home hero, so ${esc(d.name)} has no scene of its own. Its page header uses Europe’s landscape unless you add a page header photo under Photos.</p></div>`;
    const h = d.hero, locked = d.key === 'europe', L = h?.landscape, C = h?.students;
    const hasFiles = f => f && exists(`assets/${f}-2048w.webp`);
    const preview = L && C ? `<div class="adm-hero-row"><div class="adm-hero-prev" role="img" aria-label="Preview of the scene"><img src="${asset(`assets/${L.file}-1600w.webp`)}" alt=""><div class="cut"><img src="${asset(`assets/${C.file}.webp`)}" alt=""></div><p style="color:#fff">${esc(h.title)}</p></div><div class="adm-hero-phone" role="img" aria-label="Phone crop"><img src="${asset(`assets/${L.file}-1600w.webp`)}" alt="" style="object-position:${esc(h.mobileFocus || '56%')} center"></div></div>` : '';
    return `${locked ? '<div class="adm-notice"><p>Europe’s hero images are locked and stay as they are. Its words can change.</p></div>' : ''}
    <section class="adm-card" aria-labelledby="h-t"><h2 id="h-t">Hero scene</h2><p class="note">The scene in the scroll-driven hero at the top of the home page. It shows once it has a landscape and a student cut-out and Home hero is on.</p>
      ${preview}
      <div class="adm-slots" style="margin-top:20px">
        ${slot({id: `scene-${d.key}`, where: whereMap(d, `scene-${d.key}`, shownAt(d, {kind: 'hero-landscape'})), title: 'Landscape', filled: !!L, src: L && asset(`assets/${L.file}-1600w.webp`), info: L ? `${L.w} × ${L.h} px` : '16:9, at least 2,048 px wide, no people (docs/image-prompts.md §6c).', locked, upload: `data-kind="hero-landscape" data-existing="${hasFiles(L?.file) ? 1 : 0}"`})}
        ${slot({where: whereMap(d, `scene-${d.key}`, shownAt(d, {kind: 'hero-night'})), title: 'Night landscape (optional)', filled: !!L?.night, src: L?.night && asset(`assets/${L.night}-1600w.webp`), info: L?.night ? 'Shown in the dark theme.' : 'The same view at night, for the dark theme.', locked: locked || !L, upload: `data-kind="hero-night" data-existing="${hasFiles(L?.night) ? 1 : 0}"`})}
        ${slot({id: `students-${d.key}`, where: whereMap(d, `students-${d.key}`, shownAt(d, {kind: 'hero-students'})), title: 'Student cut-out', cutout: true, filled: !!C, src: C && asset(`assets/${C.file}.webp`), info: C ? `Head: ${(C.headShare * 100).toFixed(1)}% of the width (standard ${(R.HEAD_K * 100).toFixed(1)}%)` : 'Two students, transparent background, 3:2 (docs/image-prompts.md §6c).', locked, upload: `data-kind="hero-students" data-existing="${C && exists(`assets/${C.file}.webp`) ? 1 : 0}"`, measureBtn: C && !locked ? `<button type="button" class="button button-quiet adm-small" data-measure="students">Measure again</button>` : ''})}
      </div>
      <div class="adm-grid" style="margin-top:20px">
        ${h ? field('hero.title', 'Title', {max: 32}) + field('hero.cityLine', 'City line', {max: 50, hint: 'For example: London · United Kingdom'}) + field('hero.summary', 'Summary', {area: true, rows: 3, max: 160, wide: true})
          + (L ? field('hero.landscape.alt', 'Landscape description', {max: 150, wide: true, hint: 'What the photo shows, for people who cannot see it. Never say how an image was made.'}) : '')
          + (C ? field('hero.students.alt', 'Cut-out description', {max: 150, wide: true}) : '')
          + field('hero.accent', 'City line colour', {options: [['', 'Light lime (most scenes)'], ['#FFB6BF', 'Rose (warm scenes)']]})
          + field('hero.mobileFocus', 'Phone crop focus', {options: Array.from({length: 21}, (_, i) => [`${i * 5}%`, `${i * 5}% from the left`]), hint: 'Which part of the landscape phones show. The phone preview follows.'})
          + field('hero.secondary.type', 'Second button', {options: [['tool', 'Opens a planning tool'], ['link', 'Goes to a section']]})
          + (h.secondary.type === 'tool' ? field('hero.secondary.tool', 'Tool it opens', {options: TOOLS}) : field('hero.secondary.href', 'Where it goes', {placeholder: '#europe-plan'}))
          + field('hero.secondary.label', 'Second button text', {max: 30})
          : '<p class="note wide">Upload the landscape first; the words follow.</p>'}
      </div></section>`;
  },
  page: d => `<section class="adm-card" aria-labelledby="p-t"><h2 id="p-t">Page text</h2><p class="note">Shown on its page, in Compare and in the planning tools.</p><div class="adm-grid">
      ${field('page.heading', 'Page heading', {max: 60, placeholder: `Study in ${theName(d)}.`, hint: 'Leave empty for the usual heading.'})}
      ${field('cities', 'Student cities', {kind: 'csv', hint: 'Two to six, separated by commas.'})}
      ${d.geo ? field('geo.city', 'City for distance and weather', {max: 40, hint: 'The top of its page shows the distance from Colombo to this city, and its weather. Changing the city? Change its latitude and longitude too, then ask Claude Code to fetch its typical weather again.'})
        + field('geo.lat', 'Latitude', {kind: 'number', type: 'number', step: 'any', min: -90, maxv: 90})
        + field('geo.lon', 'Longitude', {kind: 'number', type: 'number', step: 'any', min: -180, maxv: 180}) : ''}
      ${field('currency.label', 'Currency, as shown', {max: 60, hint: 'Usually the code, for example GBP.'})}
      ${field('currency.code', 'Currency code', {max: 3, hint: 'Three capital letters. Needed for the planning tools.'})}
      ${field('askBeforeApply', 'Question to ask before applying', {area: true, rows: 2, max: 140, wide: true})}
      ${field('visa', 'Visa text', {area: true, max: 360, wide: true, hint: 'Point to the official sources; never promise an outcome.'})}
      ${field('page.costCurrency', 'Cost step: currency words', {max: 40, placeholder: d.currency.label || 'GBP', hint: 'Leave empty to use the currency.'})}
      ${field('page.officialStepText', 'Official step text', {area: true, rows: 2, max: 240, placeholder: `Use the official checklist for ${theName(d)} to see which documents apply to you.`, wide: true})}
      ${field('page.officialStepLabel', 'Official step link text', {max: 40, placeholder: 'Open the official guidance'})}
    </div></section>`,
  facts: d => `<section class="adm-card" aria-labelledby="f-t"><h2 id="f-t">Typical course lengths and intakes</h2><p class="note">Shown as typical patterns, never promises. Enter them from a source you have checked.</p><div class="adm-grid">
      ${field('facts.ug.text', 'Bachelor’s degree, in words', {max: 120, wide: true, placeholder: 'Usually 3 years, 4 in Scotland'})}
      ${field('facts.ug.short', 'Bachelor’s, short', {max: 24, placeholder: '3 years'})}
      ${field('facts.ug.years.0', 'Usual length (years)', {kind: 'number', type: 'number', step: '0.5', min: 0.5, maxv: 8})}
      ${field('facts.ug.years.1', 'Longest length (years)', {kind: 'number', type: 'number', step: '0.5', min: 0.5, maxv: 8})}
      ${field('facts.pg.text', 'Master’s degree, in words', {max: 120, wide: true, placeholder: 'Usually 1 year'})}
      ${field('facts.pg.short', 'Master’s, short', {max: 24, placeholder: '1 year'})}
      ${field('facts.pg.years.0', 'Usual length (years)', {kind: 'number', type: 'number', step: '0.5', min: 0.5, maxv: 8})}
      ${field('facts.pg.years.1', 'Longest length (years)', {kind: 'number', type: 'number', step: '0.5', min: 0.5, maxv: 8})}
      ${field('facts.intakes.text', 'Intakes, in words', {max: 120, wide: true, placeholder: 'September, with some courses in January'})}
    </div>${months('facts.intakes.main', 'Main intakes')}${months('facts.intakes.some', 'Intakes only some courses offer')}
    <div class="adm-grid">${field('facts.checkedOn', 'Last checked', {type: 'date'})}${field('facts.source', 'Where you checked them', {max: 300, placeholder: 'For example: three providers’ course pages, January 2027', hint: 'For your records. Never shown on the website.'})}</div>
    <button type="button" class="button button-quiet adm-small" data-today="facts.checkedOn">Checked today</button></section>`,
  photos: d => {
    const g = d.glance || {}, gal = n => d.gallery.find(x => x.n === n);
    return `<section class="adm-card" aria-labelledby="pv-t"><h2 id="pv-t">Where these photos appear</h2><p class="note">Point at a photo slot below to see its place.</p>${pageMini(d)}</section>
      <section class="adm-card" aria-labelledby="ph-t"><h2 id="ph-t">At a glance</h2><p class="note">A daytime photo (Lime Fusion) and its evening twin (Crimson × Midnight), 3:2, people in the right third, calm on the left (docs/image-prompts.md §6c). Without them the page uses its lead campus photo.</p>
      <div class="adm-slots">${['light', 'dark'].map(t => slot({id: `dest-${d.key}-${t}`, where: whereMap(d, `dest-${d.key}-${t}`, shownAt(d, {kind: `glance-${t}`})), title: t === 'light' ? 'Daytime' : 'Evening', filled: !!g[t], src: g[t] && asset(g[t].src), info: g[t] ? `${g[t].w} × ${g[t].h} px · head ${(g[t].head * 100).toFixed(1)}% of the height` : '', upload: `data-kind="glance-${t}"`, measureBtn: g[t] ? `<button type="button" class="button button-quiet adm-small" data-measure="glance-${t}">Measure again</button>` : '', removeBtn: g[t] ? `<button type="button" class="button button-quiet adm-small" data-remove-photo="glance-${t}">Remove</button>` : ''})).join('')}</div></section>
      ${[['life', 'Student guide background', 'A calm still life with no people (Lime Fusion by day, Crimson × Midnight by evening), 3:2: a desk or windowsill with a few things that say the destination. It sits at the top right of the Student guide, behind the cards; the heading stays on the calm left (docs/image-prompts-destination-sections.md).'], ['family', 'For parents background', 'A Sri Lankan family planning together at home, on the left of a 3:2 photo, with the right side calm (it fades under the answers). People are measured so no one looks larger than in the hero.']].map(([part, title, note]) => `<section class="adm-card" aria-labelledby="${part}-t"><h2 id="${part}-t">${title} <span class="adm-opt">optional</span></h2><p class="note">${note}</p>
      <div class="adm-slots">${['light', 'dark'].map(t => { const x = d[part]?.[t]; return slot({id: `${part}-${d.key}-${t}`, where: whereMap(d, `${part}-${d.key}-${t}`, shownAt(d, {kind: `${part}-${t}`})), title: t === 'light' ? 'Daytime' : 'Evening', filled: !!x, src: x && asset(x.small), info: x ? `${x.w} × ${x.h} px${x.head ? ` · head ${(x.head * 100).toFixed(1)}% of the height` : ''}` : '', upload: `data-kind="${part}-${t}"`, measureBtn: x && part === 'family' ? `<button type="button" class="button button-quiet adm-small" data-measure="${part}-${t}">Measure again</button>` : '', removeBtn: x ? `<button type="button" class="button button-quiet adm-small" data-remove-photo="${part}-${t}">Remove</button>` : ''}); }).join('')}</div></section>`).join('')}
      <section class="adm-card" aria-labelledby="mn-t"><h2 id="mn-t">Destinations menu photo <span class="adm-opt">optional</span></h2><p class="note">A student from ${esc(theName(d))} at its best-known landmark, from the thighs up, portrait 2:3 (1024 × 1536 px): by day for the light theme, and the same photo at night for the dark theme (docs/image-prompts-menu.md). Name the files menu-${d.key} and menu-${d.key}-night to add both at once. Without them the menu shows the lead campus photo.</p>
      <div class="adm-slots">${['light', 'dark'].map(t => { const x = d.menu?.[t]; return slot({id: menuSlot(d, t), where: whereMap(d, menuSlot(d, t), shownAt(d, {kind: `menu-${t}`})), title: t === 'light' ? 'Daytime' : 'Night', filled: !!x, portrait: true, src: x && asset(x.small), info: x ? `${x.w} × ${x.h} px` : '', upload: `data-kind="menu-${t}"`, removeBtn: x ? `<button type="button" class="button button-quiet adm-small" data-remove-photo="menu-${t}">Remove</button>` : ''}); }).join('')}</div></section>
      <section class="adm-card" aria-labelledby="cl-t"><h2 id="cl-t">Campus life</h2><p class="note">Three daytime photos, 16:9, people seen from the thighs up. The widest-framed one leads the page and the menu.</p>
      <div class="adm-slots">${[1, 2, 3].map(n => { const x = gal(n); return slot({id: `lf-${d.key}-${n}`, where: whereMap(d, `lf-${d.key}-${n}`, shownAt(d, {kind: 'gallery', n})), title: `Campus photo ${n}`, filled: !!x, src: x && asset(`assets/lf-${d.key}-${n}.webp`), info: x ? `${x.w} px wide · head ${(x.head * 100).toFixed(1)}% of the height` : '', upload: `data-kind="gallery" data-n="${n}"`, measureBtn: x ? `<button type="button" class="button button-quiet adm-small" data-measure="gallery-${n}">Measure again</button>` : '', removeBtn: x ? `<button type="button" class="button button-quiet adm-small" data-remove-photo="gallery-${n}">Remove</button>` : ''}); }).join('')}</div>
      <div class="adm-grid" style="margin-top:20px">${d.gallery.map((x, i) => field(`gallery.${i}.alt`, `Campus photo ${x.n} description`, {max: 150, wide: true})).join('')}</div></section>
      ${d.group === 'europe' ? `<section class="adm-card" aria-labelledby="pg-t"><h2 id="pg-t">Page header (optional)</h2><p class="note">A landscape for the top of its page, 16:9, at least 2,048 px wide. Without one, the page uses Europe’s landscape.</p><div class="adm-slots">${slot({id: `page-${d.key}`, where: whereMap(d, `page-${d.key}`, shownAt(d, {kind: 'page-header'})), title: 'Page header', filled: !!d.pageHeader, src: d.pageHeader && asset(`assets/${d.pageHeader.file}-1600w.webp`), upload: `data-kind="page-header"`, removeBtn: d.pageHeader ? `<button type="button" class="button button-quiet adm-small" data-remove-photo="page-header">Remove</button>` : ''})}${slot({where: whereMap(d, `page-${d.key}`, shownAt(d, {kind: 'page-night'})), title: 'Page header at night (optional)', filled: !!d.pageHeader?.night, src: d.pageHeader?.night && asset(`assets/${d.pageHeader.night}-1600w.webp`), info: d.pageHeader?.night ? 'Shown in the dark theme.' : 'The same view at night, for the dark theme.', locked: !d.pageHeader, upload: `data-kind="page-night"`})}</div>${d.pageHeader ? `<div class="adm-grid" style="margin-top:20px">${field('pageHeader.alt', 'Page header description', {max: 150, wide: true})}</div>` : ''}</section>` : ''}`;
  },
  sources: d => `<section class="adm-card" aria-labelledby="o-t"><h2 id="o-t">Official sources</h2><p class="note">Visa and study permit links must go to an official government or EU website (Settings lists the official domains). The first one is used in Compare and the route’s last step.</p>
    <ol class="adm-list">${d.official.map((o, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(o.label || 'New source')}</h3>${listTools('official', i, d.official.length, 1)}</div><div class="adm-grid">
      ${field(`official.${i}.label`, 'Link text', {max: 80})}${field(`official.${i}.url`, 'Address', {type: 'url', placeholder: 'https://'})}
      ${field(`official.${i}.kind`, 'Kind', {options: OFFICIAL_KINDS})}
      ${field(`official.${i}.checkedOn`, 'Last checked', {type: 'date'})}</div><button type="button" class="button button-quiet adm-small" data-today="official.${i}.checkedOn">Checked today</button></li>`).join('')}</ol>
    ${d.official.length < 10 ? `<button type="button" class="button button-quiet" data-act="add" data-path="official">Add an official source</button>` : ''}</section>`,
  guide: d => {
    const g = d.guide || {}, filled = R.GUIDE_TOPICS.filter(t => g[t]).length;
    const linkNote = ks => d.official.some(o => ks.includes(o.kind)) ? `Shows: ${esc(d.official.filter(o => ks.includes(o.kind)).map(o => o.label).join(', '))}.` : 'No official page of this kind yet (Official sources tab).';
    const topic = (t, label, hint, ks) => field(`guide.${t}`, label, {area: true, rows: 4, max: 520, wide: true, hint: hint + (ks ? ` ${linkNote(ks)}` : '')});
    return `<section class="adm-card" aria-labelledby="gd-t"><h2 id="gd-t">${icon('guide', 20)}Topics for students</h2><p class="note">Eight cards after the route on its page, in this order. ${filled} of 8 written. Empty ones are left out.</p><div class="adm-grid">
      ${topic('apply', 'Applying on time', 'Deadlines, entrance tests and the letter the visa needs. Never where or through which portal students apply: that is your work.', [])}
      ${topic('english', 'Entry and English', 'Language tests and entry requirements, as typical patterns.')}
      ${topic('costs', 'Costs to plan', 'What to budget for. Never quote fees: point to the official amounts.', ['visa'])}
      ${topic('work', 'Work while you study', 'The usual limits, with the official page beside it.', ['work', 'rules'])}
      ${topic('after', 'After you graduate', 'Routes to stay and work after study, with the official page beside it.', ['after', 'rules'])}
      ${topic('health', 'Health cover', 'What students must have, and how it works.', ['health'])}
      ${topic('housing', 'Where you’ll live', 'Kinds of housing, and how to avoid deposit scams.')}
      ${topic('life', 'Everyday life', 'Climate, getting around, the first steps after arriving.')}
    </div></section>
    <section class="adm-card" aria-labelledby="gp-t"><h2 id="gp-t">For parents and guardians</h2><p class="note">Answers to the same five questions on every destination page. The time difference is worked out from the time zone.</p><div class="adm-grid">
      ${topic('register', 'Is the university genuine?', 'How to check a provider is recognised.', ['register'])}
      ${topic('under18', 'What if our child is under 18?', 'Welfare arrangements and what the visa asks for.')}
      ${field('guide.emergency', 'Emergency number', {max: 90, hint: 'Shown as: “In an emergency, call …”. For example: 999 (or 112).'})}
      ${field('guide.timeCity', 'City for the time difference', {max: 30, placeholder: d.cities[0] || 'London'})}
      ${field('guide.timeZone', 'Time zone of that city', {placeholder: 'Europe/London', hint: 'The standard name, for example Europe/London or Asia/Tokyo.'})}
      ${topic('money', 'How should we pay the fees?', 'Paying the university directly, receipts and refunds.')}
    </div></section>
    <section class="adm-card" aria-labelledby="gq-t"><h2 id="gq-t">Questions about ${esc(theName(d))}</h2><p class="note">Up to eight questions at the end of its page. A link is written [text](https://address).</p>
      <ol class="adm-list">${(g.faq || []).map((f, i, all) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(f.q || 'New question')}</h3>${listTools('guide.faq', i, all.length)}</div><div class="adm-grid">${field(`guide.faq.${i}.q`, 'Question', {max: 120, wide: true})}${field(`guide.faq.${i}.a`, 'Answer', {area: true, rows: 4, max: 600, wide: true})}</div></li>`).join('')}</ol>
      ${(g.faq || []).length < 8 ? '<button type="button" class="button button-quiet" data-act="add" data-path="guide.faq">Add a question</button>' : ''}</section>
    <section class="adm-card" aria-labelledby="gc-t"><h2 id="gc-t">Checked by you</h2><p class="note">Rules on work and staying on change often. Read the guide against its official pages, then press <em>Checked today</em>.</p>
      <div class="adm-grid">${field('guide.checkedOn', 'Last checked', {type: 'date'})}${field('guide.source', 'How you checked it', {max: 300, placeholder: 'For example: the official pages linked, January 2027', hint: 'For your records. Never shown on the website.'})}</div>
      <button type="button" class="button button-quiet adm-small" data-today="guide.checkedOn">Checked today</button></section>`;
  },
  search: d => `<section class="adm-card" aria-labelledby="se-t"><h2 id="se-t">Search engines and sharing</h2><p class="note">How its page appears in Google and when someone shares it.</p><div class="adm-grid">${field('seo.title', 'Page title', {max: 70, placeholder: `Study in ${theName(d)} | edventure`, wide: true, hint: 'In the browser tab and as the blue link in search results. Keep it under 60 characters.'})}
      ${field('seo.description', 'Description', {area: true, rows: 3, max: 170, wide: true, placeholder: `Study in ${theName(d)} from Sri Lanka: how to apply, typical course lengths and intakes, costs to plan, work rules and the official visa pages.`, hint: 'The grey text under the link in search results, and when shared. About 150 characters. Leave empty for the usual one.'})}
      ${field('seo.slug', 'Page address', {max: 60, hint: `Its own address on your site: /${esc(R.slugOf(d))}/. Small letters, numbers and hyphens. Changing it after the site is public breaks links people saved.`})}</div>
      ${S.content.site.seo.domain ? `<div class="adm-serp" aria-label="How it may look in Google"><cite>${esc(S.content.site.seo.domain)} › ${esc(R.slugOf(d))}</cite><b>${esc(d.seo.title || `Study in ${theName(d)} | edventure`)}</b><span>${esc(d.seo.description || `Study in ${theName(d)} from Sri Lanka: how to apply, typical course lengths and intakes, costs to plan, work rules and the official visa pages.`)}</span></div>` : '<p class="note">Add your web address under Settings to see how it may look in Google.</p>'}</section>`
};

/* ---------- Adding a destination ---------- */
const WIZ_STEPS = ['Name and region', 'Typical facts', 'Page text', 'Photos', 'Check and create'];
function blankDest(name, key, european) {
  const order = Math.max(0, ...S.content.destinations.map(d => d.order)) + 1;
  return {key, kind: 'country', group: european ? 'europe' : 'standalone', status: 'draft', order, name, short: name, article: '',
    show: {hero: false, menu: true, compare: true, tools: true, booking: true, page: true},
    menuQuestion: '', intro: '', cities: [], currency: {label: '', code: ''}, askBeforeApply: '', visa: '',
    official: [{label: '', url: 'https://', kind: 'visa', checkedOn: ''}],
    facts: {ug: {text: '', short: '', years: [3, 4]}, pg: {text: '', short: '', years: [1, 2]}, intakes: {text: '', main: [], some: []}, checkedOn: '', source: ''},
    page: {heading: '', officialStepText: '', officialStepLabel: '', costCurrency: ''}, hero: null, pageHeader: null, glance: null, gallery: [],
    seo: {title: `Study in ${name} from Sri Lanka | edventure`}};
}
VIEWS.new = () => {
  if (!wiz || !ed || ed.file !== 'wizard') { wiz = {step: 0}; ed = {file: 'wizard', draft: blankDest('', '', false), base: null, dirty: false}; }
  const d = ed.draft, s = wiz.step;
  const steps = `<ol class="adm-steps">${WIZ_STEPS.map((t, i) => `<li${i === s ? ' aria-current="step"' : ''} class="${i < s ? 'is-done' : ''}"><span>${String(i + 1).padStart(2, '0')}</span><em>${t}</em></li>`).join('')}</ol>`;
  const bodies = [
    () => `<div class="adm-grid">${field('name', 'Name', {max: 40, hint: 'For example: Ireland', required: true})}${field('key', 'Web address name', {max: 12, hint: 'Lowercase letters only, for example ie or ireland. It becomes #country/… and cannot change later.', required: true})}${field('short', 'Short name', {max: 20})}
      <div class="field"><span>Written with “the”</span>${toggle('article', 'Write “the” before the name')}</div></div>
      <div class="adm-switch-row"><p><strong>Part of Europe</strong><span class="adm-reason">European countries sit under Europe and are shown through the Europe scene in the hero. Every other destination gets its own hero scene once its photos are in.</span></p>${swBtn('data-european', d.group === 'europe', 'Part of Europe', '')}</div>`,
    () => DEST_TAB_VIEWS.facts(d).replace(/<section[^>]*>|<\/section>/g, ''),
    () => `<div class="adm-grid">${field('menuQuestion', 'Menu question', {max: 60, wide: true, placeholder: 'What would a week on campus look like?'})}${field('intro', 'Introduction', {area: true, max: 240, wide: true})}${field('cities', 'Student cities', {kind: 'csv', hint: 'Two to six, separated by commas.'})}${field('currency.label', 'Currency, as shown', {max: 60})}${field('currency.code', 'Currency code', {max: 3, hint: 'Three capital letters, for example EUR.'})}${field('askBeforeApply', 'Question to ask before applying', {area: true, rows: 2, max: 140, wide: true})}${field('visa', 'Visa text', {area: true, max: 360, wide: true})}${field('official.0.label', 'Official source: link text', {max: 80})}${field('official.0.url', 'Official source: address', {type: 'url', hint: 'A government or EU website.'})}</div>`,
    () => `<div class="adm-notice"><p><strong>Photos are optional.</strong> Without them its page works, with ${d.group === 'europe' ? 'Europe’s landscape' : 'route-line artwork'} in its header.</p><p>${d.group === 'europe' ? 'For the best look, add two At a glance photos (day and evening) and three campus photos; a page header landscape is optional.' : 'For the best look, add a landscape and a student cut-out (they also give it its own home hero scene), two At a glance photos (day and evening) and three campus photos.'}</p><p>Make them with the prompt in docs/image-prompts.md §6c, and add them after creating the destination.</p></div>`,
    () => { const c = checklist(d, check()); return `<p>${esc(d.name)} will be added as a <strong>draft</strong>: visitors see nothing until you switch it live and publish. It is set to appear in ${R.PLACES.filter(p => d.show[p]).map(p => R.PLACE_NAMES[p]).join(', ')}${d.group === 'europe' ? ' (and under Europe)' : ''}.</p>${c.todo.length ? `<p class="note">Still to do before it can go live. You can do these after creating it: its checklist lists them.</p><ul class="adm-check">${c.todo.map(x => `<li class="is-needed"><span class="mark" aria-hidden="true"></span><span class="txt"><strong>${esc(x.title)}</strong><small>${esc(x.why)}</small></span></li>`).join('')}</ul>` : '<div class="adm-notice is-ok"><p>Everything needed is in. After creating it, switch it live from its checklist.</p></div>'}`; }
  ];
  return head('Destinations', 'Add a destination', 'Five short steps. It is saved as a draft at the end.', '<a class="button button-quiet" href="#destinations">Cancel</a>') + help('new') + steps
    + `<section class="adm-card" aria-labelledby="wz-t"><h2 id="wz-t">${String(s + 1).padStart(2, '0')} · ${WIZ_STEPS[s]}</h2><div id="ed-problems"></div>${bodies[s]()}</section>
    <div class="adm-actionbar"><p class="adm-dirty" id="wiz-msg" role="status"></p>${s ? '<button type="button" class="button button-quiet" data-wiz="-1">Back</button>' : ''}${s < 4 ? '<button type="button" class="button" data-wiz="1">Next</button>' : '<button type="button" class="button" data-wiz-create>Create as a draft</button>'}</div>`;
};
function wizardStepOk() {
  const d = ed.draft, msg = $('#wiz-msg');
  const say = m => { msg.textContent = m; msg.classList.add('is-dirty'); return false; };
  if (wiz.step === 0) {
    d.name = d.name.trim(); d.short = (d.short || d.name).trim();
    if (d.name.length < 2) return say('Add the destination’s name.');
    if (!/^[a-z]{2,12}$/.test(d.key)) return say('The web address name needs 2 to 12 lowercase letters.');
    if (destBy(d.key)) return say('Another destination already uses that web address name.');
    if (S.content.destinations.some(x => x.name.toLowerCase() === d.name.toLowerCase())) return say('A destination with that name already exists.');
    d.seo.title = `Study in ${theName(d)} from Sri Lanka | edventure`; d.hero = null;
  }
  return true;
}

/* ---------- Home page, stories, FAQ, tools, contact, settings ---------- */
VIEWS.home = (tab = 'sections') => {
  edit('site', S.content.site);
  const s = ed.draft, tabs = HOME_TABS;
  const bodies = {
    sections: () => Object.entries(R.SECTION_NAMES).map(([id, name]) => `<section class="adm-card" aria-labelledby="sec-${id}"><h2 id="sec-${id}">${name}</h2>${'show' in s.sections[id] ? `<div class="adm-switch-row"><p><strong>Show this section</strong><span class="adm-reason">Off hides the section and the menu links to it.</span></p>${toggle(`sections.${id}.show`, `Show ${name}`)}</div>` : ''}<div class="adm-grid">
      ${field(`sections.${id}.eyebrow`, 'Small heading', {max: 40})}${field(`sections.${id}.heading`, 'Heading', {max: 90})}${field(`sections.${id}.accent`, 'Heading, coloured part', {max: 60, hint: 'Shown in the accent colour after the heading. Can be empty.'})}${field(`sections.${id}.lede`, 'Introduction', {area: true, rows: 3, max: 260, wide: true})}</div></section>`).join(''),
    paths: () => s.paths.map((p, i) => `<section class="adm-card" aria-labelledby="pt-${i}"><h2 id="pt-${i}">Tab ${i + 1}: ${esc(p.tab)}</h2><div class="adm-grid">
      ${field(`paths.${i}.tab`, 'Tab name', {max: 30})}${field(`paths.${i}.title`, 'Title', {max: 60})}${field(`paths.${i}.lead`, 'Introduction', {area: true, rows: 3, max: 240, wide: true})}
      ${p.decisions.map((x, j) => field(`paths.${i}.decisions.${j}.q`, `Decision ${j + 1}`, {max: 70}) + field(`paths.${i}.decisions.${j}.a`, `Decision ${j + 1}: answer`, {area: true, rows: 2, max: 200})).join('')}
      ${field(`paths.${i}.routes`, 'Routes to explore', {kind: 'csv', wide: true, hint: 'Separated by commas.'})}</div><p class="note">Its tools and background photo are fixed.</p></section>`).join(''),
    how: () => s.how.map((h, i) => `<section class="adm-card" aria-labelledby="hw-${i}"><h2 id="hw-${i}">Step ${i + 1}</h2><div class="adm-grid">${field(`how.${i}.title`, 'Title', {max: 40})}${field(`how.${i}.label`, 'Link text', {max: 40})}${field(`how.${i}.body`, 'Text', {area: true, rows: 3, max: 240, wide: true})}${field(`how.${i}.get`, 'You leave with', {max: 80, wide: true})}</div></section>`).join(''),
    parents: () => `<section class="adm-card" aria-labelledby="pa-t"><h2 id="pa-t">Questions parents ask first</h2><ol class="adm-list">${s.parents.map((p, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(p.q)}</h3>${listTools('parents', i, s.parents.length, 1)}</div><div class="adm-grid">
      ${field(`parents.${i}.q`, 'Question', {max: 80, wide: true})}${field(`parents.${i}.a`, 'Answer', {area: true, rows: 3, max: 300, wide: true})}
      ${field(`parents.${i}.action`, 'Its link opens', {options: [['#faq', 'The FAQ'], ['#book', 'Book a consultation'], ...TOOLS]})}${field(`parents.${i}.label`, 'Link text', {max: 40})}</div></li>`).join('')}</ol>${s.parents.length < 6 ? '<button type="button" class="button button-quiet" data-act="add" data-path="parents">Add a question</button>' : ''}</section>`,
    hero: () => { const sc = R.heroScenes(contentNow()); return `<section class="adm-card" aria-labelledby="ho-t"><h2 id="ho-t">Hero scenes, in order</h2><p class="note">The order follows the destination list. European countries are shown through the Europe scene. At most ${R.MAX_SCENES} scenes. ${sc.length > R.HERO_AUTO_FROM ? `With ${sc.length} scenes, the hero plays by itself: a new scene every few seconds, and visitors can pause it.` : `With ${R.HERO_AUTO_FROM} or fewer, the hero moves with the scroll; with more, it plays by itself.`}</p><ol class="adm-history">${sc.map((d, i) => `<li><span><b>${i + 1}. ${esc(d.hero.title)}</b><small>${esc(d.hero.cityLine)}</small></span><a class="text-link" href="#dest/${d.key}/hero">Edit scene <span aria-hidden="true">→</span></a></li>`).join('')}</ol><a class="button button-quiet" href="#destinations">Change the order</a></section>`; }
  };
  view = `home/${tab}`;
  return head('Home page', 'Home page', 'Section headings and text, the Starting point tabs, How it works and the questions for parents.')
    + help('home') + `<nav class="adm-tabs" aria-label="Parts of the home page">${tabs.map(([t, l]) => `<a class="pill" href="#home/${t}"${t === tab ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav><div id="ed-problems"></div>${(bodies[tab] || bodies.sections)()}${tab === 'hero' ? '' : actionBar()}`;
};
VIEWS.stories = () => {
  edit('stories', S.content.stories);
  const st = ed.draft, options = S.content.destinations.map(d => [d.key, d.name]);
  return head('Student stories', 'Student stories', 'Real stories only, in the student’s own words, each with the date they agreed to share it. Never invent, combine or polish a story.')
    + help('stories') + `<div id="ed-problems"></div><section class="adm-card" aria-labelledby="sm-t"><h2 id="sm-t">Sample stories</h2><p class="note">Five labelled samples preview the section while there is no real story. Switch them off before the site goes public; the first real story replaces them anyway.</p>${toggle('showSamples', 'Show sample stories')}</section>
    <section class="adm-card" aria-labelledby="rs-t"><h2 id="rs-t">Real stories</h2><p class="note">A photo is optional: the student’s own head-and-shoulders photo with the background removed, used with their permission. Never a generated face.</p>
    <ol class="adm-list">${st.real.map((s, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(s.name || 'New story')}</h3>${listTools('real', i, st.real.length)}</div><div class="adm-grid">
      ${field(`real.${i}.name`, 'Name, as the student agreed', {max: 50})}${field(`real.${i}.consent`, 'Date they agreed to share it', {type: 'date', hint: 'Required. A story without it is not shown.'})}
      ${field(`real.${i}.consentHow`, 'How they agreed', {max: 120, placeholder: 'Signed form, email…', hint: 'Kept for your records, never shown.'})}
      ${field(`real.${i}.from`, 'Home town', {max: 40})}${field(`real.${i}.city`, 'Study city', {max: 40})}${field(`real.${i}.country`, 'Destination', {options})}${field(`real.${i}.place`, 'Country, for a region such as Europe', {max: 40})}
      ${field(`real.${i}.course`, 'Course', {max: 80})}${field(`real.${i}.university`, 'University', {max: 80})}${field(`real.${i}.intake`, 'Intake', {max: 30, placeholder: 'September 2026'})}
      ${field(`real.${i}.quote`, 'Their own words', {area: true, rows: 5, max: 700, wide: true})}</div>
      <div class="adm-slots" style="margin-top:12px">${slot({title: 'Their photo (optional)', cutout: true, filled: !!s.photo, src: s.photo && asset(s.photo), upload: `data-kind="story-photo" data-key="${esc(s.country || 'uk')}" data-n="${esc(s.name || 'student')}" data-path="real.${i}.photo"`, removeBtn: s.photo ? `<button type="button" class="button button-quiet adm-small" data-clear="real.${i}.photo">Remove</button>` : ''})}</div></li>`).join('')}</ol>
    <button type="button" class="button button-quiet" data-act="add" data-path="real">Add a real story</button></section>
    <section class="adm-card" aria-labelledby="sa-t"><h2 id="sa-t">The sample stories</h2><p class="note">Labelled “Sample” on the page, first names only, no real university, no outcome claimed, initials instead of photos. They cannot be edited to look real.</p><ul class="adm-history">${st.samples.map(s => `<li><span><b>${esc(s.name)} · ${esc(s.city)}</b><small>${esc(s.course)} · ${esc(s.university)}</small></span></li>`).join('')}</ul></section>${actionBar()}`;
};
VIEWS.faq = () => {
  edit('faq', S.content.faq);
  return head('FAQ', 'Frequently asked questions', 'Straight answers. Where the rules belong to a government or a university, say so and link to the official page.')
    + help('faq') + `<div id="ed-problems"></div><section class="adm-card" aria-labelledby="fq-t"><h2 id="fq-t">Questions, in order</h2><ol class="adm-list">${ed.draft.map((f, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(f.q || 'New question')}</h3>${listTools('', i, ed.draft.length, 1)}</div><div class="adm-grid">${field(`${i}.q`, 'Question', {max: 120, wide: true})}${field(`${i}.a`, 'Answer', {kind: 'paras', area: true, rows: 6, wide: true, hint: 'Leave an empty line between paragraphs. Write a link as [link text](https://address).'})}</div></li>`).join('')}</ol>
    <button type="button" class="button button-quiet" data-act="add" data-path="">Add a question</button></section>${actionBar()}`;
};
VIEWS.tools = () => {
  edit('tools', S.content.tools);
  const t = ed.draft;
  return head('Planning tools', 'Planning tools', 'The names and descriptions of the six tools, the document checklist and the readiness check. How the tools calculate stays fixed.')
    + help('tools') + `<div id="ed-problems"></div><section class="adm-card" aria-labelledby="tl-t"><h2 id="tl-t">The tools</h2><ol class="adm-list">${t.tools.map((x, i) => `<li class="adm-item"><div class="adm-item-head"><h3>Tool ${i + 1}</h3></div><div class="adm-grid adm-pair">${field(`tools.${i}.title`, 'Name', {max: 40})}${field(`tools.${i}.desc`, 'Description', {max: 120})}</div></li>`).join('')}</ol></section>
    <section class="adm-card" aria-labelledby="ck-t"><h2 id="ck-t">Document checklist</h2><ol class="adm-list">${t.checklist.map((c, i) => `<li class="adm-item"><div class="adm-item-head"><h3>Item ${i + 1}</h3>${listTools('checklist', i, t.checklist.length, 3)}</div>${field(`checklist.${i}`, 'Item', {max: 80})}</li>`).join('')}</ol>${t.checklist.length < 14 ? '<button type="button" class="button button-quiet" data-act="add" data-path="checklist">Add an item</button>' : ''}</section>
    <section class="adm-card" aria-labelledby="rd-t"><h2 id="rd-t">Readiness check</h2><div class="adm-grid">${t.readiness.map((r, i) => field(`readiness.${i}`, `Area ${i + 1}`, {max: 60})).join('')}</div></section>${actionBar()}`;
};
VIEWS.contact = () => { view = 'inquiries/form'; history.replaceState(null, '', '#inquiries/form'); return VIEWS.inquiries('form'); };
VIEWS['site-settings'] = () => {
  edit('site', S.content.site);
  const s = ed.draft;
  return head('Settings', 'Settings', 'Search engines, the privacy notice and the list of official domains that visa and study links may use.')
    + help('site-settings') + `<div id="ed-problems"></div><section class="adm-card" aria-labelledby="seo-t"><h2 id="seo-t">Search engines</h2><div class="adm-grid">
      ${field('seo.title', 'Site title', {max: 70, wide: true})}${field('seo.description', 'Description', {area: true, rows: 3, max: 300, wide: true, hint: '{destinations} becomes the list of live destinations.'})}
      ${field('seo.domain', 'Web address', {placeholder: 'example.lk', hint: 'Without https://. Set once hosting is chosen; it turns on the sitemap.'})}</div></section>
    <section class="adm-card" aria-labelledby="pv-t"><h2 id="pv-t">Privacy notice</h2><p class="note">The page linked from the footer, the booking form and the cookie banner. It describes what the site actually does: what the form asks for, where requests go and which tracking tools you have set, so it changes by itself when those do. Add who people write to and how long you keep requests. <a class="text-link" href="${demo() ? 'preview.html?privacy' : previewBase() + 'privacy.html'}" target="_blank" rel="noopener">Open it <span aria-hidden="true">↗</span></a></p><div class="adm-grid">
      ${field('privacy.email', 'Email for questions about personal details', {type: 'email', placeholder: S.content.site.contact.email || 'privacy@your-domain.lk', hint: 'People write here to see, correct or delete their details. Empty: the booking form’s email.'})}
      ${field('privacy.phone', 'Phone (optional)', {max: 30})}
      ${field('privacy.address', 'Postal address (optional)', {max: 200, wide: true})}
      ${field('privacy.retentionMonths', 'Keep requests for (months)', {kind: 'number', type: 'number', min: 1, maxv: 120, hint: 'After the last contact, unless the person becomes your client. 24 is a common choice; check with an adviser.'})}
      ${field('privacy.updated', 'Last updated', {type: 'date', hint: 'Shown at the top of the page. Change it whenever you change how you use people’s details.'})}
      ${field('privacy.extra', 'Anything to add (optional)', {area: true, rows: 4, max: 1200, wide: true, hint: 'Shown under “Also”. A blank line starts a new paragraph.'})}</div></section>
    <section class="adm-card" aria-labelledby="od-t"><h2 id="od-t">Official domains</h2><p class="note">Visa, study permit and work-rights links must go to one of these (or a page under it). Add a domain only after checking it belongs to a government or the EU.</p>
      <ol class="adm-list">${s.officialDomains.map((o, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(o.domain || 'New domain')}</h3>${listTools('officialDomains', i, s.officialDomains.length, 1)}</div><div class="adm-grid">${field(`officialDomains.${i}.domain`, 'Domain', {placeholder: 'gov.ie'})}${field(`officialDomains.${i}.checkedBy`, 'Checked by', {max: 60})}${field(`officialDomains.${i}.checkedOn`, 'Checked on', {type: 'date'})}</div></li>`).join('')}</ol>
      <button type="button" class="button button-quiet" data-act="add" data-path="officialDomains">Add an official domain</button></section>${actionBar()}`;
};
/* ---------- Business details (decision 51) ----------
   site.json › business: contact, opening hours and holidays. The site shows each only once it is filled in; the admin
   online sends them to Google Business Profile (googleCard, functions/api/google/). */
VIEWS.business = () => {
  edit('site', S.content.site);
  const s = ed.draft;
  if (!s.business) s.business = R.business.blank();
  const b = s.business;
  while ((b.phones = b.phones || []).length < 2) b.phones.push('');
  b.hours = Object.assign(R.business.blank().hours, b.hours || {});
  b.holidays = b.holidays || [];
  const shown = R.business.hoursLines(b);
  return head('Business details', 'Business details', 'Your phone numbers, email, address, opening hours and holidays: shown on the website only once filled in, and sent to your Google Business Profile.')
    + help('business') + `<div id="ed-problems"></div>
    <section class="adm-card" aria-labelledby="bz-c"><h2 id="bz-c">Contact</h2><p class="note">Shown in Book a consultation and in the footer. Leave a field empty to keep it off the website.</p><div class="adm-grid">
      ${field('business.phones.0', 'Phone number', {type: 'tel', max: 30, placeholder: '077 123 4567'})}${field('business.phones.1', 'Second phone number (optional)', {type: 'tel', max: 30})}
      ${field('business.email', 'Email', {type: 'email', max: 120, placeholder: 'hello@your-domain.lk'})}
      ${field('business.address', 'Address', {max: 200, wide: true, placeholder: '12 Galle Road, Colombo 03'})}
      ${field('business.mapUrl', 'Map link (optional)', {type: 'url', max: 500, wide: true, placeholder: 'https://maps.app.goo.gl/…', hint: 'In Google Maps, find your office, press Share and copy the link. The address on the website then opens the map.'})}</div></section>
    <section class="adm-card" aria-labelledby="bz-h"><h2 id="bz-h">Opening hours</h2><p class="note">Leave both times empty on a day you are closed.${shown.length ? ` The footer shows: <strong>${esc(shown.join(', '))}</strong>.` : ''}</p>
      <div class="adm-grid adm-hours">${R.business.DAYS.map(([k, name]) => field(`business.hours.${k}.open`, `${name}: opens`, {type: 'time'}) + field(`business.hours.${k}.close`, `${name}: closes`, {type: 'time'})).join('')}</div>
      <button type="button" class="button button-quiet" data-copy-hours>Use Monday’s hours for Tuesday to Friday</button></section>
    <section class="adm-card" aria-labelledby="bz-o"><h2 id="bz-o">Holidays and special days</h2><p class="note">Days you are closed, or open for part of the day. The footer shows the next ones three weeks ahead.</p>
      ${b.holidays.length ? `<ol class="adm-list">${b.holidays.map((h, i) => `<li class="adm-item"><div class="adm-item-head"><h3>${esc(h.name || h.date || 'New day')}</h3>${listTools('business.holidays', i, b.holidays.length)}</div><div class="adm-grid">${field(`business.holidays.${i}.date`, 'Date', {type: 'date'})}${field(`business.holidays.${i}.name`, 'Name (optional)', {max: 60, placeholder: 'Vesak Poya'})}${field(`business.holidays.${i}.open`, 'Opens (empty: closed all day)', {type: 'time'})}${field(`business.holidays.${i}.close`, 'Closes', {type: 'time'})}</div></li>`).join('')}</ol>` : ''}
      ${b.holidays.length < 40 ? '<button type="button" class="button button-quiet" data-act="add" data-path="business.holidays">Add a holiday or special day</button>' : ''}</section>
    ${googleCard()}${actionBar()}`;
};
// Google Business Profile: on the admin online only (its functions keep the Google sign-in). Shown everywhere so the
// owner knows it exists; on a computer and in the demo it says where it works.
const GBP = {status: null, locations: null, busy: false};
function googleCard() {
  const intro = '<p class="note">Sends the phone numbers, opening hours, holidays and web address above to your Google Business Profile, so Google Search and Maps show the same. You can also bring them in from Google.</p>';
  let body;
  if (!online()) body = `<p class="note">This works on the admin online (your live site): connect your Google account once there, then press <strong>Send to Google</strong> after you publish. On a computer and in the demo it is shown only.</p>`;
  else if (!GBP.status) { body = '<p class="note">Checking…</p>'; call('GET', '/api/google').then(r => { GBP.status = r; }).catch(e => { GBP.status = {error: e.message}; }).finally(() => { if (view === 'business') render(true); }); }
  else if (GBP.status.error) body = `<p class="note">${esc(GBP.status.error)}</p>`;
  else if (!GBP.status.ready) body = `<p class="note">${esc(GBP.status.setup)}</p>`;
  else if (!GBP.status.connected) body = '<p><a class="button" href="/api/google/connect">Connect your Google account</a></p><p class="adm-hint">Google asks you to allow edventure to manage your Business Profile. Only this admin uses it.</p>';
  else if (!GBP.status.location) body = GBP.locations ? (GBP.locations.length ? `<fieldset class="adm-fieldset"><legend>Which location is this business?</legend>${GBP.locations.map((l, i) => `<label class="adm-radio"><input type="radio" name="gbp-loc" value="${i}"${i ? '' : ' checked'}> <span><strong>${esc(l.title)}</strong>${l.address ? `<small>${esc(l.address)}</small>` : ''}</span></label>`).join('')}</fieldset><p><button type="button" class="button" data-g="use">Use this location</button></p>` : '<p class="note">No Business Profile locations were found on this Google account.</p>')
    : `<p><button type="button" class="button" data-g="locations"${GBP.busy ? ' disabled' : ''}>Find my locations</button></p>`;
  else {
    const L = GBP.status.location, last = GBP.status.lastSync;
    body = `<p class="note">Linked to <strong>${esc(L.title || L.name)}</strong>.${last ? ` Last sent ${esc(fmtDate(last.at))}.` : ''}${ed && ed.dirty ? ' Save first: Google gets what is saved.' : ''}</p>
      <div class="adm-row"><button type="button" class="button" data-g="push"${GBP.busy || (ed && ed.dirty) ? ' disabled' : ''}>Send to Google</button><button type="button" class="button button-quiet" data-g="pull"${GBP.busy ? ' disabled' : ''}>Bring in from Google</button><button type="button" class="button button-quiet" data-g="change">Change location</button><button type="button" class="button button-quiet" data-g="disconnect">Disconnect</button></div>`;
  }
  return `<section class="adm-card" aria-labelledby="bz-g"><h2 id="bz-g">Google Business Profile</h2>${intro}${body}</section>`;
}
// Back from Google: say how it went, then tidy the address.
{
  const q = new URLSearchParams(location.search).get('google');
  if (q) {
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(() => toast({connected: 'Google account connected. Choose your location below.', expired: 'The Google sign-in took too long or was started elsewhere. Press Connect again.', refused: 'Google did not give access. Press Connect again and allow it.'}[q] || ''), 900);
  }
}
async function googleAction(act) {
  const site = S.content.site, domain = site.seo && site.seo.domain;
  GBP.busy = true; render(true);
  try {
    if (act === 'locations') GBP.locations = (await call('GET', '/api/google/locations')).locations || [];
    if (act === 'use') { const l = GBP.locations[+($('input[name="gbp-loc"]:checked') || {}).value || 0]; GBP.status.location = (await call('PUT', '/api/google/location', l)).location; ed.draft.business.google = {location: l.name, title: l.title}; ed.dirty = true; toast('Location linked. Save to keep it with your details.'); }
    if (act === 'change') { GBP.status.location = null; GBP.locations = null; }
    if (act === 'push') { const r = await call('POST', '/api/google/push', {business: site.business, website: domain ? `https://${domain}/` : ''}); GBP.status.lastSync = r.lastSync; toast('Sent to Google. Changes can take a few minutes to show on Search and Maps.'); }
    if (act === 'pull') {
      const g = (await call('GET', '/api/google/pull')).business, b = ed.draft.business;
      b.phones = g.phones; b.hours = g.hours; b.holidays = g.holidays.map((h, i) => ({...h, name: (b.holidays || []).find(x => x.date === h.date)?.name || ''})); if (g.address && !b.address) b.address = g.address;
      ed.dirty = true; toast('Brought in from Google. Check the details, then Save.');
    }
    if (act === 'disconnect') { if (await ask('Disconnect Google?', 'The admin forgets your Google sign-in. Your Business Profile stays as it is.', 'Disconnect')) { await call('POST', '/api/google/disconnect'); GBP.status = {...GBP.status, connected: false, location: null}; } }
  } catch (e) { toast(e.message); }
  GBP.busy = false; render(true);
}
/* ---------- Marketing and SEO (v1.22) ----------
   Tracking IDs, consent, verification codes and social profiles, in site.json › marketing. The build writes them
   into the page head (tools/site-build.js › headTags) and track.js runs them, only on the live web address. */
VIEWS.marketing = () => {
  edit('site', S.content.site);
  const s = ed.draft;
  if (!s.marketing) s.marketing = {consent: true, verify: {}, social: {}};
  const m = s.marketing, T = R.TRACKERS, domain = s.seo.domain;
  const id = (k, extra = '') => field(`marketing.${k}`, T[k].name, {placeholder: T[k].example, hint: extra});
  const on = R.tracking(m);
  return head('Marketing and SEO', 'Marketing and SEO', 'Measure visits and leads, verify your site with search engines, and link your social profiles.')
    + help('marketing') + `<div id="ed-problems"></div>
    <div class="adm-notice${domain ? ' is-ok' : ''}"><p>${domain ? `<strong>Tracking runs only on ${esc(domain)}</strong>, never in previews, the demo or on your computer.` : '<strong>Add your web address first</strong> (<a href="#site-settings">Settings › Search engines</a>). Until then no tracking runs anywhere, so you can fill this in safely.'} ${on ? 'Tags are set: they start after you publish.' : 'No tracking ID is set yet.'}</p></div>
    <section class="adm-card" aria-labelledby="mk-g"><h2 id="mk-g">${icon('marketing', 20)}Google</h2><p class="note">With Tag Manager you can manage every other tag there instead; then leave the IDs below it empty.</p><div class="adm-grid">
      ${id('gtm', 'From tagmanager.google.com. Receives the events listed at the end of this page.')}${id('ga4', 'From Google Analytics › Admin › Data streams.')}
      ${id('googleAds', 'From Google Ads › Goals › Conversions › Tag setup.')}${id('googleAdsLabel', 'Counts a lead each time a booking request is sent.')}
      ${field('marketing.verify.google', 'Search Console verification code', {placeholder: 'abc123…', hint: 'Search Console › Add property › HTML tag: the code inside content="…".'})}</div></section>
    <section class="adm-card" aria-labelledby="mk-s"><h2 id="mk-s">Social and other tools</h2><div class="adm-grid">
      ${id('metaPixel', 'Facebook and Instagram ads: Events Manager › Data sources.')}${field('marketing.verify.meta', 'Meta domain verification code', {hint: 'Business settings › Brand safety › Domains › Meta tag.'})}
      ${id('tiktokPixel', 'TikTok Ads Manager › Assets › Events.')}${id('linkedin', 'LinkedIn Campaign Manager › Analyze › Insight Tag.')}
      ${id('clarity', 'clarity.microsoft.com: free heatmaps and session recordings. Recordings hide what people type.')}
      ${field('marketing.verify.bing', 'Bing Webmaster Tools code', {hint: 'The code inside content="…" of the msvalidate.01 tag.'})}${field('marketing.verify.pinterest', 'Pinterest verification code', {hint: 'The code inside content="…" of the p:domain_verify tag.'})}</div></section>
    <section class="adm-card" aria-labelledby="mk-c"><h2 id="mk-c">Asking visitors first</h2><p class="note">The <a class="text-link" href="#site-settings">privacy notice</a> lists every tool you set here, by itself.</p>
      <div class="adm-switch-row"><p><strong>Ask before tracking</strong><span class="adm-reason">A small banner asks visitors to allow cookies for measuring visits and ads. Google tags wait in “consent mode” until they say yes; the other tools load only after a yes. Recommended.</span></p>${toggle('marketing.consent', 'Ask before tracking')}</div>
      <div class="adm-grid">${field('marketing.consentText', 'Banner text', {area: true, rows: 2, max: 240, wide: true, placeholder: 'We’d like to use cookies to see how visitors use this site and to measure our advertising. We never share your name or contact details with these tools.', hint: 'Leave empty for the usual text. A “Cookie settings” link in the footer lets visitors change their mind.'})}</div></section>
    <section class="adm-card" aria-labelledby="mk-p"><h2 id="mk-p">Social profiles</h2><p class="note">Search engines link these to your business (structured data). Full addresses, starting https://.</p><div class="adm-grid">
      ${Object.entries(R.SOCIAL).map(([k, h]) => field(`marketing.social.${k}`, {facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', tiktok: 'TikTok', x: 'X (Twitter)'}[k], {type: 'url', placeholder: `https://www.${h}/…`})).join('')}</div></section>
    <section class="adm-card" aria-labelledby="mk-e"><h2 id="mk-e">What is measured</h2><p class="note">These events reach Tag Manager (as edv_…) and the tools you set. None of them carries a name, phone number or email.</p>
      <ul class="adm-places adm-events">${[['page_view', 'Each page and destination page a visitor opens'], ['view_destination', 'A destination page, with its name: build audiences per destination'], ['book_click', 'A button that goes to the booking form, and where it was'], ['use_tool', 'A planning tool opened (budget, timeline and others)'], ['lead', 'A booking request actually sent: Google Ads conversion, Meta Lead, TikTok SubmitForm'], ['contact', 'A hand-over to WhatsApp or email']].map(([e, t]) => `<li><code>${e}</code>${t}</li>`).join('')}</ul></section>
    <section class="adm-card" aria-labelledby="mk-x"><h2 id="mk-x">Already working for search engines</h2><ul class="adm-list adm-plain">
      <li>Each destination has its own page address on your site (set on its Search tab), listed in the sitemap.</li>
      <li>Every page has its own title, description and share picture (from assets/og), and structured data for your business and its questions.</li>
      <li>Unknown addresses answer “Page not found”, and the admin is hidden from search engines.</li></ul></section>${actionBar()}`;
};

/* ---------- Inquiries: the inbox, where requests go, and the booking form ----------
   Requests from the website's booking form live on the host (online), in data/ (on a computer) or in this browser
   (the demo), never in the content files or git. tools/leads.js knows the connectors; secrets are saved on the host
   and the admin only learns that one is saved. */
const L = window.EdvLeads;
const INQ = {items: null, at: 0, loading: false, ready: true, setup: '', local: false, demo: false, detail: {}, settings: null, edit: null, dirty: false, status: 'all', q: ''};
const INQ_TABS = [['inbox', 'Inbox', 'inquiries'], ['forwarding', 'Where they go', 'plug'], ['form', 'Booking form', 'booking']];
const statusName = st => (L.STATUSES.find(x => x[0] === st) || [, st])[1];
const newCount = () => (INQ.items || []).filter(q => q.status === 'new').length;
async function loadInq() {
  try { const r = await call('GET', '/api/inquiries'); Object.assign(INQ, {items: r.items || [], ready: r.ready !== false, setup: r.setup || '', local: !!r.local, demo: !!r.demo, at: Date.now(), error: ''}); }
  catch (e) { INQ.items ||= []; INQ.at = Date.now(); INQ.error = e.message; }
}
// Refresh in the background when the list is older than maxAge, then draw again. After the first load, only the inbox
// and the overview are redrawn, only when something changed, and never while the owner is typing there.
function freshInq(maxAge = 20000) {
  if (INQ.loading || (INQ.items && Date.now() - INQ.at < maxAge)) return;
  INQ.loading = true;
  const first = !INQ.items, before = JSON.stringify(INQ.items);
  loadInq().finally(() => {
    INQ.loading = false;
    const top = view.split('/')[0], typing = document.activeElement?.matches?.('#view input, #view textarea, #view select');
    if (first ? ['inquiries', 'inquiry', 'overview'].includes(top) : (view === 'inquiries' || top === 'overview') && !typing && JSON.stringify(INQ.items) !== before) render(true);
    else renderNav();
  });
}
// New requests show up without reloading: when the inbox or overview opens, every minute while one is open, and when
// the owner comes back to this tab.
const inqWatched = () => view === 'inquiries' || view === 'overview';
setInterval(() => { if (!document.hidden && S && inqWatched()) freshInq(50000); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S) freshInq(inqWatched() ? 5000 : 60000); });
function ago(iso) {
  const ms = Date.now() - new Date(iso).getTime(), m = Math.round(ms / 60000), h = Math.round(ms / 3600000), d = Math.round(ms / 86400000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : h < 24 ? `${plural(h, 'hour')} ago` : d < 7 ? `${plural(d, 'day')} ago` : fmtDate(iso).replace(/,? \d{2}:\d{2}$/, '');
}
function inqRows() {
  const q = INQ.q.trim().toLowerCase();
  return (INQ.items || []).filter(x => (INQ.status === 'all' || x.status === INQ.status) && (!q || [x.name, x.phone, x.email, x.destinationName].some(v => String(v || '').toLowerCase().includes(q))));
}
function inqList() {
  const rows = inqRows();
  if (!INQ.items?.length) return `<div class="adm-card adm-empty-state"><p><strong>No inquiries yet.</strong></p><p class="note">${S.content.site.contact.collect ? 'Each request from the booking form appears here as it arrives.' : 'Switch on “Collect inquiries here” on the Booking form tab, then publish. Each request from the form then appears here.'}</p></div>`;
  if (!rows.length) return `<div class="adm-card adm-empty-state"><p><strong>No inquiry matches.</strong></p><p class="note"><button type="button" class="text-link" data-inq-clear>Show every inquiry</button></p></div>`;
  const sent = x => x.forwardFailed ? `<span class="adm-fwd is-bad">${icon('basics', 14)}Not sent to ${x.forwardFailed}</span>` : x.forwardOk ? `<span class="adm-fwd is-ok">${icon('check', 14)}Sent to ${x.forwardOk}</span>` : x.forwardDemo ? `<span class="adm-fwd">${icon('plug', 14)}Demo</span>` : '';
  return `<ul class="adm-inq-list">${rows.map(x => `<li class="adm-inq is-${esc(x.status)}"><a href="#inquiry/${esc(x.id)}">
      <span class="adm-inq-dot" aria-hidden="true"></span>
      <span class="adm-inq-main"><b>${esc(x.name)}</b><small>${esc(x.destinationName)}${x.level ? ` · ${esc(x.level)}` : ''}${x.start ? ` · ${esc(x.start)}` : ''}${x.parent ? ' · parent or guardian' : ''}</small></span>
      <span class="adm-inq-phone">${esc(x.phone)}</span>
      <span class="adm-inq-when">${esc(ago(x.receivedAt))}</span>
      <span class="adm-inq-status">${esc(statusName(x.status))}</span>${sent(x)}</a></li>`).join('')}</ul>`;
}
function inqTabs(tab) { return `<nav class="adm-tabs" aria-label="Parts of Inquiries">${INQ_TABS.map(([t, l, ic]) => `<a class="pill" href="#inquiries${t === 'inbox' ? '' : '/' + t}"${t === tab ? ' aria-current="page"' : ''}>${icon(ic, 16)}${l}</a>`).join('')}</nav>`; }
function inqWhere() {
  if (INQ.demo) return '<div class="adm-notice"><p><strong>Demo:</strong> send a request from the website in Preview (switch on “Collect inquiries here” on the Booking form tab first). It appears here. Nothing is sent anywhere from the demo: each connection shows what it would send.</p></div>';
  if (INQ.local) return '<div class="adm-notice"><p><strong>On this computer:</strong> requests sent from this computer’s preview of the site (http://localhost:8790/) appear here. Requests from visitors arrive in the online admin.</p></div>';
  if (!INQ.ready) return `<div class="adm-notice"><p><strong>One more step on the host.</strong> ${esc(INQ.setup)}</p></div>`;
  return '';
}
VIEWS.inquiries = (tab = 'inbox') => {
  freshInq();
  if (tab === 'forwarding') return inqForwarding();
  if (tab === 'form') return inqForm();
  const items = INQ.items || [], week = items.filter(x => Date.now() - new Date(x.receivedAt) < 7 * 86400000).length;
  const n = st => items.filter(x => x.status === st).length;
  const seg = [['all', `All <small>${items.length}</small>`], ...L.STATUSES.map(([v, l]) => [v, `${l} <small>${n(v)}</small>`])];
  return head('Inquiries', 'Inquiries', 'Consultation requests from the website’s booking form. Reply, keep track of each one, and send them on to your email, a spreadsheet or your CRM.', items.length ? `<button type="button" class="button button-quiet" data-inq-export>${icon('download', 18)}Download as a spreadsheet</button>` : '')
    + help('inquiries') + inqTabs('inbox') + inqWhere()
    + (!S.content.site.contact.collect && !INQ.demo ? `<div class="adm-notice"><p><strong>The booking form isn’t sending requests here yet.</strong> Switch on “Collect inquiries here” on the <a href="#inquiries/form">Booking form</a> tab, then publish.</p></div>` : '')
    + (INQ.error ? `<div class="adm-notice"><p>${esc(INQ.error)}</p></div>` : '')
    + (INQ.items === null ? '<p class="adm-loading" role="status">Loading the inquiries…</p>' : `<div class="adm-cards adm-inq-stats">
        <div class="adm-card adm-stat"><span class="note">New</span><b>${n('new')}</b><span class="note">waiting for a reply</span></div>
        <div class="adm-card adm-stat"><span class="note">This week</span><b>${week}</b><span class="note">in the last 7 days</span></div>
        <div class="adm-card adm-stat"><span class="note">All</span><b>${items.length}</b><span class="note">${plural(n('booked'), 'consultation')} booked</span></div></div>
      <div class="adm-filters"><div class="adm-seg" role="group" aria-label="Show by status">${seg.map(([v, l]) => `<button type="button" class="pill" aria-pressed="${INQ.status === v}" data-inq-filter="${v}">${l}</button>`).join('')}</div>
        <div class="adm-search">${icon('search', 18)}<label class="sr-only" for="inq-q">Find an inquiry</label><input id="inq-q" type="search" placeholder="Find a name, phone or destination" value="${esc(INQ.q)}" autocomplete="off"></div></div>
      <div id="inq-list">${inqList()}</div>`);
};
VIEWS.inquiry = id => {
  const q = INQ.detail[id];
  if (!q) {
    call('GET', `/api/inquiries/${encodeURIComponent(id)}`).then(r => { INQ.detail[id] = r; if (view === `inquiry/${id}`) render(); }).catch(e => { INQ.detail[id] = {missing: e.message}; if (view === `inquiry/${id}`) render(); });
    return head('Inquiries', 'Inquiry') + '<p class="adm-loading" role="status">Loading…</p>';
  }
  if (q.missing) return head('Inquiries', 'Inquiry not found', esc(q.missing), '<a class="button" href="#inquiries">Back to the inbox</a>');
  const wa = L.whatsappNumber(q.phone), on = L.CONNECTORS.filter(c => INQ.settings?.channels?.[c.id]?.on);
  if (!INQ.settings) call('GET', '/api/inquiries/settings').then(r => { INQ.settings = r; if (view === `inquiry/${id}`) render(true); }).catch(() => {});
  const row = (k, v) => v ? `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>` : '';
  const fwd = f => `<li class="${f.ok ? 'is-ok' : f.ok === false ? 'is-bad' : ''}"><span class="adm-fwd-mark" aria-hidden="true">${icon(f.ok ? 'check' : f.ok === false ? 'basics' : 'plug', 14)}</span><span><b>${esc(f.name || f.channel)}</b> · ${f.ok ? 'sent' : f.ok === false ? 'not sent' : 'demo'} · ${esc(fmtDate(f.at))}<pre class="adm-fwd-detail">${esc(f.detail || '')}</pre></span></li>`;
  return head('Inquiries', `${esc(q.name)} <span class="adm-status is-inq">${esc(statusName(q.status))}</span>`, `Received ${esc(fmtDate(q.receivedAt))}${q.page ? ` · sent from ${esc(q.page)}` : ''}`,
      `<a class="button" href="tel:${esc(q.phone.replace(/[^\d+]/g, ''))}">${icon('phone', 18)}Call</a><a class="button button-quiet" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">${icon('chat', 18)}WhatsApp</a>${q.email ? `<a class="button button-quiet" href="mailto:${esc(q.email)}?subject=${encodeURIComponent('Your edventure consultation')}">${icon('mail', 18)}Email</a>` : ''}`)
    + `<div class="adm-inq-detail">
      <section class="adm-card" aria-labelledby="iq-d"><h2 id="iq-d">The request</h2><dl class="adm-dl">${row('Phone', q.phone)}${row('Email', q.email)}${row('Destination', q.destinationName)}${row('Study level', q.level)}${row('Hoping to start', q.start)}${row('Requested by', q.parent ? 'A parent or guardian' : 'The student')}${row('Received', fmtDate(q.receivedAt))}</dl>
        <button type="button" class="button button-quiet adm-small" data-inq-copy>${icon('copy', 16)}Copy as text</button></section>
      <section class="adm-card" aria-labelledby="iq-s"><h2 id="iq-s">Where it’s up to</h2><div class="adm-months" role="group" aria-label="Status">${L.STATUSES.map(([v, l]) => `<button type="button" class="pill" aria-pressed="${q.status === v}" data-inq-status="${v}">${l}</button>`).join('')}</div>
        <div class="field" style="margin-top:16px"><label for="inq-notes">Notes</label><textarea id="inq-notes" rows="5" maxlength="4000" placeholder="Calls, what was discussed, next steps…">${esc(q.notes || '')}</textarea><p class="adm-hint" style="margin:6px 0 12px">Only you see notes.</p></div>
        <button type="button" class="button adm-small" data-inq-notes>Save notes</button></section>
      <section class="adm-card" aria-labelledby="iq-f"><h2 id="iq-f">Sent on to</h2>${q.forwards?.length ? `<ul class="adm-fwd-list">${q.forwards.map(fwd).join('')}</ul>` : `<p class="note">${on.length ? 'Not sent anywhere yet.' : 'No connection is switched on. Set them up on the <a href="#inquiries/forwarding">Where they go</a> tab.'}</p>`}
        ${on.length ? `<div class="adm-inline"><label class="sr-only" for="inq-to">Send it to</label><select id="inq-to">${on.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><button type="button" class="button button-quiet adm-small" data-inq-forward>Send it again</button></div>` : ''}</section>
      <section class="adm-card" aria-labelledby="iq-x"><h2 id="iq-x">Delete</h2><p class="note">Deleting removes this person’s details from the inbox for good. It does not remove them from your email or CRM.</p><button type="button" class="button button-quiet adm-small" data-inq-delete>${icon('trash', 16)}Delete this inquiry</button></section>
    </div>`;
};
function inqForwarding() {
  if (!INQ.edit) {
    call('GET', '/api/inquiries/settings').then(r => { INQ.settings = r; INQ.edit = clone(r); INQ.dirty = false; if (view === 'inquiries/forwarding') render(); }).catch(e => { INQ.edit = {error: e.message}; if (view === 'inquiries/forwarding') render(); });
    return head('Inquiries', 'Where inquiries go') + inqTabs('forwarding') + '<p class="adm-loading" role="status">Loading…</p>';
  }
  if (INQ.edit.error) return head('Inquiries', 'Where inquiries go') + inqTabs('forwarding') + `<div class="adm-notice"><p>${esc(INQ.edit.error)}</p></div>`;
  const groups = [['Get told and keep a list', ['email', 'sheets']], ['Add them to your CRM as leads', ['hubspot', 'zoho', 'salesforce', 'pipedrive', 'bitrix']], ['Anything else', ['webhook']]];
  const card = c => {
    const st = INQ.edit.channels[c.id], last = st.last;
    const fieldHtml = f => {
      const id = `cf-${c.id}-${f.key}`, v = st[f.key];
      if (f.secret && v && typeof v === 'object' && v.saved) return `<div class="field"><span>${esc(f.label)}</span><p class="adm-saved">${icon('check', 14)}Saved (${esc(v.hint)}) <button type="button" class="text-link" data-conn-replace="${c.id}:${f.key}">Replace</button></p></div>`;
      return `<div class="field"><label for="${id}">${esc(f.label)}</label><input id="${id}" type="${f.secret ? 'password' : 'text'}" autocomplete="off" spellcheck="false" data-conn-field="${c.id}:${f.key}" value="${esc(typeof v === 'string' ? v : '')}"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ''}>${f.help ? `<p class="adm-hint">${esc(f.help)}</p>` : ''}</div>`;
    };
    const lastLine = last ? `<p class="adm-conn-last ${last.ok ? 'is-ok' : last.ok === false ? 'is-bad' : ''}" role="status">${icon(last.ok ? 'check' : last.ok === false ? 'basics' : 'plug', 14)}<span>Test ${esc(fmtDate(last.at))}: ${last.ok ? 'worked.' : last.ok === false ? 'did not work.' : 'demo.'} <span class="adm-fwd-detail">${esc(last.detail || '')}</span></span></p>` : '';
    return `<section class="adm-card adm-conn${st.on ? ' is-on' : ''}" aria-labelledby="cn-${c.id}">
      <div class="adm-conn-head"><div><h3 id="cn-${c.id}">${esc(c.name)} <span class="adm-chip-kind">${esc(c.kind)}</span></h3><p class="note">${esc(c.what)}</p></div>${swBtn(`data-conn-on="${c.id}"`, !!st.on, `Send inquiries to ${c.name}`, '')}</div>
      <div class="adm-grid">${c.fields.map(fieldHtml).join('')}</div>
      <details class="adm-howto"${st.on && !c.fields.every(f => st[f.key] && (typeof st[f.key] !== 'object' || st[f.key].saved)) ? ' open' : ''}><summary>${icon('tip', 16)}How to set it up</summary><ol>${c.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${c.script ? `<pre class="adm-code" id="script-${c.id}">${esc(c.script)}</pre><button type="button" class="button button-quiet adm-small" data-copy="script-${c.id}">${icon('copy', 16)}Copy the script</button>` : ''}</details>
      <div class="adm-conn-foot"><button type="button" class="button button-quiet adm-small" data-conn-test="${c.id}">${icon('arrow', 16)}Send a test lead</button>${lastLine}</div></section>`;
  };
  const probs = (INQ.settings?.problems || []).map(([id, msg]) => `<li>${esc((L.CONNECTORS.find(c => c.id === id) || {}).name || id)}: ${esc(msg)}</li>`).join('');
  return head('Inquiries', 'Where inquiries go', 'Choose where each new request goes, as it arrives. Switch on as many as you like. These settings take effect straight away: they are not part of publishing.')
    + help('inq-forwarding') + inqTabs('forwarding') + inqWhere()
    + (probs ? `<div class="adm-notice"><p><strong>Switched on, but not ready yet:</strong></p><ul class="adm-changes">${probs}</ul></div>` : '')
    + groups.map(([t, ids]) => `<h2 class="adm-sub adm-conn-group">${t}</h2><div class="adm-conns">${ids.map(id => card(L.CONNECTORS.find(c => c.id === id))).join('')}</div>`).join('')
    + `<div class="adm-actionbar"><p class="adm-dirty${INQ.dirty ? ' is-dirty' : ''}" id="conn-dirty" role="status">${INQ.dirty ? 'Unsaved changes' : 'All connections saved'}</p><button type="button" class="button" data-conn-save>Save connections</button></div>`;
}
function inqForm() {
  edit('site', S.content.site);
  const c = ed.draft.contact;
  return head('Inquiries', 'The booking form', 'Where the website’s “Request my consultation” form sends each request. This changes the website, so publish afterwards.')
    + help('contact') + inqTabs('form') + `<div id="ed-problems"></div>
    <section class="adm-card" aria-labelledby="bf-c"><h2 id="bf-c">Collect inquiries here</h2><p class="note">Each request goes to your Inquiries inbox, and on to the places you chose on <a href="#inquiries/forwarding">Where they go</a>. The visitor is told it was sent.</p>
      <div class="adm-switch-row"><p class="adm-with-icon">${icon('inquiries', 20)}<span><strong>Collect inquiries here</strong><span class="adm-reason">${INQ.demo ? 'In the demo, requests from Preview arrive in the inbox.' : INQ.local ? 'On this computer, requests from its preview arrive in the inbox.' : INQ.ready ? 'The host is ready to keep them.' : 'The host needs one more step first: see the Inbox tab.'}</span></span></p>${toggle('contact.collect', 'Collect inquiries here')}</div></section>
    <section class="adm-card" aria-labelledby="bf-o"><h2 id="bf-o">If a request can’t be sent (optional)</h2><p class="note">${c.collect ? 'Used only if sending to the inbox fails. Without any of these, the visitor keeps a summary and is told nothing was sent.' : 'Without collection or any of these, the form gives the visitor a summary and says plainly that nothing was sent.'}</p><div class="adm-grid">
      ${field('contact.whatsapp', 'WhatsApp number', {placeholder: '94XXXXXXXXX', hint: 'International format, digits only. Opens WhatsApp with the request written out.'})}
      ${field('contact.email', 'Email address', {type: 'email', hint: 'Opens the visitor’s mail app with the request written out.'})}
      ${field('contact.endpoint', 'Form service address', {type: 'url', placeholder: 'https://', hint: 'A form service that accepts a JSON POST.'})}</div></section>${actionBar()}`;
}
async function saveConnections() {
  const out = {channels: {}};
  for (const c of L.CONNECTORS) {
    const st = INQ.edit.channels[c.id], o = {on: !!st.on, clear: st.clear || []};
    for (const f of c.fields) o[f.key] = st[f.key];
    out.channels[c.id] = o;
  }
  const r = await call('PUT', '/api/inquiries/settings', out);
  INQ.settings = r; INQ.edit = clone(r); INQ.dirty = false;
  return r;
}
function downloadText(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name;
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

/* ---------- Photos: every slot at a glance, and many photos at once ---------- */
// A destination's photo slots, in page order: its header landscape, At a glance, campus life, then the optional cut-out.
function photoSlots(d) {
  const eu = d.group === 'europe', g = d.glance || {}, locked = d.key === 'europe', out = [];
  if (eu) out.push({id: `page-${d.key}`, kind: 'page-header', title: 'Page header', optional: true, tab: 'photos', src: d.pageHeader && `assets/${d.pageHeader.file}-1600w.webp`, filled: !!d.pageHeader});
  else out.push({id: `scene-${d.key}`, kind: 'hero-landscape', title: 'Landscape', tab: 'hero', hero: true, locked, src: d.hero?.landscape && `assets/${d.hero.landscape.file}-1600w.webp`, filled: !!d.hero?.landscape});
  out.push({id: `dest-${d.key}-light`, kind: 'glance-light', title: 'At a glance, day', tab: 'photos', src: g.light?.small, filled: !!g.light});
  out.push({id: `dest-${d.key}-dark`, kind: 'glance-dark', title: 'At a glance, evening', tab: 'photos', src: g.dark?.small, filled: !!g.dark});
  // v1.22: the Student guide's background and For parents, both optional.
  for (const [part, word] of [['life', 'Student guide'], ['family', 'For parents']]) for (const t of ['light', 'dark'])
    out.push({id: `${part}-${d.key}-${t}`, kind: `${part}-${t}`, title: `${word}, ${t === 'light' ? 'day' : 'evening'}`, tab: 'photos', optional: true, src: d[part]?.[t]?.small, filled: !!d[part]?.[t]});
  // Decision 52: the Destinations menu photo, by day and at night, named as the owner's files are (menu-jp, menu-jp-night).
  for (const t of ['light', 'dark']) out.push({id: menuSlot(d, t), kind: `menu-${t}`, title: `Menu photo, ${t === 'light' ? 'day' : 'night'}`, tab: 'photos', optional: true, portrait: true, src: d.menu?.[t]?.small, filled: !!d.menu?.[t]});
  if (d.kind !== 'region') for (const n of [1, 2, 3]) { const has = d.gallery.some(x => x.n === n); out.push({id: `lf-${d.key}-${n}`, kind: 'gallery', n, title: n === 3 ? 'City life' : `Campus life ${n}`, tab: 'photos', src: has ? `assets/lf-${d.key}-${n}.webp` : '', filled: has}); }
  if (!eu) out.push({id: `students-${d.key}`, kind: 'hero-students', title: 'Hero cut-out', optional: true, cut: true, tab: 'hero', hero: true, locked, src: d.hero?.students && `assets/${d.hero.students.file}.webp`, filled: !!d.hero?.students});
  return out;
}
const counted = d => photoSlots(d).filter(x => !x.optional && !x.locked);
// Where a photo shows on the site, in a few words, for each slot.
function shownAt(d, sl) {
  if (sl.kind === 'hero-landscape') return 'Top of its page, and its home hero scene';
  if (sl.kind === 'page-header') return 'Top of its page';
  if (/^life-/.test(sl.kind)) return `Student guide on its page, in ${sl.kind.endsWith('light') ? 'light' : 'dark'} mode`;
  if (/^family-/.test(sl.kind)) return `For parents and guardians on its page, in ${sl.kind.endsWith('light') ? 'light' : 'dark'} mode`;
  if (/^menu-/.test(sl.kind)) return `The Destinations menu, when it points at ${theName(d)}, in ${sl.kind.endsWith('light') ? 'light' : 'dark'} mode`;
  if (sl.kind === 'glance-light') return 'At a glance, in light mode';
  if (sl.kind === 'glance-dark') return 'At a glance, in dark mode';
  if (sl.kind === 'hero-students') return 'Its home hero scene, in front of the landscape';
  if (sl.kind === 'hero-night') return 'Its home hero scene and the top of its page, in dark mode';
  if (sl.kind === 'page-night') return 'Top of its page, in dark mode';
  return sl.n === leadOf(d) ? `Campus life (large) and the phone menu${menuOwn(d) ? '' : ', the Destinations menu until its own photos are added'}${glanceOwn(d) ? '' : ', and At a glance until its own photos are added'}` : 'Campus life';
}
// The site uses a destination's own At a glance photos once both are supplied, and its own menu photos the same way.
const glanceOwn = d => !!(d.glance?.light && d.glance?.dark);
const menuOwn = d => !!(d.menu?.light && d.menu?.dark);
const menuSlot = (d, t) => `menu-${d.key}${t === 'dark' ? '-night' : ''}`;
// Which slots show in each place on the site (the page preview and the small maps beside each slot use this).
function zonesOf(d) {
  const k = d.key, eu = d.group === 'europe', lead = leadOf(d), big = lead || 1;
  const others = d.gallery.map(x => x.n).filter(n => n !== lead), rest = [1, 2, 3].filter(n => n !== big);
  const small = others.concat(rest.filter(n => !others.includes(n)));
  const header = eu ? [`page-${k}`] : [`scene-${k}`];
  return {header, glance: [`dest-${k}-light`, `dest-${k}-dark`, ...(glanceOwn(d) ? [] : lead ? [`lf-${k}-${lead}`] : header)],
    big: [`lf-${k}-${big}`], small1: [`lf-${k}-${small[0]}`], small2: [`lf-${k}-${small[1]}`], gallery: d.kind !== 'region',
    hero: eu ? null : [`scene-${k}`, `students-${k}`], menu: [menuSlot(d, 'light'), menuSlot(d, 'dark'), ...(menuOwn(d) ? [] : lead ? [`lf-${k}-${lead}`] : header)], lead, small,
    life: [`life-${k}-light`, `life-${k}-dark`], family: [`family-${k}-light`, `family-${k}-dark`]};
}
// A small map beside a slot: its page (left), its home hero scene (top right) and its menu card (bottom right), with
// the places this slot fills in colour. The words beside it say the same.
function whereMap(d, id, text) {
  const z = zonesOf(d), on = n => z[n] && z[n].includes(id) ? ' class="is-on"' : '';
  const box = (n, x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"${on(n)}/>`;
  const bar = (x, y, w, h = 2) => `<rect class="bar" x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`;
  return `<div class="adm-where"><svg viewBox="0 0 112 64" width="112" height="64" aria-hidden="true" focusable="false">
    <rect class="frame" x=".5" y=".5" width="45" height="63" rx="4"/>${box('header', 3, 3, 40, 13)}${bar(3, 20, 16)}${bar(3, 24, 11)}${box('glance', 22, 19, 21, 11)}
    ${box('life', 3, 32.5, 40, 6)}${z.gallery ? box('big', 3, 41, 23, 13) + box('small1', 28, 41, 15, 6) + box('small2', 28, 48, 15, 6) : ''}${box('family', 3, 56, 40, 5)}
    ${z.hero ? `<rect class="frame" x="54.5" y=".5" width="57" height="32" rx="4"/>${box('hero', 57, 3, 52, 27)}` : ''}
    <rect class="frame" x="54.5" y="40.5" width="57" height="15" rx="4"/>${box('menu', 57, 43, 13, 10)}${bar(73, 45, 30)}${bar(73, 49, 20)}
  </svg><span><strong>Shows:</strong> ${esc(text)}</span></div>`;
}
// The campus photo that leads: the widest framing (the smallest heads), as the site picks it.
const leadOf = d => (d.gallery.slice().sort((a, b) => a.head - b.head)[0] || {}).n || 0;
// A small drawing of the destination's page, its menu card and (outside Europe) its home hero scene, with each photo
// in its place. Empty places show the route lines the site shows instead. data-zone names the slots shown there.
function pageMini(d) {
  const eu = d.group === 'europe', k = d.key, g = d.glance || {}, europe = destBy('europe');
  const z = zonesOf(d), lead = z.lead;
  const landSrc = d.hero?.landscape ? `assets/${d.hero.landscape.file}-1600w.webp` : d.pageHeader ? `assets/${d.pageHeader.file}-1600w.webp` : eu && europe?.hero?.landscape ? `assets/${europe.hero.landscape.file}-1600w.webp` : '';
  const campus = n => n && d.gallery.some(x => x.n === n) ? `assets/lf-${k}-${n}.webp` : '';
  const glanceSrc = glanceOwn(d) ? g.light.small : campus(lead) || landSrc;
  const img = src => src ? `<img src="${esc(asset(src))}" alt="" loading="lazy">` : `<span class="mini-route" aria-hidden="true"></span>`;
  const zone = (ids, cls, inner, label) => `<div class="mini-zone ${cls}" data-zone="${ids.join(' ')}"><span class="mini-label">${esc(label)}</span>${inner}</div>`;
  const heroCut = d.hero?.students ? `<img class="mini-cut" src="${esc(asset(`assets/${d.hero.students.file}.webp`))}" alt="" loading="lazy">` : '';
  return `<div class="adm-mini" aria-label="Where ${esc(d.name)}’s photos appear on the site">
    <div class="mini-col"><p class="mini-h">Its page</p><div class="mini-page">
      ${zone(z.header, 'mini-header', `${img(landSrc)}<span class="mini-title">Study in ${esc(theName(d))}.</span>`, eu && !d.pageHeader ? 'Page header (Europe’s until added)' : eu ? 'Page header' : 'Landscape')}
      <div class="mini-glance"><div class="mini-copy" aria-hidden="true"><i></i><i></i><i></i></div>${zone(z.glance, 'mini-glance-photo', img(glanceSrc), glanceOwn(d) ? 'At a glance' : `At a glance (${lead ? 'lead campus photo' : 'landscape'} until added)`)}</div>
      <div class="mini-cards" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      ${zone(z.life, 'mini-band', img(d.life?.light?.small || ''), d.life ? 'Student guide' : 'Student guide (cards only until added)')}
      ${d.kind === 'region' ? '' : `<div class="mini-gallery">${zone(z.big, 'mini-big', img(campus(lead)), 'Campus life, large')}${zone(z.small1, '', img(campus(z.small[0])), 'Campus life')}${zone(z.small2, '', img(campus(z.small[1])), 'Campus life')}</div>`}
      ${zone(z.family, 'mini-band', img(d.family?.light?.small || ''), d.family ? 'For parents' : 'For parents (answers only until added)')}
    </div></div>
    <div class="mini-col">
      ${eu ? '' : `<p class="mini-h">Home page hero</p>${zone(z.hero, 'mini-hero', `${img(d.hero?.landscape ? landSrc : '')}${heroCut}<span class="mini-title">${esc(d.hero?.title || d.name)}</span>`, d.show.hero ? 'Hero scene' : 'Hero scene (Home hero is off)')}`}
      <p class="mini-h">Destinations menu</p><div class="mini-menu">${zone(z.menu, 'mini-thumb', img(menuOwn(d) ? d.menu.light.small : campus(lead) || landSrc), menuOwn(d) ? 'Menu photo' : `Menu picture (${lead ? 'lead campus photo' : 'landscape'} until added)`)}<b>${esc(d.name)}</b><small>${esc(d.menuQuestion)}</small></div>
    </div></div>`;
}
function photoStats() {
  let missing = 0, complete = 0;
  for (const d of S.content.destinations) { const c = counted(d), done = c.filter(x => x.filled).length; missing += c.length - done; if (done === c.length) complete++; }
  return {missing, complete};
}
function slotInfo(id) {
  for (const d of S.content.destinations) { const sl = photoSlots(d).find(x => x.id === id); if (sl) return {d, sl}; }
  return null;
}
// A slot named anywhere in a file name: "lf-us-1.png", "12-138 · lf-us-1.png" or "dest_de_light.PNG".
function slotFromName(name) {
  const n = name.toLowerCase().replace(/\.(png|jpe?g|webp)$/, '').replace(/[\s_]+/g, '-');
  for (const m of n.matchAll(/((?:lf-[a-z]{2,12}-[1-3])|scene-[a-z]{2,12}|(?:dest|life|family)-[a-z]{2,12}-(?:light|dark)|menu-[a-z]{2,12}(?:-night)?|students-[a-z]{2,12}|page-[a-z]{2,12})(?![a-z0-9])/g)) if (slotInfo(m[1])) return m[1];
  return '';
}
const bulk = {tray: [], busy: false, status: ''};
const PREV = new Set();   // destinations whose page preview is open on the Photos screen
const PF = {show: (() => { try { return sessionStorage.getItem('edv-admin-photo-filter') || 'all'; } catch { return 'all'; } })()};
const isImage = f => /^image\/(png|jpeg|webp)$/.test(f.type) || /\.(png|jpe?g|webp)$/i.test(f.name);
// Files dropped or chosen: named ones go to their slots, the rest wait in the tray.
async function bulkAdd(files) {
  if (bulk.busy) { toast('Wait for the photos being added to finish.'); return; }
  const list = [...files].filter(isImage), skipped = files.length - list.length, go = [], replacing = [];
  for (const file of list) {
    const id = slotFromName(file.name), info = id && slotInfo(id);
    const wait = note => bulk.tray.push({file, url: URL.createObjectURL(file), note});
    if (!info) wait('Its name doesn’t say which slot.');
    else if (info.sl.locked) wait(`${info.d.name}’s hero images are locked.`);
    else if (info.sl.hero && info.sl.filled) wait(`${id} already has a photo. Replace hero images on ${info.d.name}’s Hero scene tab.`);
    else { go.push({file, id}); if (info.sl.filled) replacing.push(id); }
  }
  let items = go;
  if (replacing.length && !await ask('Replace photos already there?', `${plural(replacing.length, 'photo')} would replace one already in place (${replacing.slice(0, 4).join(', ')}${replacing.length > 4 ? '…' : ''}). The old files stay in Version history. Replace them, or cancel to keep the current ones (the new photos then wait below).`, 'Replace them')) {
    for (const it of go.filter(x => replacing.includes(x.id))) bulk.tray.push({file: it.file, url: URL.createObjectURL(it.file), note: `${it.id} already has a photo.`});
    items = go.filter(x => !replacing.includes(x.id));
  }
  if (skipped) toast(`${plural(skipped, 'file')} skipped: only PNG, JPG and WebP photos.`);
  if (items.length) await bulkPlace(items); else { bulk.status = bulk.tray.length ? `${plural(bulk.tray.length, 'photo')} waiting below for a slot.` : bulk.status; render(); }
}
// Upload, check and measure each photo, one destination at a time, then save that destination as a draft.
async function bulkPlace(items) {
  bulk.busy = true;
  const byDest = new Map();
  for (const it of items) { const k = slotInfo(it.id).d.key; if (!byDest.has(k)) byDest.set(k, []); byDest.get(k).push(it); }
  const total = items.length, failed = [], saved = [];
  let i = 0, added = 0;
  const say = m => { bulk.status = m; const el = $('#bulk-status'); if (el) el.textContent = m; };
  for (const [key, list] of byDest) {
    const d = clone(destBy(key));
    let n = 0;
    for (const it of list) {
      i++; say(`Adding photo ${i} of ${total}: ${it.id}…`);
      const sl = photoSlots(d).find(x => x.id === it.id);
      try {
        const r = await call('POST', `/api/upload?kind=${sl.kind}&key=${encodeURIComponent(key)}&n=${sl.n || ''}`, undefined, it.file);
        S.assets = r.assets;
        await placePhoto(d, sl.kind, r, {bulk: true, label: `${i} of ${total} · ${it.id}`});
        n++;
        if (r.warnings?.length) failed.push(`${it.id}: ${r.warnings.join(' ')}`);
      } catch (e) { failed.push(`${it.id}: ${e.message}`); }
    }
    if (n) {
      try { take(await call('PUT', `/api/file?name=${encodeURIComponent(fileOf(d))}`, {data: d, base: S.hashes[fileOf(d)]})); added += n; saved.push(d.name); }
      catch (e) { failed.push(`${d.name}: not saved (${e.message})`); }
    }
  }
  bulk.busy = false;
  bulk.status = `${plural(added, 'photo')} added${saved.length ? ` to ${saved.length > 3 ? plural(saved.length, 'destination') : saved.join(', ')}` : ''}, saved as drafts.${added ? ' Their descriptions were filled in for you: check them on each destination’s Photos tab.' : ''}${failed.length ? ` Look at: ${failed.join(' · ')}` : ''}`;
  render();
  toast(added ? `${plural(added, 'photo')} added as drafts.` : 'No photo was added.');
}
VIEWS.photos = () => {
  const all = ordered(), st = photoStats();
  const done = d => { const c = counted(d); return [c.filter(x => x.filled).length, c.length]; };
  const shown = all.filter(d => { const [a, b] = done(d); return PF.show === 'all' || (PF.show === 'missing' ? a < b : a === b); });
  const tile = (d, sl) => `<li class="adm-tile${sl.filled ? ' is-filled' : ''}${sl.locked ? ' is-locked' : ''}" data-tile="${sl.id}">
      <div class="adm-thumb${sl.cut ? ' is-cutout' : ''}${sl.portrait ? ' is-portrait' : ''}">${sl.filled && sl.src ? `<img src="${esc(asset(sl.src))}" alt="" loading="lazy">` : `<span class="adm-empty">${sl.locked ? 'Locked' : 'Drop a photo'}</span>`}${sl.filled ? `<span class="adm-tile-dot" aria-hidden="true">${icon('check', 12)}</span>` : ''}</div>
      <b>${esc(sl.title)}${sl.optional ? ' <span class="adm-opt">optional</span>' : ''}</b><code>${sl.id}</code><span class="adm-tile-where">${esc(shownAt(d, sl))}</span>
      <span class="adm-tile-acts">${sl.locked ? '' : sl.filled ? `<a class="text-link" href="#dest/${d.key}/${sl.tab}">Open<span class="sr-only"> ${esc(d.name)} ${esc(sl.title)}</span></a>` : `<label class="button button-quiet adm-small adm-file">Add<span class="sr-only"> ${esc(d.name)} ${esc(sl.title)}</span><input type="file" accept="image/jpeg,image/png,image/webp" data-bulk-one="${sl.id}"></label>`}</span></li>`;
  const options = all.map(d => `<optgroup label="${esc(d.name)}">${photoSlots(d).filter(x => !x.locked && !(x.hero && x.filled)).map(x => `<option value="${x.id}">${esc(x.title)}${x.filled ? ' (replace)' : ''} · ${x.id}</option>`).join('')}</optgroup>`).join('');
  const tray = bulk.tray.length ? `<h3 class="adm-sub">Waiting for a slot</h3><ul class="adm-tray">${bulk.tray.map((t, i) => `<li><div class="adm-thumb"><img src="${t.url}" alt=""></div><span class="adm-tray-name">${esc(t.file.name)}</span><span class="adm-hint">${esc(t.note)}</span>
      <label class="sr-only" for="tray-${i}">Slot for ${esc(t.file.name)}</label><select id="tray-${i}" data-tray="${i}"><option value="">Choose its slot…</option>${options}</select>
      <span class="adm-tile-acts"><button type="button" class="button adm-small" data-tray-add="${i}">Add</button><button type="button" class="button button-quiet adm-small" data-tray-drop="${i}">Remove</button></span></li>`).join('')}</ul>` : '';
  const seg = [['all', `All <small>${all.length}</small>`], ['missing', `Missing photos <small>${all.length - st.complete}</small>`], ['complete', `Complete <small>${st.complete}</small>`]];
  return head('Photos', 'Photos', 'Every destination’s photos in one place. Add many at once, or one at a time. People are never shown larger than in the home hero, so you measure each photo with people as it goes in.')
    + help('photos')
    + `<section class="adm-card adm-bulk" aria-labelledby="bk-t"><h2 id="bk-t">${icon('photos', 22)}Add many photos at once</h2>
      <p class="note">Name each file after its slot, for example <code>lf-us-1.png</code>: the name is under each slot below. It then goes straight to its place. Photos with other names wait here for you to choose.</p>
      <div class="adm-drop${bulk.busy ? ' is-busy' : ''}" id="bulk-drop"><p><strong>Drop photos here</strong><br><span class="adm-hint">PNG, JPG or WebP. As many as you like.</span></p><label class="button adm-file">Choose photos<input type="file" id="bulk-pick" accept="image/jpeg,image/png,image/webp" multiple${bulk.busy ? ' disabled' : ''}></label></div>
      <p class="adm-bulk-status" id="bulk-status" role="status">${esc(bulk.status)}</p>${tray}</section>
    <div class="adm-filters"><div class="adm-seg" role="group" aria-label="Show">${seg.map(([v, l]) => `<button type="button" class="pill" aria-pressed="${PF.show === v}" data-photo-filter="${v}">${l}</button>`).join('')}</div><p class="note">${st.missing ? `${plural(st.missing, 'photo')} still to add across the site.` : 'Every slot has its photo.'}</p></div>
    <ul class="adm-sheet">${shown.map(d => { const [a, b] = done(d); return `<li class="adm-sheet-row${d.group === 'europe' ? ' is-child' : ''}"><div class="adm-sheet-name"><h3><a href="#dest/${d.key}/photos">${esc(d.name)}</a></h3><span class="adm-status is-${d.status}">${{live: 'Live', paused: 'Paused', draft: 'Draft'}[d.status]}</span><small class="${a === b ? 'is-done' : ''}">${a === b ? `${icon('check', 14)}All ${b} photos` : `${a} of ${b} photos`}</small><button type="button" class="adm-fold" data-mini="${d.key}" aria-expanded="${PREV.has(d.key)}">${icon('preview', 14)}${PREV.has(d.key) ? 'Hide where they go' : 'See where they go'}</button></div>${PREV.has(d.key) ? pageMini(d) : ''}<ul class="adm-tiles">${photoSlots(d).map(sl => tile(d, sl)).join('')}</ul></li>`; }).join('') || '<li class="adm-empty-state"><p class="note">No destination matches.</p></li>'}</ul>
    <section class="adm-card" aria-labelledby="sp-t"><h2 id="sp-t">Section background photos</h2><p class="note">The home page’s section photos (Why edventure, Starting point, Student stories, For parents, Book a consultation) are not replaceable here yet. Ask Claude Code to install new ones, so each keeps its composition and fades.</p></section>`;
};
VIEWS.preview = (width = '1280') => {
  const sizes = [['1280', 'Laptop'], ['820', 'Tablet'], ['390', 'Phone']];
  view = `preview/${width}`;
  return head('Preview', 'Preview your drafts', online() ? 'This is the site with your drafts. It updates a minute or two after each save.' : 'This is the site as it will look once you publish, drafts included.', `<a class="button button-quiet" href="${previewBase()}" target="_blank" rel="noopener">Open in a new tab <span aria-hidden="true">↗</span></a>`)
    + help('preview') + (online() && !MODE.previewUrl ? '<div class="adm-notice"><p>The drafts preview address is not set on the host yet (PREVIEW_URL), so this shows the live site.</p></div>' : '')
    + `<nav class="adm-tabs" aria-label="Screen size">${sizes.map(([w, l]) => `<a class="pill" href="#preview/${w}"${w === width ? ' aria-current="page"' : ''}>${l}</a>`).join('')}${online() ? '' : '<button type="button" class="pill" data-preview-theme>Switch the preview’s theme</button>'}</nav>
    <div class="adm-preview" id="pv"><iframe id="pv-frame" title="Site preview" src="${previewBase()}" width="${width}" height="${width === '390' ? 844 : 900}"></iframe></div>`;
};
VIEWS.publish = () => {
  const errors = S.issues.filter(i => i.level !== 'warning'), warnings = S.issues.filter(i => i.level === 'warning' && !i.beforeLive && !i.toCheck);
  const later = S.issues.filter(i => i.beforeLive), laterNames = [...new Set(later.map(i => i.item))];
  const checkNames = [...new Set(S.issues.filter(i => i.toCheck).map(i => i.item))];
  const n = S.changes.length;
  setTimeout(loadHistory, 0);
  return head('Publish', 'Publish and history', 'Publishing makes your drafts the live site. Every published version is kept, and any one can be put back.')
    + help('publish') + `<section class="adm-card" aria-labelledby="ch-t"><h2 id="ch-t">${n ? `${plural(n, 'change')} ready` : 'Nothing new to publish'}</h2>${n ? `<ul class="adm-changes">${S.changes.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : '<p class="note">Everything is published.</p>'}
      ${errors.length ? `<div class="adm-notice"><p><strong>${plural(errors.length, 'problem')} to fix first.</strong> Each one links to its field.</p></div>${problemList(errors)}` : ''}
      ${warnings.length ? `<details><summary class="text-link">${plural(warnings.length, 'thing')} worth a look (not blocking)</summary>${problemList(warnings)}</details>` : ''}
      ${checkNames.length ? `<details><summary class="text-link">${plural(checkNames.length, 'destination')} with links or facts to check before the site goes public (not blocking)</summary><p class="note">Research found these. Open each one’s checklist to confirm them.</p><ul class="adm-places">${checkNames.map(nm => { const dd = S.content.destinations.find(x => x.name === nm); return dd ? `<li><a href="#dest/${dd.key}/checklist">${esc(nm)}</a></li>` : ''; }).join('')}</ul></details>` : ''}
      ${later.length ? `<details><summary class="text-link">${plural(laterNames.length, 'hidden destination')} with things to do before going live (not blocking)</summary><p class="note">Drafts and paused destinations don’t block publishing. Each one’s checklist shows what it still needs.</p><ul class="adm-places">${laterNames.map(nm => { const dd = S.content.destinations.find(x => x.name === nm); return dd ? `<li><a href="#dest/${dd.key}/checklist">${esc(nm)}</a></li>` : ''; }).join('')}</ul></details>` : ''}
      ${S.git ? `<div class="field" style="margin-top:16px"><label for="pub-sum">Summary for the version history</label><input id="pub-sum" value="${esc(S.changes[0] || '')}" maxlength="72"></div>
      <div class="actions" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:16px"><a class="button button-quiet" href="#preview">Preview first</a><button type="button" class="button" data-publish${!n || errors.length ? ' aria-disabled="true"' : ''}>Publish</button>${n ? '<button type="button" class="button button-quiet" data-discard>Throw away unpublished drafts</button>' : ''}</div>` : '<p class="note">Publishing and history need git on this computer.</p>'}
      <p class="note" style="margin-top:12px">${demo() ? 'In this demo, publishing saves a version in this browser. The real website does not change.' : online() ? 'Publishing updates the live website; the host shows it a minute or two later.' : 'On this computer, publishing saves a version in the project’s history. The online admin publishes to the live website.'}</p></section>
    <section class="adm-card" aria-labelledby="hi-t"><h2 id="hi-t">Version history</h2><p class="note">“Put this version back” makes a draft with that version’s content; publish it to make it live.</p><div id="history"><p class="note">Loading…</p></div></section>`;
};
async function loadHistory() {
  const box = $('#history'); if (!box) return;
  try {
    const {versions, note} = await call('GET', '/api/history');
    box.innerHTML = versions.length ? `<ol class="adm-history">${versions.map((v, i) => `<li><span><b>${esc(v.subject.replace(/^Content: /, ''))}</b><small>${fmtDate(v.date)} · ${esc(v.author)}${i === 0 ? ' · current' : ''}</small></span>${i ? `<button type="button" class="button button-quiet adm-small" data-restore="${esc(v.hash)}">Put this version back</button>` : ''}</li>`).join('')}</ol>` : `<p class="note">${esc(note || 'No versions yet.')}</p>`;
  } catch (e) { box.innerHTML = `<p class="note">${esc(e.message)}</p>`; }
}

/* ---------- Events ---------- */
const view$ = $('#view');
view$.addEventListener('input', e => {
  if (e.target.id === 'dest-q') { DF.q = e.target.value; saveDF(); $('#dest-list').innerHTML = destTable(); return; }
  if (e.target.id === 'inq-q') { INQ.q = e.target.value; $('#inq-list').innerHTML = inqList(); return; }
  if (e.target.dataset.connField) {
    const [id, k] = e.target.dataset.connField.split(':'); INQ.edit.channels[id][k] = e.target.value; INQ.dirty = true;
    const dd = $('#conn-dirty'); if (dd) { dd.textContent = 'Unsaved changes'; dd.classList.add('is-dirty'); }
    return;
  }
  const el = e.target.closest('[data-bind]'); if (!el || !ed || el.readOnly) return;
  const kind = el.dataset.kind, raw = el.value;
  const val = kind === 'number' ? (raw === '' ? 0 : Number(raw)) : kind === 'csv' ? raw.split(',').map(x => x.trim()).filter(Boolean)
    : kind === 'paras' ? raw.split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean) : kind === 'lines' ? raw.split('\n').map(x => x.trim()).filter(Boolean) : raw;
  setAt(ed.draft, el.dataset.bind, val);
  if (ed.file === 'wizard' && el.dataset.bind === 'name' && !ed.keyTouched) {
    const k = raw.toLowerCase().replace(/[^a-z]/g, '').slice(0, 12); ed.draft.key = k; const kf = $('[data-bind="key"]'); if (kf) kf.value = k;
  }
  if (ed.file === 'wizard' && el.dataset.bind === 'key') ed.keyTouched = true;
  const counter = $(`[data-count-for="${el.id}"]`); if (counter) counter.textContent = `${raw.length}/${el.dataset.max}`;
  if (ed.file !== 'wizard') markDirty();
  scheduleCheck();
});
view$.addEventListener('change', e => {
  if (e.target.id === 'bulk-pick') { const fs = [...e.target.files]; e.target.value = ''; bulkAdd(fs); return; }
  if (e.target.dataset.bulkOne) { const f = e.target.files[0], id = e.target.dataset.bulkOne; e.target.value = ''; if (f && !bulk.busy) bulkPlace([{file: f, id}]); return; }
  const f = e.target.closest('input[type=file][data-kind]'); if (f) { upload(f); return; }
  const el = e.target.closest('select[data-bind]');
  if (el && ed) { setAt(ed.draft, el.dataset.bind, el.value); if (ed.file !== 'wizard') markDirty(); render(true); }
});
view$.addEventListener('click', async e => {
  const t = e.target.closest('button, a'); if (!t) return;
  const d = ed?.draft;
  if (t.matches('[aria-disabled=true]')) { e.preventDefault(); const why = t.getAttribute('aria-describedby'); if (why) toast($('#' + why)?.textContent || ''); return; }
  if (t.dataset.filter) { DF[t.dataset.filter] = t.dataset.value; saveDF(); render(true); return; }
  if (t.dataset.inqFilter) { INQ.status = t.dataset.inqFilter; render(true); return; }
  if (t.hasAttribute('data-inq-clear')) { INQ.status = 'all'; INQ.q = ''; render(); return; }
  if (t.hasAttribute('data-inq-export')) {
    try { const r = await call('GET', '/api/inquiries/export'); downloadText(`edventure-inquiries-${S.today}.csv`, '\ufeff' + r.csv, 'text/csv'); toast('Spreadsheet downloaded.'); } catch (err) { toast(err.message); }
    return;
  }
  const inqId = view.startsWith('inquiry/') ? view.slice(8) : '';
  if (inqId && t.dataset.inqStatus) {
    try { INQ.detail[inqId] = await call('PATCH', `/api/inquiries/${inqId}`, {status: t.dataset.inqStatus}); const it = (INQ.items || []).find(x => x.id === inqId); if (it) it.status = t.dataset.inqStatus; render(true); toast(`Marked “${statusName(t.dataset.inqStatus)}”.`); } catch (err) { toast(err.message); }
    return;
  }
  if (inqId && t.hasAttribute('data-inq-notes')) {
    try { INQ.detail[inqId] = await call('PATCH', `/api/inquiries/${inqId}`, {notes: $('#inq-notes').value}); toast('Notes saved.'); } catch (err) { toast(err.message); }
    return;
  }
  if (inqId && t.hasAttribute('data-inq-forward')) {
    const ch = $('#inq-to').value; toast('Sending…');
    try { INQ.detail[inqId] = await call('POST', `/api/inquiries/${inqId}/forward`, {channel: ch}); render(true); const f = INQ.detail[inqId].forwards.find(x => x.channel === ch); toast(f?.ok ? 'Sent.' : f?.ok === false ? 'It did not send: see below.' : 'Demo: see what would be sent below.'); } catch (err) { toast(err.message); }
    return;
  }
  if (inqId && t.hasAttribute('data-inq-copy')) {
    try { await navigator.clipboard.writeText(L.summary(INQ.detail[inqId])); toast('Copied.'); } catch { toast('Copying isn’t allowed here. Select the details and copy them.'); }
    return;
  }
  if (inqId && t.hasAttribute('data-inq-delete')) {
    const q = INQ.detail[inqId];
    if (!await ask('Delete this inquiry?', `${q.name}’s request is removed from the inbox for good. Copies in your email or CRM stay.`, 'Delete it')) return;
    try { await call('DELETE', `/api/inquiries/${inqId}`); delete INQ.detail[inqId]; INQ.items = (INQ.items || []).filter(x => x.id !== inqId); location.hash = '#inquiries'; toast('Inquiry deleted.'); } catch (err) { toast(err.message); }
    return;
  }
  if (t.dataset.g) { googleAction(t.dataset.g); return; }
  if (t.hasAttribute('data-copy-hours')) { const h = ed.draft.business.hours; for (const k of ['tue', 'wed', 'thu', 'fri']) h[k] = {...h.mon}; markDirty(); render(true); toast('Monday’s hours copied to Tuesday to Friday.'); return; }
  if (t.dataset.connOn) { const st = INQ.edit.channels[t.dataset.connOn]; st.on = !st.on; INQ.dirty = true; render(true); return; }
  if (t.dataset.connReplace) { const [id, k] = t.dataset.connReplace.split(':'); INQ.edit.channels[id][k] = ''; INQ.dirty = true; render(true); $(`#cf-${id}-${k}`)?.focus(); return; }
  if (t.hasAttribute('data-conn-save')) { try { await saveConnections(); render(true); toast('Connections saved.'); } catch (err) { toast(err.message); } return; }
  if (t.dataset.connTest) {
    try {
      if (INQ.dirty) await saveConnections();
      toast('Sending a test lead…');
      const r = await call('POST', '/api/inquiries/test', {channel: t.dataset.connTest});
      INQ.edit.channels[t.dataset.connTest].last = r; render(true);
      toast(r.ok ? 'The test lead was sent.' : r.ok === false ? 'The test lead did not send: see the card.' : 'Demo: see what would be sent on the card.');
    } catch (err) { toast(err.message); }
    return;
  }
  if (t.dataset.copy) { try { await navigator.clipboard.writeText($('#' + t.dataset.copy).textContent); toast('Copied.'); } catch { toast('Copying isn’t allowed here. Select the text and copy it.'); } return; }
  if (t.dataset.mini) { const k = t.dataset.mini; if (PREV.has(k)) PREV.delete(k); else PREV.add(k); render(true); return; }
  if (t.dataset.photoFilter) { PF.show = t.dataset.photoFilter; store.set('edv-admin-photo-filter', PF.show, true); render(true); return; }
  if (t.dataset.trayAdd != null && t.dataset.trayAdd !== '') {
    const i = +t.dataset.trayAdd, item = bulk.tray[i], id = $(`[data-tray="${i}"]`)?.value;
    if (!id) { toast('Choose its slot first.'); $(`[data-tray="${i}"]`)?.focus(); return; }
    const info = slotInfo(id);
    if (info.sl.filled && !await ask('Replace the photo there?', `${id} already has a photo. The old file stays in Version history.`, 'Replace it')) return;
    bulk.tray.splice(i, 1); URL.revokeObjectURL(item.url); await bulkPlace([{file: item.file, id}]); return;
  }
  if (t.dataset.trayDrop != null && t.dataset.trayDrop !== '') { const [item] = bulk.tray.splice(+t.dataset.trayDrop, 1); URL.revokeObjectURL(item.url); render(); return; }
  if (t.hasAttribute('data-eu-toggle')) { DF.euOpen = !DF.euOpen; saveDF(); $('#dest-list').innerHTML = destTable(); $('[data-eu-toggle]')?.focus(); return; }
  if (t.hasAttribute('data-filter-clear')) { Object.assign(DF, {status: 'all', region: 'all', q: ''}); saveDF(); render(); $('#dest-q')?.focus(); return; }
  if (t.dataset.golive && ed) {
    d.status = t.dataset.golive; markDirty(); await save();
    toast(d.status === 'live' ? `${d.name} is live in your drafts. Publish to show it to visitors.` : `${d.name} is paused in your drafts. Publish to hide it from visitors.`);
    return;
  }
  if (t.dataset.switch && ed) {
    const p = t.dataset.switch, cur = getAt(d, p);
    if (p === 'article') d.article = d.article ? '' : 'the';
    else if (p.startsWith('show.')) { const note = applySwitch(d, p.slice(5), !cur); if (note) toast(note); }
    else setAt(d, p, !cur);
    if (ed.file !== 'wizard') markDirty();
    render(true); return;
  }
  if (t.dataset.monthPath && ed) {
    const arr = getAt(d, t.dataset.monthPath) || [], m = +t.dataset.month;
    setAt(d, t.dataset.monthPath, arr.includes(m) ? arr.filter(x => x !== m) : [...arr, m].sort((a, b) => a - b));
    if (ed.file !== 'wizard') markDirty(); render(true); return;
  }
  if (t.dataset.status && ed) { d.status = t.dataset.status; markDirty(); render(true); return; }
  if (t.hasAttribute('data-european') && ed) { d.group = d.group === 'europe' ? 'standalone' : 'europe'; if (d.group === 'europe') { d.show.hero = false; d.hero = null; } if (ed.file !== 'wizard') markDirty(); render(true); return; }
  if (t.dataset.today && ed) { setAt(d, t.dataset.today, S.today); markDirty(); render(true); toast('Marked as checked today.'); return; }
  if (t.dataset.clear && ed) { setAt(d, t.dataset.clear, ''); markDirty(); render(true); return; }
  if (t.dataset.act && ed) {
    const p = t.dataset.path;
    if (p && t.dataset.act === 'add' && !getAt(d, p)) setAt(d, p, []);
    const arr = p ? getAt(d, p) : d, i = +t.dataset.i;
    if (t.dataset.act === 'add') arr.push(blankItem(p));
    if (t.dataset.act === 'remove') { if (!await ask('Remove this item?', 'You can bring it back with “Undo unsaved changes” until you save.', 'Remove')) return; arr.splice(i, 1); }
    if (t.dataset.act === 'up' && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (t.dataset.act === 'down' && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    markDirty(); render(true); return;
  }
  if (t.hasAttribute('data-save')) { save(); return; }
  if (t.hasAttribute('data-revert') && ed) { ed = null; render(); toast('Unsaved changes undone.'); return; }
  if (t.dataset.measure && ed) { remeasure(t.dataset.measure); return; }
  if (t.dataset.removePhoto && ed) {
    const k = t.dataset.removePhoto;
    for (const part of ['glance', 'life', 'family', 'menu']) if (k.startsWith(part + '-')) { d[part][k.split('-')[1]] = null; if (!d[part].light && !d[part].dark) d[part] = null; }
    if (k.startsWith('gallery-')) d.gallery = d.gallery.filter(g => g.n !== +k.split('-')[1]);
    if (k === 'page-header') d.pageHeader = null;
    markDirty(); render(true); toast('Photo removed from this draft. Its file stays in the project.'); return;
  }
  if (t.hasAttribute('data-remove') && ed) {
    const ok = await confirmTyped(`Remove ${d.name} for good?`, 'Its content is deleted from the drafts. Published versions stay in Version history.', d.name, 'Remove');
    if (!ok) return;
    try { take(await call('DELETE', `/api/file?name=${encodeURIComponent(ed.file)}&confirm=${encodeURIComponent(d.name)}`)); ed = null; location.hash = '#destinations'; toast(`${d.name} removed.`); } catch (err) { toast(err.message); }
    return;
  }
  // Destination list: switches, live and order save straight away.
  if (t.dataset.destSwitch || t.hasAttribute('data-dest-live')) {
    const dd = clone(destBy(t.dataset.key)); let note = '';
    if (t.hasAttribute('data-dest-live') && dd.status !== 'live' && !checklist(dd).ready) {
      const choice = await goLiveDialog(dd);
      if (choice !== 'anyway') return;
      note = `${dd.name} is live in your drafts. Finish its checklist before you publish.`;
    }
    if (t.hasAttribute('data-dest-live')) { dd.status = dd.status === 'live' ? 'paused' : 'live'; note ||= dd.status === 'live' ? `${dd.name} is live in your drafts. Publish to show it to visitors.` : `${dd.name} is paused in your drafts. Publish to hide it from visitors.`; }
    else note = applySwitch(dd, t.dataset.destSwitch, !dd.show[t.dataset.destSwitch]);
    await saveDest(dd, note); return;
  }
  if (t.dataset.move) { await move(t.dataset.key, +t.dataset.move); return; }
  if (t.dataset.wiz) { if (+t.dataset.wiz > 0 && !wizardStepOk()) return; wiz.step += +t.dataset.wiz; render(); $('#wz-t')?.focus(); return; }
  if (t.hasAttribute('data-wiz-create')) { createDest(); return; }
  if (t.hasAttribute('data-publish')) { publish(); return; }
  if (t.hasAttribute('data-discard')) {
    if (!await ask('Throw away the drafts?', 'Every unpublished draft goes. The live site stays as it is, and new photo files stay in the project.', 'Throw away drafts')) return;
    try { take(await call('POST', '/api/discard')); ed = null; render(); toast('Drafts thrown away.'); } catch (err) { toast(err.message); }
    return;
  }
  if (t.dataset.restore) {
    if (!await ask('Put this version back?', 'It becomes your draft, replacing the current drafts. Publish it to make it live.', 'Put this version back')) return;
    try { take(await call('POST', '/api/restore', {hash: t.dataset.restore})); ed = null; render(); toast('That version is back as a draft. Preview it, then publish.'); } catch (err) { toast(err.message); }
    return;
  }
  if (t.hasAttribute('data-preview-theme')) {
    const f = $('#pv-frame'); try { const w = f.contentWindow; const cur = w.document.documentElement.dataset.theme; w.localStorage.setItem('evtheme', cur === 'dark' ? 'light' : 'dark'); w.location.reload(); } catch {}
  }
});
// Remember whether each screen's help is open or closed.
view$.addEventListener('toggle', e => { const h = e.target; if (h.matches?.('details[data-help]')) store.set('edv-admin-help-' + h.dataset.help, h.open ? 'open' : 'closed'); }, true);
view$.addEventListener('focusin', e => { if (ed && ed.file === 'wizard' && e.target.matches?.('[data-bind="key"]')) ed.keyTouched = true; });
function blankItem(p) {
  if (p === 'official') return {label: '', url: 'https://', kind: 'visa', checkedOn: ''};
  if (p === 'parents') return {q: '', a: '', action: '#book', label: 'Book a consultation'};
  if (p === 'real') return {name: '', from: '', city: '', country: (S.content.destinations[0] || {}).key || 'uk', place: '', course: '', university: '', intake: '', quote: '', consent: '', consentHow: '', photo: ''};
  if (p === 'checklist') return '';
  if (p === 'officialDomains') return {domain: '', checkedBy: '', checkedOn: S.today};
  if (p === 'guide.faq') return {q: '', a: ''};
  if (p === 'business.holidays') return {date: '', name: '', open: '', close: ''};
  return {q: '', a: ['']};
}
async function remeasure(which) {
  const d = ed.draft;
  if (which === 'students') { const C = d.hero.students; const s = await measure({src: asset(`assets/${C.file}-1536w.webp`), w: C.w, h: C.h, basis: 'width', start: [0.03, 0.28], guide: `The hero standard is ${(R.HEAD_K * 100).toFixed(1)}% of the width.`}); if (s != null) C.headShare = s; }
  else if (which.startsWith('family-')) { const g = d.family[which.split('-')[1]]; const s = await measure({src: asset(g.src), w: g.w, h: g.h, basis: 'height', start: [0.3, 0.46], guide: '14 to 18% suits the section.'}); if (s != null) g.head = s; }
  else if (which.startsWith('glance-')) { const g = d.glance[which.split('-')[1]]; const s = await measure({src: asset(g.src), w: g.w, h: g.h, basis: 'height', start: [0.32, 0.48], guide: '15 to 17% fills the section best.'}); if (s != null) g.head = s; }
  else { const g = d.gallery.find(x => x.n === +which.split('-')[1]); const s = await measure({src: asset('assets/' + g.large), w: g.w, h: g.w * 9 / 16, basis: 'height', start: [0.3, 0.47], guide: '16 to 18% keeps people at the hero’s size.'}); if (s != null) g.head = s; }
  markDirty(); render(true);
}
async function saveDest(d, note, undo) {
  const before = clone(destBy(d.key) || {});
  try {
    const r = await call('PUT', `/api/file?name=${encodeURIComponent(fileOf(d))}`, {data: d, base: S.hashes[fileOf(d)]});
    take(r); render(true); toast(note || 'Saved as a draft. Visitors see it after you publish.', undo === false || !before.key ? null : {label: 'Undo', run: () => saveDest(before, 'Undone.', false)});
  } catch (e) { toast(e.status === 409 ? 'This destination changed somewhere else. The list has been reloaded.' : e.message); if (e.status === 409) { take(await call('GET', '/api/state')); render(); } }
}
async function move(key, dir) {
  const list = ordered(), d = list.find(x => x.key === key);
  const group = list.filter(x => (x.group === 'europe') === (d.group === 'europe'));
  const i = group.indexOf(d), j = i + dir;
  if (j < 0 || j >= group.length) return;
  [group[i], group[j]] = [group[j], group[i]];
  await reorder(group);
}
async function reorder(group) {
  // Keep the other group's positions; give this group's members the same set of order numbers in the new order.
  const nums = group.map(x => x.order).sort((a, b) => a - b);
  const changed = group.map((x, k) => ({...clone(x), order: nums[k]})).filter(x => x.order !== destBy(x.key).order);
  try { for (const x of changed) take(await call('PUT', `/api/file?name=${encodeURIComponent(fileOf(x))}`, {data: x, base: S.hashes[fileOf(x)]})); render(true); toast('Order saved as a draft.'); }
  catch (e) { toast(e.message); take(await call('GET', '/api/state')); render(); }
}
// Photos: pointing at (or focusing) a slot lights up its place in the page preview.
function lightZone(e) {
  const off = e.type === 'mouseout' || e.type === 'focusout', tile = e.target.closest?.('[data-tile], [data-slot-id]');
  if (!tile && !off) return;
  $$('.mini-zone.is-lit').forEach(z => z.classList.toggle('is-lit', false));
  if (!tile || off) return;
  const id = tile.dataset.tile || tile.dataset.slotId, scope = tile.closest('.adm-sheet-row') || document;
  for (const z of scope.querySelectorAll('.mini-zone')) if (z.dataset.zone.split(' ').includes(id)) z.classList.add('is-lit');
}
for (const ev of ['mouseover', 'focusin', 'mouseout', 'focusout']) view$.addEventListener(ev, lightZone);
// Photos: drop many on the drop zone, or one on a slot.
view$.addEventListener('dragover', e => {
  const z = e.target.closest?.('#bulk-drop, .adm-tile:not(.is-locked)'); if (!z || !e.dataTransfer?.types?.includes('Files')) return;
  e.preventDefault(); $$('.is-over').forEach(x => x.classList.remove('is-over')); z.classList.add('is-over');
});
view$.addEventListener('dragleave', e => { const z = e.target.closest?.('#bulk-drop, .adm-tile'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('is-over'); });
view$.addEventListener('drop', async e => {
  const z = e.target.closest?.('#bulk-drop, .adm-tile:not(.is-locked)'); if (!z || !e.dataTransfer?.files?.length) return;
  e.preventDefault(); e.stopPropagation(); z.classList.remove('is-over');
  if (bulk.busy) { toast('Wait for the photos being added to finish.'); return; }
  if (z.id === 'bulk-drop') { bulkAdd(e.dataTransfer.files); return; }
  const id = z.dataset.tile, info = slotInfo(id), file = [...e.dataTransfer.files].find(isImage);
  if (!file) { toast('Drop a PNG, JPG or WebP photo.'); return; }
  if (info.sl.hero && info.sl.filled) { toast(`Replace hero images on ${info.d.name}’s Hero scene tab.`); return; }
  if (info.sl.filled && !await ask('Replace the photo there?', `${id} already has a photo. The old file stays in Version history.`, 'Replace it')) return;
  bulkPlace([{file, id}]);
});
// Drag a row within its group (European countries move among themselves).
let dragKey = null;
view$.addEventListener('dragstart', e => { const tr = e.target.closest?.('tr[data-row]'); if (!tr) return; dragKey = tr.dataset.row; tr.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragKey); });
view$.addEventListener('dragend', () => { $$('tr.is-dragging, tr.is-drop-target').forEach(r => r.classList.remove('is-dragging', 'is-drop-target')); dragKey = null; });
view$.addEventListener('dragover', e => { const tr = e.target.closest?.('tr[data-row]'); if (!tr || !dragKey) return; const from = $(`tr[data-row="${dragKey}"]`); if (from && from.dataset.group === tr.dataset.group) { e.preventDefault(); $$('tr.is-drop-target').forEach(r => r.classList.remove('is-drop-target')); tr.classList.add('is-drop-target'); } });
view$.addEventListener('drop', async e => {
  const tr = e.target.closest?.('tr[data-row]'); if (!tr || !dragKey) return; e.preventDefault();
  const list = ordered(), d = destBy(dragKey), target = destBy(tr.dataset.row);
  const group = list.filter(x => (x.group === 'europe') === (d.group === 'europe')).filter(x => x.key !== d.key);
  group.splice(group.indexOf(group.find(x => x.key === target.key)), 0, d);
  await reorder(group);
});
async function createDest() {
  const d = ed.draft;
  d.short ||= d.name;
  if (!d.official[0].label) d.official[0].label = `${d.name} official guidance`;
  if (!d.currency.label) d.currency.label = d.currency.code;
  if (!d.cities.length) d.cities = [d.name];
  if (!d.menuQuestion) d.menuQuestion = `What would studying in ${theName(d)} be like?`;
  if (!d.currency.code) d.show.tools = false;
  if (!d.facts.ug.text || !d.facts.pg.text || !d.facts.intakes.text || !d.facts.intakes.main.length) d.show.compare = false;
  try {
    const r = await call('PUT', `/api/file?name=destinations/${d.key}`, {data: d, base: null});
    take(r); wiz = null; ed = null;
    location.hash = `#dest/${d.key}/checklist`;
    toast(`${d.name} added as a draft. Its checklist shows what is left.`);
  } catch (e) {
    const msg = $('#wiz-msg'); if (msg) { msg.textContent = e.data?.problems ? `${e.message} ${e.data.problems.map(p => p.message).join('; ')}` : e.message; msg.classList.add('is-dirty'); }
  }
}
async function publish() {
  const sum = $('#pub-sum')?.value || '';
  try { take(await call('POST', '/api/publish', {summary: sum})); ed = null; render(); toast('Published. This version is saved in the history.'); }
  catch (e) { toast(e.message); if (e.data?.issues) { take(await call('GET', '/api/state')); render(); } }
}

/* ---------- Theme, menu, leaving with unsaved changes ---------- */
const themeBtn = $('#theme');
const setTheme = dark => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; themeBtn.setAttribute('aria-checked', String(dark)); try { localStorage.setItem('edv-admin-theme', dark ? 'dark' : 'light'); } catch {} };
themeBtn.setAttribute('aria-checked', String(document.documentElement.dataset.theme === 'dark'));
themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'dark'));
$('#adm-menu').addEventListener('click', () => { const nav = $('#adm-nav'), open = !nav.classList.contains('is-open'); nav.classList.toggle('is-open', open); $('#adm-menu').setAttribute('aria-expanded', String(open)); if (open) nav.querySelector('a')?.focus(); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); if ($('[data-save]') && ed) save(); else toast('Nothing to save on this screen: changes here save as you make them.'); return; }
  if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable]') && $('#adm-find')) { e.preventDefault(); if (innerWidth <= 960 && !$('#adm-nav').classList.contains('is-open')) $('#adm-menu').click(); $('#adm-find').focus(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#adm-nav').classList.contains('is-open')) { $('#adm-nav').classList.remove('is-open'); $('#adm-menu').setAttribute('aria-expanded', 'false'); $('#adm-menu').focus(); } });
addEventListener('beforeunload', e => { if (ed && ed.dirty) { e.preventDefault(); e.returnValue = ''; } });
addEventListener('hashchange', go);

/* ---------- Starting, and signing in online ---------- */
const SIGNIN_WHY = {
  'not-owner': 'Only the site owner’s GitHub account can sign in here.',
  'no-access': 'This GitHub account cannot change the site’s repository. Check that the edventure GitHub App is installed on it.',
  expired: 'The sign-in took too long or was interrupted. Try again.',
  github: 'GitHub did not complete the sign-in. Try again.',
  setup: 'The admin is not set up on the host yet.'
};
function screen(html) {
  document.body.classList.add('adm-signed-out');
  $('#adm-nav').innerHTML = ''; $('#adm-state').textContent = '';
  $('#view').innerHTML = html;
  $('#page-title')?.focus({preventScroll: true});
}
function signInScreen(why) {
  screen(head('Admin', 'Sign in to edventure', 'Only the site owner can sign in, with their GitHub account.')
    + (why ? `<div class="adm-notice"><p>${esc(why)}</p></div>` : '')
    + `<section class="adm-card adm-signin" aria-labelledby="si-t"><h2 id="si-t">Sign in with GitHub</h2><p class="note">GitHub asks you to confirm, then sends you back here. The admin can change only the website’s own repository.</p><a class="button" href="/api/auth/login">Sign in with GitHub</a></section>`);
}
// The session ended while working: keep the unsaved page for after signing in again.
function signedOut() {
  try { if (ed && ed.dirty && ed.file !== 'wizard') sessionStorage.setItem('edv-unsaved', JSON.stringify({file: ed.file, draft: ed.draft, base: ed.base, view})); } catch {}
  signInScreen('Your sign-in has expired. Sign in again; your unsaved changes on this page will be waiting.');
}
async function signOut() {
  if (ed && ed.dirty && !await ask('Sign out without saving?', 'You have unsaved changes on this page.', 'Sign out')) return;
  ed = null;
  try { await fetch('/api/auth/logout', {method: 'POST', headers: {'X-Edv-Admin': '1'}}); } catch {}
  signInScreen('You are signed out.');
}
async function start() {
  // The owner's logo (v1.23), from the shared site build, for the header's <use href="#edv-logo">.
  try { if (window.EdvSiteBuild && !document.getElementById('edv-logo')) document.body.insertAdjacentHTML('afterbegin', EdvSiteBuild.logoSymbol()); } catch {}
  if (window.EdvDemo) {
    MODE = {mode: 'demo'};
    try { await window.EdvDemo.init(); } catch {}
    try { S = await call('GET', '/api/state'); } catch (e) { return screen(`${head('Admin', 'The demo cannot start')}<div class="adm-notice"><p>${esc(e.message)}</p></div>`); }
    return go();
  }
  const hash = location.hash.slice(1);
  if (hash.startsWith('signin=')) { history.replaceState(null, '', location.pathname); signInScreen(SIGNIN_WHY[hash.slice(7)] || ''); return; }
  let mode = null;
  try { const r = await fetch('/api/mode', {headers: {'X-Edv-Admin': '1'}}); mode = await r.json(); } catch {}
  if (mode && mode.mode === 'github') {
    if (mode.setup) return screen(head('Admin', 'The admin is not set up yet', 'The host is missing these settings. The steps are in docs/hosting-setup.md.') + `<div class="adm-card"><ul class="adm-changes">${mode.setup.map(m => `<li>${esc(m)}</li>`).join('')}</ul></div>`);
    if (!mode.signedIn) return signInScreen('');
    MODE = mode; window.EdvHosted.init(mode);
    document.body.classList.remove('adm-signed-out');
    $('.adm-top-actions a[href="../"]')?.setAttribute('href', previewBase());
  }
  $('#view').innerHTML = '<p class="adm-loading" role="status">Loading the content…</p>';
  try { S = await call('GET', '/api/state'); }
  catch (e) {
    if (online() && e.status === 401) return;
    return screen(`${head('Admin', 'The admin cannot start')}<div class="adm-notice"><p>${esc(e.message)}</p>${online() ? '' : '<p>Start it from the project folder with <code>node tools/admin-server.js</code>, then open http://localhost:8790/admin/.</p>'}</div>`);
  }
  // Unsaved changes kept when a session expired come back on their page.
  let kept = null;
  try { kept = JSON.parse(sessionStorage.getItem('edv-unsaved') || 'null'); sessionStorage.removeItem('edv-unsaved'); } catch {}
  if (kept && kept.view) { history.replaceState(null, '', '#' + kept.view); view = kept.view; ed = {file: kept.file, draft: kept.draft, base: kept.base, dirty: true}; render(); toast('Your unsaved changes are back. Save them now.'); return; }
  go();
  freshInq();
}
$('#adm-nav').addEventListener('input', e => { if (e.target.id === 'adm-find') showFind(); });
$('#adm-nav').addEventListener('keydown', e => {
  if (e.target.id === 'adm-find') {
    const first = $('#adm-find-list a');
    if (e.key === 'Enter' && first) { e.preventDefault(); location.hash = first.getAttribute('href'); e.target.value = ''; showFind(); }
    if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
    if (e.key === 'Escape') { e.target.value = ''; showFind(); }
  } else if (e.target.matches('[data-find-go]') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault(); const li = e.target.parentElement, next = e.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling;
    if (next?.querySelector('a')) next.querySelector('a').focus(); else if (e.key === 'ArrowUp') $('#adm-find').focus();
  }
});
$('#adm-nav').addEventListener('click', async e => {
  if (e.target.closest('[data-find-go]')) { const f = $('#adm-find'); if (f) { f.value = ''; setTimeout(showFind, 0); } }
  if (e.target.closest('[data-signout]')) signOut();
  if (e.target.closest('[data-demo-reset]') && await ask('Start the demo again?', 'Every change, photo and published version in this demo is cleared, and it starts from the website as it is today.', 'Start again')) {
    await window.EdvDemo.reset(); ed = null; wiz = null;
    S = await call('GET', '/api/state'); location.hash = '#overview'; render(); toast('The demo starts again from the website as it is today.');
  }
});
start();
})();
