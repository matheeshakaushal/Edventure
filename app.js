/* edventure website · v1.16
   Destination data, planning tools, navigation and section interactions. */

const D = {
  uk: {
    name: 'United Kingdom', short: 'UK', currency: 'GBP',
    desc: 'A city campus or a university town?',
    intro: 'Compare course modules, assessment styles and travel costs before you decide where to apply. A course title is only the beginning.',
    cities: 'London · Manchester · Birmingham · Edinburgh',
    life: 'Which modules are compulsory, and how is the course assessed?',
    official: 'https://www.gov.uk/student-visa/documents-you-must-provide',
    officialLabel: 'UK Student visa',
    visa: 'For the UK Student visa, ask your licensed student sponsor when it will issue your Confirmation of Acceptance for Studies (CAS). Use GOV.UK to check what else you’ll need for your application.'
  },
  au: {
    name: 'Australia', short: 'Australia', currency: 'AUD',
    desc: 'What would a week on campus look like?',
    intro: 'When you shortlist courses, check the campus location, how practical work is organised and whether placements are included or optional.',
    cities: 'Sydney · Melbourne · Brisbane · Adelaide',
    life: 'Where are classes and placements held, and who arranges them?',
    official: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500',
    officialLabel: 'Australia Student visa (subclass 500)',
    visa: 'For the subclass 500 Student visa, check which enrolment document applies to you. Most students use a Confirmation of Enrolment (CoE). Use the official checklist for your passport and education provider.',
    checklist: 'https://immi.homeaffairs.gov.au/visas/web-evidentiary-tool'
  },
  nz: {
    name: 'New Zealand', short: 'New Zealand', currency: 'NZD',
    desc: 'Find the right setting for your course.',
    intro: 'Look beyond the brochure. Compare how much time you’ll spend in class, what practical work is involved and what support is available when you arrive.',
    cities: 'Auckland · Wellington · Christchurch · Dunedin',
    life: 'What facilities, practical projects and student support come with this course?',
    official: 'https://www.immigration.govt.nz/visas/fee-paying-student-visa/',
    officialLabel: 'New Zealand Fee Paying Student Visa',
    visa: 'If you’re considering the Fee Paying Student Visa, check that your provider is approved and ask what your offer of place will include. Verify the tuition, living-cost and insurance evidence that applies to you.'
  },
  ca: {
    name: 'Canada', short: 'Canada', currency: 'CAD',
    desc: 'Compare the programme and the place.',
    intro: 'If a programme offers co-op or placements, ask how students qualify and whether places are guaranteed. Compare the total tuition and what rent would add to your budget.',
    cities: 'Toronto · Vancouver · Montréal · Calgary',
    life: 'Is co-op optional or required, and are there extra costs or selection criteria?',
    official: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html',
    officialLabel: 'Canada study permit',
    visa: 'Check that your institution is a designated learning institution and ask about your letter of acceptance. The official checklist explains when provincial or territorial attestation applies and what to check for Quebec.'
  }
};

const $ = id => document.getElementById(id);
const keys = Object.keys(D);
const esc = s => String(s).replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const storage = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
let active = 'uk';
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
const toolInfo = [
  ['path','Find my study path','See which study level you could explore with the qualifications you have now.'],
  ['budget','Fund estimator','Add tuition, rent and one-off costs. See your first-year estimate in rupees.'],
  ['compare','Compare destinations','Student cities, currencies and the official immigration page for each country.'],
  ['timeline','Intake planner','Pick the month you hope to start and work backwards, step by step.'],
  ['checklist','Document checklist','Tick off documents as you gather them. Your progress stays on this device.'],
  ['readiness','Readiness check','Five quick questions that show where to focus next.']
];
const toolCard = t => `<button class="tool" type="button" data-tool="${t[0]}" data-spot><span class="symbol">${toolIcon(t[0])}</span><strong>${t[1]}</strong><p>${t[2]}</p><span class="more" aria-hidden="true">↗</span></button>`;
$('toolcards').innerHTML = toolInfo.map(toolCard).join('');

/* ---------- Campus images ---------- */
const photoAlt = {
  'uk-1': 'Student in a crimson scarf holding a book outside a historic stone university building',
  'uk-2': 'Students in scarves chatting as they walk across a stone quadrangle',
  'uk-3': 'Student holding a tablet smiles while walking with friends past Gothic buildings',
  'au-1': 'Three students with backpacks and folders talking on a sunny campus lawn',
  'au-2': 'Three students chatting on a campus path beside a glass-fronted building',
  'au-3': 'Two students laughing as they walk across a green campus lawn',
  'nz-1': 'Four students working on a laptop at an outdoor table with mountains behind',
  'nz-2': 'Students discussing a group project around a laptop outside a modern building',
  'nz-3': 'Students sharing notes at an outdoor table while one points to a laptop screen',
  'ca-1': 'Two students talking on an autumn campus path lined with red maple trees',
  'ca-2': 'Students walking together between modern buildings and autumn maples',
  'ca-3': 'Student holding a coffee cup smiles up at red autumn leaves on campus'
};
// Gallery photos come in two widths: 828 px for cards and thumbnails, 1672 px for large views.
// People scale (v1.7): the tallest head in each gallery photo as a share of the photo's height
// (top of hair to chin, measured). Large views draw a photo no taller than the hero's head size
// allows, so people are never shown larger than in the hero. Measure again when a photo changes.
const photoHead = {
  'uk-1': .31, 'uk-2': .25, 'uk-3': .26, 'au-1': .48, 'au-2': .34, 'au-3': .30,
  'nz-1': .32, 'nz-2': .40, 'nz-3': .50, 'ca-1': .35, 'ca-2': .40, 'ca-3': .33
};
// Each destination leads (page header, destinations menu) with its widest-framed photo.
const leadPhoto = k => [1, 2, 3].reduce((best, n) => photoHead[`${k}-${n}`] < photoHead[`${k}-${best}`] ? n : best, 1);
// Large files: the owner's enhanced photos are 2000 px JPEGs as supplied (v1.15); the others are 1672 px WebP.
const photoLarge = {'uk-1': 1, 'uk-2': 1, 'uk-3': 1, 'au-1': 1, 'au-2': 1, 'au-3': 1, 'nz-1': 1, 'nz-2': 1, 'nz-3': 1, 'ca-1': 1};
function photoSource(country, number, large) {
  return `assets/lf-${country}-${number}${large ? (photoLarge[`${country}-${number}`] ? '-2000w.jpg' : '-1672w.webp') : '.webp'}`;
}
function photoSrcset(country, number) {
  return `${photoSource(country, number)} 828w, ${photoSource(country, number, true)} ${photoLarge[`${country}-${number}`] ? 2000 : 1672}w`;
}
function photo(x, i, index = 0, sizes = '(max-width:680px) 100vw, (max-width:960px) 50vw, 34vw') {
  const id = `${x}-${i}`;
  return `<figure style="--i:${index}"><button class="gallery-photo" type="button" data-photo="${id}" aria-label="Open image: ${esc(photoAlt[id])}"><img data-country="${x}" src="${photoSource(x,i)}" srcset="${photoSrcset(x,i)}" sizes="${sizes}" width="828" height="466" loading="lazy" decoding="async" alt=""><span class="gallery-cap" aria-hidden="true"><b>${D[x].name}</b><span>${photoAlt[id]}</span></span><span class="gallery-zoom" aria-hidden="true">+</span></button></figure>`;
}
/* ---------- Destination pages (v1.16) ----------
   Built from the home page's parts: a full-bleed landscape hero (the destination's hero landscape), the route-line
   destination switcher (as in Compare), an "at a glance" photo section with soft fades and cards (as in Why
   edventure), the numbered dashed route (as in How it works), a campus-life mosaic, official sources on route
   nodes, the planning tools and a booking panel with route lines. Europe uses the same page. */
// Background photo for "At a glance", per destination and theme. Until the owner's dedicated photos arrive
// (slots dest-<k>-light and dest-<k>-dark, docs/image-prompts.md §6b), each country uses its lead gallery photo
// and Europe its hero landscape. Add {light, dark, w, h, head: {light, dark}} here when they arrive.
const destPhotos = {};
const europeGuide = {
  name: 'Europe', short: 'Europe', currency: 'EUR in many countries, local currencies in others',
  desc: 'Which language will you study in?',
  intro: 'Start with two courses you’d be excited to take. Compare where you’d learn, what a week would cost and how you’d get from home to campus.',
  cities: 'Many student cities across the region',
  life: 'Which language is the course taught and assessed in, and what does it cost in total?',
  official: 'https://education.ec.europa.eu/study-in-europe', officialLabel: 'European Commission study guides',
  visa: 'Confirm the provider’s deadline, then check the immigration authority of the country you choose for its current requirements. The European Commission’s study guides are a good place to start.'
};
const destIcon = {
  cities: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  length: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  intakes: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4m8-4v4"/></svg>',
  money: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5m11-5v5"/></svg>'
};
const destStops = [...keys.map(k => [k, `#country/${k}`, D[k].short]), ['europe', '#europe', 'Europe']];
function renderDestination(k) {
  const isEurope = k === 'europe';
  const d = isEurope ? europeGuide : D[k], f = destFacts[k];
  const the = k === 'uk' ? 'the ' : '';
  const dark = darkMedia();
  active = isEurope ? active : k;
  // Hero landscape: the destination's hero scene (Europe has a night landscape in dark theme).
  const scene = `assets/scene-${k}`;
  const heroPicture = `<picture>${isEurope ? `<source data-dark media="${dark}" srcset="assets/scene-europe-night-1600w.webp 1600w, assets/scene-europe-night-2048w.webp 2048w" sizes="100vw">` : ''}<img src="${scene}-1600w.webp" srcset="${scene}-1600w.webp 1600w, ${scene}-2048w.webp 2048w" sizes="100vw" width="2048" height="1143" alt="" fetchpriority="high" decoding="async"></picture>`;
  // At a glance photo: dedicated slot if supplied, else the lead gallery photo (countries) or the landscape (Europe).
  const own = destPhotos[k];
  let glancePic, head = '', people = true, ar = 1.79;
  if (own) {
    glancePic = `<picture><source data-dark media="${dark}" srcset="${own.dark}" sizes="(max-width:960px) 180vw, 120vw"><img src="${own.light}" width="${own.w}" height="${own.h}" alt="" loading="lazy" decoding="async"></picture>`;
    head = `--head:${own.head.light};--head-dark:${own.head.dark};`; ar = own.w / own.h;
  } else if (isEurope) {
    people = false;
    glancePic = `<picture><source data-dark media="${dark}" srcset="assets/scene-europe-night-1600w.webp 1600w, assets/scene-europe-night-2048w.webp 2048w" sizes="(max-width:960px) 180vw, 70vw"><img src="assets/scene-europe-1600w.webp" srcset="assets/scene-europe-1600w.webp 1600w, assets/scene-europe-2048w.webp 2048w" sizes="(max-width:960px) 180vw, 70vw" width="2048" height="1143" alt="" loading="lazy" decoding="async"></picture>`;
  } else {
    const lead = leadPhoto(k);
    glancePic = `<img src="${photoSource(k, lead, true)}" srcset="${photoSrcset(k, lead)}" sizes="(max-width:960px) 180vw, 120vw" width="1672" height="941" alt="" loading="lazy" decoding="async">`;
    head = `--head:${photoHead[`${k}-${lead}`]};--head-dark:${photoHead[`${k}-${lead}`]};`;
  }
  const lower = t => t.charAt(0).toLowerCase() + t.slice(1);
  const cards = [
    ['cities', 'Student cities to explore', d.cities],
    ['length', 'Typical course length', `Bachelor’s: ${lower(f.ug)}. Master’s: ${lower(f.pg)}.`],
    ['intakes', 'Main intakes', `${f.intakes}.`],
    ['money', 'Local currency', `${d.currency}. Convert at a rate you’ve checked with your bank.`]
  ];
  const steps = [
    ['Shortlist two courses', `Compare modules, assessment and campus, not just the course title. Ask each provider: ${d.life}`, 'Two courses you can compare side by side', ['tool', 'path'], 'Find my study path'],
    ['Count the full cost', `Add tuition, rent, food and travel in ${isEurope ? 'the currency you’ll pay' : d.currency}, then convert at the rate your bank gives you.`, 'A first-year budget in rupees', ['tool', 'budget'], 'Plan my budget'],
    ['Work back from the intake', `Main intakes are usually ${lower(f.intakes)}. Starting nine to twelve months ahead leaves time to apply without rushing.`, 'A timeline with your deadlines', ['tool', 'timeline'], 'Plan your intake'],
    ['Check the official steps', isEurope ? 'Each country sets its own visa and residence rules. Check them with that country’s immigration authority before you apply.' : `Use the official checklist for ${the}${d.name} to see which documents apply to you.`, 'The official checklist for your visa', ['link', d.official], isEurope ? 'Open the study guides' : 'Open the official guidance']
  ];
  const links = [[d.officialLabel, d.official], ...(d.checklist ? [['Australian document checklist', d.checklist]] : [])];
  const host = u => new URL(u).hostname.replace(/^www\./, '');
  const here = destStops.findIndex(([x]) => x === k);
  const galleryOrder = isEurope ? [] : [leadPhoto(k), ...[1, 2, 3].filter(n => n !== leadPhoto(k))];
  const content = $('countrycontent');
  content.dataset.dest = k;
  content.innerHTML = `
  <section class="dest-hero" data-destination="${k}" aria-labelledby="dest-title">
    <div class="dest-hero-media" aria-hidden="true">${heroPicture}</div>
    <div class="wrap dest-hero-copy">
      <p class="story-journey"><span class="sj-end sj-from">Sri Lanka</span><span class="sj-line" aria-hidden="true"><i></i></span><span class="sr-only"> to </span><span class="sj-end sj-to">${esc(d.name)}</span></p>
      <h1 id="dest-title">${isEurope ? 'Study across Europe.' : `Study in ${the}${d.name}.`}</h1>
      <p class="dest-lede">${d.intro}</p>
      <div class="actions"><button class="button button-lime" type="button" data-tool="path">Find my study path</button><button class="button button-glass" type="button" data-tool="budget">Plan my budget</button></div>
    </div>
  </section>
  <nav class="dest-switch" aria-labelledby="dest-switch-label">
    <div class="wrap">
      <div class="route-pick">
        <p class="cmp-step" id="dest-switch-label">Explore another destination</p>
        <div class="route"><div class="route-track" aria-hidden="true"><span class="route-run" style="transform:scaleX(${(here / (destStops.length - 1)).toFixed(3)})"></span></div>
          <div class="route-stops">${destStops.map(([x, href, name]) => `<a class="route-stop" href="${href}"${x === k ? ' aria-current="page" data-slot="0"' : ''}><span class="route-node" aria-hidden="true"></span><span class="route-name">${name}</span></a>`).join('')}</div>
        </div>
      </div>
    </div>
  </nav>
  <section class="section dest-glance has-bleed${people ? '' : ' no-people'}" style="${head}--ar:${ar.toFixed(3)}" aria-labelledby="dest-glance-title">
    <div class="wrap">
      <div class="why-copy">
        <p class="eyebrow">Course and campus fit</p>
        <h2 id="dest-glance-title">${d.desc}</h2>
        <p class="lede">Shortlist two courses and compare the details you’d notice in an ordinary week.</p>
      </div>
      <div class="bleed bleed-right ${people ? 'bleed-people ' : ''}dest-bleed" aria-hidden="true"><div class="bleed-media"><div class="bleed-layer" data-depth="1">${glancePic}</div></div></div>
      <ul class="promises" role="list">${cards.map(([icon, title, body]) => `<li class="promise" data-spot><span class="promise-icon" aria-hidden="true">${destIcon[icon]}</span><h3>${title}</h3><p>${esc(body)}</p></li>`).join('')}</ul>
      <p class="note dest-note">Typical patterns only. Each course sets its own length, intake dates and entry criteria, so confirm them with the provider.</p>
    </div>
  </section>
  <section class="section section-inset" id="${isEurope ? 'europe-plan' : 'dest-route'}" aria-labelledby="${isEurope ? 'europe-plan-title' : 'dest-route-title'}">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Your route to ${the}${d.short === 'UK' ? 'UK' : d.name}</p><h2 id="${isEurope ? 'europe-plan-title' : 'dest-route-title'}">Four steps, <span class="accent">from shortlist to visa.</span></h2></div><p class="lede">Each step ends with something in your hands, and each one opens a free tool or the official source.</p></div>
      <div class="how">
        <svg class="how-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 C 120 4, 200 36, 330 20 S 540 4, 660 20 S 880 36, 1000 20"/></svg>
        <ol class="how-steps" role="list">${steps.map(([title, body, get, [kind, target], label], i) => `<li class="how-step" style="--i:${i}">
          <span class="how-node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <h3><span class="sr-only">Step ${i + 1}: </span>${title}</h3>
          <p>${esc(body)}</p>
          <p class="how-get"><span>You leave with</span>${get}</p>
          ${kind === 'tool' ? `<button class="text-link" type="button" data-tool="${target}">${label} <span aria-hidden="true">→</span></button>` : `<a class="text-link" href="${target}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span></a>`}
        </li>`).join('')}</ol>
      </div>
    </div>
  </section>
  ${galleryOrder.length ? `<section class="section" aria-labelledby="dest-life-title">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Campus life</p><h2 id="dest-life-title">Picture <span class="accent">an ordinary week.</span></h2></div><p class="lede">Then ask each provider where your classes, library and placements actually are.</p></div>
      <div class="dest-gallery gallery">${galleryOrder.map((n, i) => photo(k, n, i, i ? '(max-width:680px) 50vw, 40vw' : '(max-width:680px) 100vw, 60vw')).join('')}</div>
    </div>
  </section>` : ''}
  <section class="section" aria-labelledby="dest-official-title">
    <div class="wrap"><div class="dest-official">
      <div><p class="eyebrow">Before you apply</p><h2 id="dest-official-title">Check the official requirements.</h2><p class="note">Visa and entry rules change. These official pages hold the current rules.</p></div>
      <div><p>${d.visa}</p><ul class="source-list" role="list">${links.map(([label, url]) => `<li><a class="source-link" href="${url}" target="_blank" rel="noopener noreferrer"><span class="source-node" aria-hidden="true"></span><span><strong>${label}</strong><small>${host(url)}</small></span><span class="source-go" aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>
    </div></div>
  </section>
  <section class="section section-inset" aria-labelledby="dest-tools-title">
    <div class="wrap">
      <div class="section-head split"><div><p class="eyebrow">Planning tools</p><h2 id="dest-tools-title">Plan your study journey.</h2></div><p class="lede">Estimate costs, work back from your preferred intake and organise the questions you’ll ask your provider.</p></div>
      <div class="bento-tools country-tools">${toolInfo.map(toolCard).join('')}</div>
    </div>
  </section>
  <section class="section" aria-labelledby="dest-cta-title">
    <div class="wrap"><div class="dest-cta">
      <svg class="dest-cta-routes" viewBox="0 0 1200 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-20 300 C 220 260, 300 90, 520 120 S 860 300, 1220 110"/><path d="M-20 90 C 200 130, 380 300, 640 260 S 960 80, 1220 220"/></svg>
      <div><p class="eyebrow">Next step</p><h2 id="dest-cta-title">Thinking about ${the}${d.name}?</h2><p>Talk it through with us and leave with a shortlist, a budget in rupees and a timeline.</p></div>
      <div class="actions"><a class="button button-lime" href="#book" data-dest="${k}">Book a consultation</a><a class="button button-glass" href="#compare">Compare destinations</a></div>
    </div></div>
  </section>`;
}

function route() {
  const hash = location.hash.slice(1) || 'home';
  const country = hash.startsWith('country/') ? hash.split('/')[1] : null;
  const isCountry = country !== null && Object.hasOwn(D, country);
  const isEurope = hash === 'europe' || hash === 'europe-plan';
  const sub = isCountry || isEurope;
  const wasSub = !$('countrypage').classList.contains('hide');
  $('homepage').classList.toggle('hide', sub);
  $('countrypage').classList.toggle('hide', !sub);
  document.body.classList.toggle('on-subpage', sub);
  setMenu(false);
  setMega(false);

  if (sub) {
    const content = $('countrycontent');
    const key = isCountry ? country : 'europe';
    if (content.dataset.dest !== key || !content.firstElementChild) {
      renderDestination(key);
      imageLoading.watch(content);
    }
    document.title = isCountry ? `Study in ${country === 'uk' ? 'the ' : ''}${D[country].name} | edventure` : 'Study across Europe | edventure';
    if (hash === 'europe-plan') {
      focusHeading($('europe-plan-title'));
      $('europe-plan').scrollIntoView({behavior:'instant'});
    } else {
      focusHeading(content.querySelector('h1'));
      window.scrollTo({top:0,behavior:'instant'});
    }
    document.dispatchEvent(new Event('page-change'));
    return;
  }

  document.title = 'edventure | Plan your study abroad journey from Sri Lanka';
  if (wasSub) document.dispatchEvent(new Event('page-change'));
  if (hash === 'home') {
    if (location.hash) focusHeading($('destinations-title'));
    // "Back to top" and the wordmark glide up; arriving from a destination page or a fresh load jumps.
    window.scrollTo({top:0,behavior: routed && !wasSub && !motionIsReduced() ? 'smooth' : 'instant'});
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
    target.scrollIntoView({behavior: motionIsReduced() ? 'instant' : 'smooth'});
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
  let title = '', html = '';
  if (t === 'path') {
    title = 'Find my study path';
    html = '<p>Tell us what you’ve studied and what you’d like to do next. Use your result to decide what to ask admissions teams.</p>' + form(countryField() + select('qual','Current qualification',qualifications) + select('level','Intended study level',levels) + select('subject','Academic interest',subjects) + select('english','English preparation',['Not started','Preparing','Test completed']) + select('intake','Intended start',['Within 6 months','6–12 months','More than 12 months']));
  } else if (t === 'budget') {
    title = 'Study abroad fund estimator';
    html = '<p>Start with tuition from the institution and your own estimates for rent, food and travel. Enter all amounts in the destination currency.</p><p class="currency-label" id="budget-currency" role="status"></p>' + form(countryField() + input('tuition','First-year tuition',0) + input('scholarship','First-year scholarship',0) + input('paid','Tuition already paid',0) + input('living','Estimated first-year living costs',0) + input('upfront','Other upfront expenses (travel, fees, insurance, etc.)',0) + input('fx','LKR per unit of destination currency','',0.000001), 'Calculate budget');
  } else if (t === 'compare') {
    title = 'Compare study destinations';
    html = '<p>Start with cities and currencies, then open the official immigration guidance for the destination you’re considering.</p><p class="note compare-hint">Scroll across to see all columns.</p><div class="tablewrap compare-table" tabindex="0" role="region" aria-label="Destination comparison table"><table><thead><tr><th>Destination</th><th>Currency</th><th>Student cities to explore</th><th>Official information</th></tr></thead><tbody>' + keys.map(k => `<tr><th><a href="#country/${k}" data-close>${D[k].name} ↗</a></th><td>${D[k].currency}</td><td>${D[k].cities}</td><td><a href="${D[k].official}" target="_blank" rel="noopener noreferrer">Government website ↗</a></td></tr>`).join('') + '</tbody></table></div>';
  } else if (t === 'timeline') {
    title = 'Intake planner';
    html = '<p>Choose a start month to sketch your timeline. Check the actual closing dates with each institution.</p>' + form(countryField() + `<label class="field">Intended start month<input type="month" name="month" placeholder="YYYY-MM" min="0100-01" max="9999-12" required></label>`, 'Build timeline');
  } else if (t === 'checklist') {
    title = 'Application document checklist';
    const items = ['Passport / identity documentation','Academic certificates and transcripts','English language test evidence (if required)','CV / employment evidence (if required)','Personal statement / statement of purpose','Financial and sponsorship documentation','University application requirements','Official visa documentation checklist'];
    let saved = [];
    try { saved = JSON.parse(storage.get('evcheck') || '[]'); } catch {}
    if (!Array.isArray(saved)) saved = [];
    html = '<p>Tick off each area as you prepare. Use your institution’s and immigration authority’s checklists for the documents that apply to you.</p><progress class="meter" id="checkprogress" max="8" value="0" aria-label="Checklist completion"></progress><div id="checkcount" class="tag" role="status"></div><div class="checklist">' + items.map((v,i) => `<label><input type="checkbox" data-check="${i}" ${saved.includes(i) ? 'checked' : ''}>${v}</label>`).join('') + '</div><div class="spacer"></div><button class="button button-quiet" type="button" id="exportcheck">Export checklist</button>';
  } else if (t === 'readiness') {
    title = 'Study abroad readiness';
    html = '<p>Mark what you’ve prepared to see what needs your attention next.</p>' + form(['Academic documents','English language preparation','Financial planning','Programme research','Application preparation'].map((x,i) => select('r'+i, x, ['Not started','In progress','Prepared'])).join(''), 'Review readiness');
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
    $('budget-currency').textContent = `Amounts in ${D[current].currency}`;
    fx.placeholder = `LKR per 1 ${D[current].currency}`;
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
    const net = a - b, remaining = Math.max(0, net - c), first = net + l + u, unpaid = remaining + l + u, cur = D[v.country].currency;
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
const faqs = [
  ['When should we start planning?',
   '<p>Nine to twelve months before your intended start is a comfortable lead time. It leaves room to compare courses, sit an English test if you need one, meet application deadlines and prepare for the visa.</p><p>Some courses and scholarships close earlier, so check the dates for the ones you like as soon as you have a shortlist.</p>'],
  ['What happens in the first consultation?',
   '<p>We talk about what you want to study, your results so far, your budget and when you hope to start. Family members who are part of the decision are welcome to join.</p><p>You leave with a written summary of the options worth exploring and the next steps, so nothing depends on memory.</p>'],
  ['Do I need an English language test?',
   '<p>It depends on the university, the course and sometimes the visa route. Some providers accept certain previous study in English. Others ask for a specific test and minimum score.</p><p>Check which tests and scores your shortlisted courses accept before you book, so you only need to sit one test.</p>'],
  ['Is a foundation or pathway programme a step back?',
   '<p>Not necessarily. If your current qualifications don’t meet direct entry, a foundation or pathway programme can be the right bridge.</p><p>Ask how students move on to the degree, which grades they need to progress and whether progression is guaranteed or competitive.</p>'],
  ['Can I work while I study?',
   '<p>Work conditions depend on the destination, your visa and your course, and they can change. Read the current conditions on the official immigration website for your destination.</p><p>When you plan your budget, don’t count on income you haven’t secured yet.</p>'],
  ['Are scholarships available?',
   '<p>Some universities, governments and organisations offer scholarships, but availability, value and eligibility vary widely and change each year.</p><p>Check each provider’s own scholarships page and note the deadline, which can be earlier than the application deadline. Plan your budget without an award until you have it confirmed in writing.</p>'],
  ['How can I check that a university can enrol international students?',
   '<p>Each destination keeps an official record. In the UK, search the <a href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-students" target="_blank" rel="noopener noreferrer">register of licensed student sponsors</a>. In Australia, look the provider up on <a href="https://cricos.education.gov.au/" target="_blank" rel="noopener noreferrer">CRICOS</a>. In Canada, check the <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html" target="_blank" rel="noopener noreferrer">list of designated learning institutions</a>.</p><p>For New Zealand, read <a href="https://www.immigration.govt.nz/visas/fee-paying-student-visa/" target="_blank" rel="noopener noreferrer">Immigration New Zealand’s student visa guidance</a> and ask the provider to confirm it can enrol international students.</p>'],
  ['How many universities should I apply to?',
   '<p>There’s no magic number. A balanced shortlist usually includes courses where you comfortably meet the entry criteria and one or two that would stretch you.</p><p>Each application takes time to do well, so a focused list of courses you’ve researched properly beats a long list of names.</p>']
];
$('faq-list').innerHTML = faqs.map(([q,a],i) => `<details class="faq-item" data-reveal style="--d:${i}"><summary>${q}<i aria-hidden="true"></i></summary><div class="faq-body"><div>${a}</div></div></details>`).join('');
$('faq-list').addEventListener('click', e => {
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
});

/* ---------- Destination menus ---------- */
const destRows = [
  ...keys.map(k => ({key:k, href:`#country/${k}`, name:D[k].name, q:D[k].desc, img:photoSource(k, leadPhoto(k))})),
  {key:'europe', href:'#europe', name:'Europe', q:'Which language will you study in?', img:'assets/scene-europe-1600w.webp'}
];
$('mega-grid').innerHTML = destRows.map(r => `<a class="mega-card" href="${r.href}"><span class="thumb"><img src="${r.img}" alt="" loading="lazy" width="828" height="466"></span><b>${r.name}</b><small>${r.q}</small></a>`).join('');
$('sheet-dests').innerHTML = destRows.map(r => `<a class="sheet-dest" href="${r.href}"><img src="${r.img}" alt="" loading="lazy" width="828" height="466">${r.name}</a>`).join('');

/* ---------- Starting point (tabs) ---------- */
const paths = [
  {tab:'After O/Ls or A/Ls', title:'Choosing your first degree',
   lead:'You’re choosing a first degree, often together with your family. The big questions are what to study, where you’ll be happy and what the whole degree will cost.',
   decisions:[
     ['Direct entry or a foundation year?','Your results and the course’s entry criteria decide. A foundation or pathway programme can be the right bridge.'],
     ['Three years or four?','Course length changes the total budget, not just the first year. Compare the full degree.'],
     ['Which city feels right?','Rent, travel and daily costs vary more between cities than most people expect.']],
   routes:['Foundation or pathway','Bachelor’s degree','Diploma to degree'], tools:['path','budget'], bg:'school'},
  {tab:'After a degree or HND', title:'Taking the next step up',
   lead:'You know your field. Now it’s about the right specialisation, a realistic timeline and a course that leads where you want to go.',
   decisions:[
     ['Taught master’s or research degree?','A taught course follows modules and assessments. Research means a supervisor and your own project.'],
     ['One year or two?','Compare course length, placements and what each option adds to the total cost.'],
     ['How will your HND or diploma count?','Ask each university how it assesses prior study, whether for entry, top-up or advanced standing.']],
   routes:['Taught master’s','Research degree','Top-up degree','Postgraduate diploma'], tools:['path','timeline'], bg:'graduate'},
  {tab:'Already working', title:'Studying for your next role',
   lead:'You’re weighing a career move against time away from work and income. The right course should earn its place in your plan.',
   decisions:[
     ['Which course leads to the work you want?','Look at the modules, projects and where graduates of the course go on to work.'],
     ['Full-time or part-time?','Study and work conditions differ by destination and visa. Check the official guidance before you plan around them.'],
     ['When can you step away?','Plan around intake dates, your notice period and the savings you’ll need while you study.']],
   routes:['Master’s degree','Postgraduate certificate','Specialist short course'], tools:['readiness','budget'], bg:'working'}
];
const toolName = Object.fromEntries(toolInfo.map(t => [t[0], t[1]]));
/* Theme-specific pictures: a <source data-dark> is switched on only in the dark theme. */
const darkMedia = () => document.documentElement.dataset.theme === 'dark' ? 'all' : 'not all';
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
const howSteps = [
  ['Talk it through','A conversation about your goals, results, budget and timing. Bring the family members who are part of the decision.','A clear brief of what you’re looking for','consult','Prepare your questions'],
  ['Shortlist with confidence','Compare courses, entry criteria, cities and full costs side by side, with the official sources linked.','A shortlist you understand, and a budget in rupees','compare','Compare destinations'],
  ['Apply on time','Work back from each deadline and prepare statements, references and documents in the order each provider asks for them.','A timeline and a document checklist','timeline','Plan your intake'],
  ['Visa and departure','Check the visa steps against the official checklist for your destination, then plan accommodation, travel and your first weeks.','A pre-departure plan','checklist','Open the checklist']
];
$('how-steps').innerHTML = howSteps.map(([title, body, get, tool, label], i) => `<li class="how-step" style="--i:${i}">
  <span class="how-node" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
  <h3><span class="sr-only">Step ${i + 1}: </span>${title}</h3>
  <p>${body}</p>
  <p class="how-get"><span>You leave with</span>${get}</p>
  <button class="text-link" type="button" data-tool="${tool}">${label} <span aria-hidden="true">→</span></button>
</li>`).join('');

/* ---------- Compare destinations ---------- */
// Typical patterns only. Years: [usual, longest]. Months: 1 = January; "some" = intakes only some courses offer.
const destFacts = {
  uk: {ug:'Usually 3 years, 4 in Scotland', pg:'Usually 1 year', intakes:'September, with some courses in January', ugShort:'3 years', pgShort:'1 year', ugY:[3,4], pgY:[1,1], main:[9], some:[1]},
  au: {ug:'Usually 3 years, longer with honours or some professional degrees', pg:'Usually 1.5 to 2 years', intakes:'February and July', ugShort:'3 years', pgShort:'1.5 to 2 years', ugY:[3,4], pgY:[1.5,2], main:[2,7], some:[]},
  nz: {ug:'Usually 3 years, 4 for some professional degrees', pg:'Usually 1 to 2 years', intakes:'February and July', ugShort:'3 years', pgShort:'1 to 2 years', ugY:[3,4], pgY:[1,2], main:[2,7], some:[]},
  ca: {ug:'Usually 4 years', pg:'Usually 1 to 2 years', intakes:'September and January, with some in May', ugShort:'4 years', pgShort:'1 to 2 years', ugY:[4,4], pgY:[1,2], main:[1,9], some:[5]},
  europe: {ug:'Often 3 years, depending on the country', pg:'Usually 1 to 2 years', intakes:'Mostly September or October, some in February', ugShort:'3 years', pgShort:'1 to 2 years', ugY:[3,4], pgY:[1,2], main:[9,10], some:[2]}
};
const europeInfo = {name:'Europe', short:'Europe', desc:'Which language will you study in?', currency:'EUR in many countries, local currencies in others', cities:'Many student cities across the region', life:'Which language is the course taught and assessed in, and what does it cost in total?', official:'https://education.ec.europa.eu/study-in-europe', officialLabel:'European Commission study guides'};
(function compareDestinations() {
  const stops = $('cmp-stops'), run = $('cmp-run'), out = $('cmp');
  const all = [...keys, 'europe'];
  const sideName = ['left', 'right'];
  const monthShort = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthName = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const levelName = {ug:'Bachelor’s degree', pg:'Master’s degree'};
  let chosen = ['uk', 'au'];
  let older = 0;      // the side whose destination was picked first
  let level = 'ug';   // course level the student is comparing for
  let start = 0;      // month the student would like to start (1-12), 0 = not chosen
  function info(k) { return k === 'europe' ? europeInfo : D[k]; }
  stops.innerHTML = all.map(k => `<button class="route-stop" type="button" data-cmp="${k}" aria-pressed="false"><span class="route-node" aria-hidden="true"></span><span class="route-name">${info(k).name}</span><span class="route-side"></span></button>`).join('');
  stops.parentElement.style.setProperty('--n', all.length);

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
        <span class="plan-months" role="group" aria-labelledby="plan-label">${monthShort.map((m, i) => `<button class="plan-month" type="button" data-month="${i + 1}" aria-pressed="${start === i + 1}" aria-label="${monthName[i]}" style="grid-column:${i + 1}">${m}</button>`).join('')}</span>
        <span class="plan-lane" aria-hidden="true">${dots(b, 1)}</span>
      </div>
    </div></div>`;
  }
  function board() {
    const [a, b] = chosen, A = info(a), B = info(b);
    const pair = fn => cell(0, fn(a, info(a), destFacts[a], b)) + cell(1, fn(b, info(b), destFacts[b], a));
    const links = (k, d) => `<span class="cmp-links"><a class="text-link" href="${k === 'europe' ? '#europe' : `#country/${k}`}">Explore<span class="sr-only"> ${d.name}</span>&nbsp;<span aria-hidden="true">→</span></a><a class="text-link" href="${d.official}" target="_blank" rel="noopener noreferrer">${k === 'europe' ? 'Study guides' : 'Visa guidance'}<span class="sr-only"> for ${d.name} (official site)</span>&nbsp;<span aria-hidden="true">↗</span></a></span>`;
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
      + row('ask', 'Ask before you apply', pair((k, d) => `<p class="cmp-ask">${d.life}</p>`));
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
const concerns = [
  ['What will it cost, all in?', 'A first-year budget in rupees that counts tuition, rent, food, travel, insurance and one-off costs, at an exchange rate you choose. Then plan the later years of the course the same way.', ['budget', 'Estimate the full cost']],
  ['Is the university genuine?', 'Each destination keeps an official record of providers that can enrol international students. We show you where to look, so you can check for yourself.', ['#faq', 'See how to check']],
  ['Where will they live, and who helps on arrival?', 'Ask each provider about accommodation, arrival support and student services. We help you put the answers side by side.', ['checklist', 'Open the document checklist']],
  ['How do we stay involved?', 'Join the consultation, and keep the written summary, so the whole family works from the same plan and the same numbers.', ['#book', 'Book a family consultation']]
];
(function parentConcerns() {
  const box = $('concerns');
  box.innerHTML = concerns.map(([q, a, [action, label]], i) => `<div class="concern" style="--i:${i}">
    <h3><button type="button" class="concern-q" aria-expanded="${i === 0}" aria-controls="concern-${i}" id="concern-q-${i}">${q}<i aria-hidden="true"></i></button></h3>
    <div class="concern-a" id="concern-${i}" role="region" aria-labelledby="concern-q-${i}"${i === 0 ? '' : ' hidden'}><div><p>${a}</p>${action.startsWith('#') ? `<a class="text-link" href="${action}"${action === '#book' ? ' data-parent' : ''}>${label} <span aria-hidden="true">→</span></a>` : `<button class="text-link" type="button" data-tool="${action}">${label} <span aria-hidden="true">→</span></button>`}</div></div>
  </div>`).join('');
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
})();

/* ---------- Student stories ----------
   Real stories only. Add a story only when the student has agreed to share it, keep their own words unedited,
   and record the date they agreed in `consent`: a story without it is not shown. Never invent, combine or polish
   a story, and never add star ratings or scores. Until the first story is added the section explains, honestly,
   that stories are on their way.
   {name:'First name', from:'Home town', city:'Study city', country:'uk|au|nz|ca|europe', place:'Country (Europe only)',
    course:'Course', university:'University', intake:'Month Year', quote:'Their own words', consent:'YYYY-MM-DD',
    photo:'assets/stories/<file>.webp' (optional: the student's own head-and-shoulders photo with the background
    removed, used with their permission; about 800 × 1000 px, transparent WebP)}
   The name is whatever the student agreed to show (first name, or first and last name). */
const stories = [];
/* Sample stories (owner request, v1.10): they preview the layout and are labelled as samples on the page, never
   presented as real reviews. They show only while `stories` has no real story and SHOW_SAMPLE_STORIES is true; the
   first real story replaces all of them. Turn them off before the site goes public. Names are common first names
   only (owner decision), never a real person's full name; no real university is named and no result, scholarship
   or visa outcome is claimed. Samples show initials, never a photo, and every one is tagged "Sample". */
const SHOW_SAMPLE_STORIES = true;
const sampleStories = [
  {name:'Nethmi', from:'Kandy', city:'Manchester', country:'uk', course:'BSc Computer Science', university:'University name', intake:'September 2025', quote:'I came in set on London. Once we put rent and travel next to the course modules, Manchester made more sense for me and for my family’s budget. Seeing the whole first year in rupees made the conversation at home much easier.'},
  {name:'Kavindu', from:'Colombo', city:'Melbourne', country:'au', course:'Master of Data Science', university:'University name', intake:'February 2026', quote:'I wanted to know what an ordinary week would look like, not just the course title. Asking where placements happen and who arranges them changed my shortlist.'},
  {name:'Tharushi', from:'Galle', city:'Toronto', country:'ca', course:'Diploma in Business', university:'College name', intake:'January 2026', quote:'Co-op was the reason I looked at Canada. The most useful question I learned to ask was how students qualify for it, and whether it adds to the cost.'},
  {name:'Arun', from:'Jaffna', city:'Auckland', country:'nz', course:'Graduate Diploma in Engineering', university:'University name', intake:'July 2025', quote:'My parents had a lot of questions. We went through the official visa page and the costs line by line together, so everyone knew what came next.'},
  {name:'Aisha', from:'Kurunegala', city:'Berlin', country:'europe', place:'Germany', course:'MSc Renewable Energy', university:'University name', intake:'October 2025', quote:'I hadn’t realised I could compare courses across Europe by teaching language first. Putting fees, rent and the language side by side for three cities helped me choose.'}
];
(function studentStories() {
  const box = $('stories-ui'), status = $('story-status');
  const real = stories.filter(s => s && s.consent && s.name && s.quote);
  const samples = !real.length && SHOW_SAMPLE_STORIES;
  const list = real.length ? real : samples ? sampleStories : [];
  const where = s => s.country === 'europe' ? (s.place || 'Europe') : (D[s.country]?.name || '');
  const destLabel = k => k === 'europe' ? 'Europe' : D[k]?.name || k;
  const shortPlace = s => s.country === 'europe' ? (s.place || 'Europe') : (D[s.country]?.short || '');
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
    const href = s.country === 'europe' ? '#europe' : Object.hasOwn(D, s.country) ? `#country/${s.country}` : '';
    const explore = s.country === 'europe' ? 'Explore Europe' : `Explore ${s.country === 'uk' ? 'the ' : ''}${where(s)}`;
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
   endpoint: a form service URL that accepts a JSON POST
   whatsapp: the number in international format, digits only (for example 94XXXXXXXXX)
   email:    the address that should receive requests */
const CONTACT = {endpoint: '', whatsapp: '', email: ''};
(function booking() {
  const formEl = $('book-form'), done = $('book-done'), error = $('book-error');
  const destinations = [...keys.map(k => [k, D[k].name]), ['europe', 'Europe'], ['unsure', 'Not sure yet']];
  $('book-destination').innerHTML = destinations.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  $('book-level').innerHTML = options([...levels, 'Not sure yet'], 'Bachelor’s degree');
  $('book-start').innerHTML = options(['Within 6 months', '6–12 months', 'More than 12 months', 'Not sure yet'], '6–12 months');
  function summary(v) {
    const dest = destinations.find(([k]) => k === v.destination)?.[1] || 'Not sure yet';
    return `Consultation request\nName: ${v.name}\nPhone: ${v.phone}\nDestination: ${dest}\nStudy level: ${v.level}\nHoping to start: ${v.start}${v.parent ? '\nRequested by a parent or guardian' : ''}`;
  }
  function finish(html) {
    formEl.hidden = true;
    done.innerHTML = html;
    done.hidden = false;
    done.focus();
  }
  formEl.addEventListener('submit', async e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(formEl));
    v.name = (v.name || '').trim();
    v.phone = (v.phone || '').trim();
    const digits = v.phone.replace(/\D/g, '');
    const problems = [];
    if (!v.name) problems.push(['name', 'Add your name.']);
    if (digits.length < 9 || digits.length > 15 || /[^\d\s+()-]/.test(v.phone)) problems.push(['phone', 'Add a phone number we can call or message, with at least 9 digits.']);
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
    if (CONTACT.endpoint) {
      const button = formEl.querySelector('[type=submit]');
      button.setAttribute('aria-disabled', 'true');
      button.textContent = 'Sending…';
      try {
        const res = await fetch(CONTACT.endpoint, {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body: JSON.stringify({...v, message: text})});
        if (!res.ok) throw new Error(res.status);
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
      open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
      finish(`<span class="done-mark" aria-hidden="true"></span><h3>Nearly done, ${first}.</h3><p>Your message is ready in WhatsApp. Press send there to finish your request.</p>`);
      return;
    }
    if (CONTACT.email) {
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
  sel.innerHTML = countryOptions('uk');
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
    const cur = D[sel.value].currency;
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
    // Decode background photos before they scroll into view, so painting them never stalls a frame.
    const early = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        early.unobserve(e.target);
        e.target.querySelectorAll('.bleed img').forEach(img => { img.loading = 'eager'; img.decode?.().catch(() => {}); });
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
  let started = false;
  async function loadRest() {
    if (started || frugal()) return;
    started = true;
    for (const img of document.querySelectorAll('#homepage .bleed img')) {
      if (img.loading === 'lazy') img.loading = 'eager';
      await arrived(img);
    }
  }
  const idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, {timeout:3000}) : setTimeout(fn, 300));
  document.addEventListener('hero-loaded', () => idle(loadRest), {once:true});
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
    if (k && Object.hasOwn(D, k)) warm(`assets/scene-${k}-1600w.webp 1600w, assets/scene-${k}-2048w.webp 2048w`, '100vw');
  }
  document.addEventListener('pointerover', intent, {passive:true});
  document.addEventListener('focusin', intent);
  document.addEventListener('touchstart', intent, {passive:true});
  return {themeSettled, watch};
})();

/* ---------- Smooth scrolling ----------
   A mouse wheel or trackpad glides the page toward where the scroll is heading instead of stepping, so the hero
   scenes and section backgrounds move in one continuous motion. The browser's own scrolling stays in charge of
   touch, keys, the scrollbar, find-in-page and links: the glide steps aside the moment anything else moves the
   page. It is off with reduced motion, for zoom (Ctrl or ⌘ with the wheel) and sideways scrolling, while a dialog
   is open, and inside anything that scrolls on its own (menus, the stories list, the start-month planner).
   parallax.js waits for the glide to end (busy, smooth-scroll-end) before it settles the hero on a scene. */
window.smoothScroll = (() => {
  const doc = document.documentElement;
  const TAU = 110; // ms; the glide covers 95% of the distance in about a third of a second
  let target = 0, y = 0, frame = 0, last = 0, written = null, gliding = false, max = 0;
  const clampY = v => Math.max(0, Math.min(max, v));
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
    frame = 0; last = 0; written = null;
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
  addEventListener('wheel', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || motionIsReduced()) return;
    if (!e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (document.querySelector('dialog[open]')) return;
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight * .9 : 1);
    if (scrollsItself(e.target, dy)) return;
    e.preventDefault();
    if (!gliding) { y = target = scrollY; gliding = true; }
    max = doc.scrollHeight - innerHeight; // measured once per wheel movement, not every frame
    target = clampY(target + dy);
    if (!frame) frame = requestAnimationFrame(step);
  }, {passive:false});
  return {busy: () => gliding, stop};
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
    if (destination && Object.hasOwn(D, destination)) active = destination;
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
    ['.dest-switch .route-pick', null], ['.dest-gallery', 'scale'], ['.dest-official', null], ['.dest-cta', 'scale']
  ];
  for (const [sel, kind] of groups) document.querySelectorAll(sel).forEach((el, i) => {
    if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal', kind || ''); el.style.setProperty('--d', el.style.getPropertyValue('--d') || i % 4); }
  });
  document.querySelectorAll('.bento-tools .tool').forEach((el,i) => { if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal',''); el.style.setProperty('--d', i); } });
  document.querySelectorAll('.page:not(.hide) [data-reveal]:not(.is-in)').forEach(el => reveal ? reveal.observe(el) : el.classList.add('is-in'));
}

/* ---------- Start ---------- */
let routed = false;
function renderLocation() {
  route();
  routed = true;
  markReveals();
  updateHeader(true);
}
addEventListener('hashchange', renderLocation);
reducedMotion.addEventListener('change', syncMotionPreference);
syncMotionPreference();
document.addEventListener('DOMContentLoaded', () => {
  if (location.hash.startsWith('#destination-') && document.readyState !== 'complete') addEventListener('load', renderLocation, {once:true});
  else renderLocation();
}, {once:true});
