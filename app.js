/* edventure website · v1.0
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
function photoSource(country, number) {
  return `assets/lf-${country}-${number}.webp`;
}
function photo(x, i, index = 0) {
  const id = `${x}-${i}`;
  return `<figure style="--i:${index}"><button class="gallery-photo" type="button" data-photo="${id}" aria-label="Open image: ${esc(photoAlt[id])}"><img data-country="${x}" src="${photoSource(x,i)}" width="828" height="462" loading="lazy" decoding="async" alt=""><span class="gallery-cap" aria-hidden="true"><b>${D[x].name}</b><span>${photoAlt[id]}</span></span><span class="gallery-zoom" aria-hidden="true">+</span></button></figure>`;
}
function gallery(k) {
  for (const filter of $('galleryfilters').children) filter.setAttribute('aria-pressed', String(filter.dataset.gallery === k));
  const items = k === 'all' ? [1,2,3].flatMap(i => keys.map(x => [x, i])) : [1,2,3].map(i => [k, i]);
  $('gallery').innerHTML = items.map(([x,i], n) => photo(x, i, n)).join('');
  $('gallery').classList.toggle('gallery-all', k === 'all');
  $('gallery-status').textContent = `${items.length} campus images · ${k === 'all' ? 'All destinations' : D[k].name}`;
}

/* ---------- Destination pages ---------- */
function renderCountry(k) {
  const d = D[k];
  active = k;
  $('countrycontent').innerHTML = `
  <section class="subhero" data-country="${k}">
    <img fetchpriority="high" width="828" height="462" src="${photoSource(k,1)}" alt="${esc(photoAlt[k + '-1'])}">
    <div>
      <p class="eyebrow">${d.name}</p>
      <h1>Study in ${k === 'uk' ? 'the ' : ''}${d.name}.</h1>
      <p>${d.intro}</p>
      <div class="actions"><button class="button button-lime" type="button" data-tool="path">Find my study path</button><button class="button button-quiet" type="button" data-tool="budget">Plan my budget</button></div>
    </div>
  </section>
  <div class="subnav"><a class="pill" href="#explore">← All destinations</a>${keys.filter(x => x !== k).map(x => `<a class="pill" href="#country/${x}">${D[x].name}</a>`).join('')}<a class="pill" href="#europe">Europe</a></div>
  <section class="section">
    <div class="section-head split"><div><p class="eyebrow">Course and campus fit</p><h2>${d.desc}</h2></div><p class="lede">Shortlist two courses and compare the details you’d notice in an ordinary week.</p></div>
    <div class="facts"><div><strong>Student cities to explore</strong><span>${d.cities}</span></div><div><strong>Local currency</strong><span>${d.currency}. Convert at a rate you’ve checked with your bank.</span></div><div><strong>Ask the provider</strong><span>${d.life}</span></div></div>
    <div class="subpage-gallery gallery">${[1,2,3].map((i,n) => photo(k, i, n)).join('')}</div>
  </section>
  <section class="section" aria-label="Student immigration guidance">
    <div class="visa-guide"><div><p class="eyebrow">Before you apply</p><h2>Check the official requirements.</h2></div><div><p>${d.visa}</p><a href="${d.official}" target="_blank" rel="noopener noreferrer">${d.officialLabel} <span aria-hidden="true">↗</span></a>${d.checklist ? `<a href="${d.checklist}" target="_blank" rel="noopener noreferrer">Australian document checklist <span aria-hidden="true">↗</span></a>` : ''}</div></div>
  </section>
  <section class="section">
    <div class="section-head split"><div><p class="eyebrow">Planning tools</p><h2>Plan your study journey.</h2></div><p class="lede">Estimate costs, work back from your preferred intake and organise the questions you’ll ask your provider.</p></div>
    <div class="bento-tools country-tools">${toolInfo.map(toolCard).join('')}</div>
  </section>
  <section class="section"><div class="country-cta"><div><h2>Ready for the next step?</h2><p>Prepare your questions and study preferences before your first conversation.</p></div><button class="button button-lime" type="button" data-tool="consult">Prepare a consultation</button></div></section>`;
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
    if (isCountry) renderCountry(country);
    else if (!content.querySelector('#europe-plan')) {
      const guide = $('europe-guide').content.cloneNode(true);
      guide.querySelector('img').src = $('scene-panel-europe').querySelector('.scene-landscape img').currentSrc || 'assets/scene-europe.webp';
      content.replaceChildren(guide);
    }
    document.title = isCountry ? `Study in ${D[country].name} | edventure` : 'Study across Europe | edventure';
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
    window.scrollTo({top:0,behavior:'instant'});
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
  full.src = photoSource(country, number);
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

/* ---------- Start here: question explorer ---------- */
const asks = [
  {q:'Which country fits my course?', title:'Choose the course first. The country follows.',
   body:'Two programmes with the same title can teach very different things. Compare the compulsory modules, how you’ll be assessed and what graduates go on to do. Then look at the city around the course: rent, the commute and the place you’d spend the next few years.',
   advice:'Shortlist two courses in different places and give them the same five questions. The differences show up quickly.',
   tool:'path', cta:'Find my study path', viz:'route'},
  {q:'What will my first year cost in rupees?', title:'Count every line, not just tuition.',
   body:'A first-year budget has three parts: tuition after any scholarship, living costs such as rent, food and transport, and one-off costs like flights, visa fees and insurance. Work in the destination currency first, then convert at a rate you’ve checked.',
   advice:'Exchange rates move. Leave some room in your plan, and check what financial evidence your visa route asks for on the official website.',
   tool:'budget', cta:'Open the fund estimator', viz:'cost'},
  {q:'When should I start preparing?', title:'Work back from the month you want to start.',
   body:'English tests, transcripts, references and visa documents all take time to arrange. Starting about a year ahead gives each step room to breathe. Your provider’s published deadlines set the real dates.',
   advice:'Enter your intended intake in the planner. You’ll get a month-by-month outline that you can adjust as dates are confirmed.',
   tool:'timeline', cta:'Build my timeline', viz:'time'},
  {q:'Which documents will I need?', title:'Gather the common ones early.',
   body:'Most applications ask for a passport, academic certificates and transcripts, a personal statement and, where required, English test results. Visa applications usually add financial evidence. The exact list depends on your provider, course and visa route.',
   advice:'Always work from the official checklist for your destination. Our checklist helps you track progress. It doesn’t replace theirs.',
   tool:'checklist', cta:'Open the document checklist', viz:'docs'},
  {q:'Am I ready to apply?', title:'See where you stand in two minutes.',
   body:'Readiness isn’t one big yes or no. It’s five smaller areas: academic documents, English preparation, finances, programme research and the application itself. Knowing which one is behind tells you what to work on this week.',
   advice:'Mark each area honestly. A clear “not started” is more useful than a hopeful “in progress”.',
   tool:'readiness', cta:'Check my readiness', viz:'ready'}
];
function vizMarkup(kind) {
  if (kind === 'route') {
    const pins = [[80,120,'Course','What you’ll learn'],[260,60,'City','Where you’ll live'],[440,110,'Cost','What it adds up to']];
    const d = 'M80 120 C 150 120, 170 60, 260 60 S 380 110, 440 110';
    return `<svg viewBox="0 0 520 180" role="img" aria-label="Route from course, to city, to cost"><path class="route" d="${d}"/><path class="route-live" d="${d}"/>${pins.map(([x,y,a,b],i) => `<g class="pop" style="--d:${300 + i*380}"><circle class="${i === 0 ? 'pin-on' : 'pin'}" cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y - 20}" text-anchor="middle">${a}</text><text class="muted-t" x="${x}" y="${y + 30}" text-anchor="middle">${b}</text></g>`).join('')}</svg>`;
  }
  if (kind === 'cost') {
    return `<div class="viz-bars" role="img" aria-label="A first-year budget split into tuition, living costs and one-off costs"><div class="viz-bar"><span class="seg-0" style="width:52%;--d:200"></span><span class="seg-1" style="width:34%;--d:550"></span><span class="seg-2" style="width:14%;--d:850"></span></div><ul class="viz-legend"><li><i class="seg-0"></i>Tuition after scholarship</li><li><i class="seg-1"></i>Living costs</li><li><i class="seg-2"></i>One-off costs</li></ul><p class="note" style="margin:0">Proportions are illustrative. Your own figures will differ.</p></div>`;
  }
  if (kind === 'time') {
    const marks = [[12,'Research'],[9,'Tests'],[6,'Apply'],[3,'Visa'],[1,'Pack'],[0,'Start']];
    const x = n => 40 + (12 - n) * (440 / 12);
    return `<svg viewBox="0 0 520 180" role="img" aria-label="Twelve-month timeline from research to start"><path class="route" d="M40 90 H480"/><path class="route-live" d="M40 90 H480"/>${Array.from({length:13}, (_,i) => `<line x1="${40 + i*440/12}" x2="${40 + i*440/12}" y1="84" y2="96" stroke="currentColor" stroke-opacity=".25"/>`).join('')}${marks.map(([n,l],i) => `<g class="pop" style="--d:${250 + i*200}"><circle class="${n === 0 ? 'pin-on' : 'pin'}" cx="${x(n)}" cy="90" r="${n === 0 ? 10 : 7}"/><text x="${x(n)}" y="${i % 2 ? 128 : 62}" text-anchor="middle">${l}</text><text class="muted-t" x="${x(n)}" y="${i % 2 ? 146 : 44}" text-anchor="middle">${n ? n + ' mo before' : 'Intake'}</text></g>`).join('')}</svg>`;
  }
  if (kind === 'docs') {
    return `<div class="viz-docs" role="img" aria-label="Four common application documents">${['Passport','Transcripts','English test','Personal statement'].map(t => `<div class="doc"><b>${t}</b><i></i><i></i><i></i><span class="tick" aria-hidden="true">✓</span></div>`).join('')}</div>`;
  }
  const cols = [['Academic',62],['English',38],['Finance',50],['Research',78],['Application',28]];
  return `<div class="viz-ready" role="img" aria-label="Five readiness areas shown as bars">${cols.map(([l,h],i) => `<div class="ready-col"><span style="--h:${h * 1.3}px;--d:${150 + i*130}"></span>${l}</div>`).join('')}</div>`;
}
$('ask-tabs').innerHTML = asks.map((a,i) => `<button class="ask-tab" type="button" role="tab" id="ask-tab-${i}" aria-controls="ask-panel-${i}" aria-selected="false" tabindex="-1"><span class="node" aria-hidden="true"></span><span>${a.q}</span><span class="arrow" aria-hidden="true">→</span></button>`).join('');
$('ask-panels').innerHTML = asks.map((a,i) => `<div class="ask-panel" role="tabpanel" id="ask-panel-${i}" aria-labelledby="ask-tab-${i}" hidden><div class="viz">${vizMarkup(a.viz)}</div><h3>${a.title}</h3><p>${a.body}</p><div class="advice"><span class="badge" aria-hidden="true">${toolIcon('consult',16)}</span><div><b>Our advice</b><p>${a.advice}</p></div></div><button class="button" type="button" data-tool="${a.tool}">${a.cta}</button></div>`).join('');
let askIndex = -1;
function setAsk(index, focus = false) {
  if (index === askIndex) return;
  askIndex = index;
  [...$('ask-tabs').children].forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
  });
  [...$('ask-panels').children].forEach((panel, i) => {
    panel.hidden = i !== index;
    panel.classList.toggle('is-active', i === index);
  });
  if (focus) $('ask-tabs').children[index].focus();
}
$('ask-tabs').addEventListener('click', e => {
  const tab = e.target.closest('.ask-tab');
  if (tab) setAsk([...tab.parentElement.children].indexOf(tab));
});
$('ask-tabs').addEventListener('keydown', e => {
  const move = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1}[e.key];
  if (move) { e.preventDefault(); setAsk((askIndex + move + asks.length) % asks.length, true); }
  if (e.key === 'Home') { e.preventDefault(); setAsk(0, true); }
  if (e.key === 'End') { e.preventDefault(); setAsk(asks.length - 1, true); }
});
setAsk(0);

/* ---------- Destination explorer ---------- */
const destRows = [
  ...keys.map(k => ({href:`#country/${k}`, name:D[k].name, q:D[k].desc, cur:D[k].currency, cities:D[k].cities.split(' · ').slice(0,2).join(' · '), img:photoSource(k, 1)})),
  {href:'#europe', name:'Europe', q:'Which language will you study in?', cur:'EUR and more', cities:'Many cities', img:'assets/scene-europe-1600w.webp'}
];
const arrowSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
$('dest-list').innerHTML = destRows.map((r,i) => `<a class="dest-row" href="${r.href}" data-img="${r.img}" data-reveal style="--d:${i}"><img class="dest-thumb" src="${r.img}" alt="" loading="lazy" width="64" height="64"><span class="dest-num">${String(i + 1).padStart(2,'0')}</span><span class="dest-name">${r.name}</span><p class="dest-q">${r.q}</p><span class="dest-meta"><span class="chip">${r.cur}</span><span class="chip chip-quiet">${r.cities}</span></span><span class="dest-go">${arrowSvg}</span></a>`).join('');
$('mega-grid').innerHTML = destRows.map(r => `<a class="mega-card" href="${r.href}"><span class="thumb"><img src="${r.img}" alt="" loading="lazy" width="828" height="462"></span><b>${r.name}</b><small>${r.q}</small></a>`).join('');
$('sheet-dests').innerHTML = destRows.map(r => `<a class="sheet-dest" href="${r.href}"><img src="${r.img}" alt="" loading="lazy" width="828" height="462">${r.name}</a>`).join('');

(function destinationPreview() {
  const preview = $('dest-preview');
  const img = preview.querySelector('img');
  let x = 0, y = 0, tx = 0, ty = 0, frame = 0, shown = false, lastX = 0;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  function loop() {
    frame = 0;
    x += (tx - x) * .18; y += (ty - y) * .18;
    const rot = Math.max(-8, Math.min(8, (tx - lastX) * .4));
    lastX += (tx - lastX) * .2;
    preview.style.setProperty('--px', `${x}px`);
    preview.style.setProperty('--py', `${y}px`);
    preview.style.setProperty('--rot', `${rot.toFixed(2)}deg`);
    if (shown && (Math.abs(tx - x) > .5 || Math.abs(ty - y) > .5 || Math.abs(tx - lastX) > .5)) frame = requestAnimationFrame(loop);
  }
  $('dest-list').addEventListener('pointermove', e => {
    if (!fine.matches || motionIsReduced()) return;
    const row = e.target.closest('.dest-row');
    if (!row) return;
    tx = e.clientX + 24; ty = e.clientY - 110;
    if (!shown) { x = tx; y = ty; lastX = tx; }
    if (img.getAttribute('src') !== row.dataset.img) img.src = row.dataset.img;
    shown = true;
    preview.classList.add('show');
    if (!frame) frame = requestAnimationFrame(loop);
  });
  $('dest-list').addEventListener('pointerleave', () => { shown = false; preview.classList.remove('show'); });
  addEventListener('scroll', () => { if (shown) { shown = false; preview.classList.remove('show'); } }, {passive:true});
})();

/* ---------- A day on campus ---------- */
const dayStops = [
  {time:'08:30', title:'Getting to campus', img:'assets/lf-ca-2.webp', pos:'50% 40%',
   body:'Ten minutes on foot or fifty minutes on two buses changes your whole week. Cheaper rent further out can cost you in travel and time.',
   ask:'How do most students get to this campus, and what does a monthly travel pass cost?'},
  {time:'11:00', title:'Reading between lectures', img:'assets/cm-library.webp', pos:'50% 35%',
   body:'Independent study is a big part of most courses abroad. You’ll spend real hours in libraries and study spaces, so it helps to know what’s available.',
   ask:'How many contact hours does the course have each week, and where do students usually study?'},
  {time:'13:00', title:'Lunch on the lawn', img:'assets/lf-au-3.webp', pos:'50% 30%',
   body:'Friendships often start in ordinary moments: a shared table, a queue, a society stall. A campus where people linger makes that easier.',
   ask:'What student societies and international student groups are active on this campus?'},
  {time:'15:30', title:'Group project', img:'assets/lf-nz-1.webp', pos:'50% 50%',
   body:'Many courses assess you through group work, presentations and practical projects as well as exams. That can feel new if you’re used to written exams.',
   ask:'How is the course assessed, and how much of the grade comes from group work?'},
  {time:'18:30', title:'Evenings and weekends', img:'assets/cm-uk-2.webp', pos:'50% 35%',
   body:'Part-time work, clubs, cooking for yourself and calling home all need a place in your week. Work conditions depend on your visa, so check them on the official site.',
   ask:'What support does the university offer for wellbeing, careers and part-time job searching?'}
];
$('day-media').innerHTML = dayStops.map(s => `<img src="${s.img}" alt="" loading="lazy" style="object-position:${s.pos}">`).join('');
$('day-panels').innerHTML = dayStops.map(s => `<div class="day-panel" hidden><p class="day-time">${s.time}</p><h3>${s.title}</h3><p>${s.body}</p><div class="ask-them"><b>Ask the university</b><p>${s.ask}</p></div></div>`).join('');
$('day-stops').innerHTML = dayStops.map((s,i) => `<button class="day-stop" type="button" aria-pressed="false" aria-label="${s.time}, ${s.title}"><i aria-hidden="true"></i><span>${s.time}</span></button>`).join('');
let dayIndex = -1;
function setDay(index) {
  if (index === dayIndex) return;
  dayIndex = index;
  [...$('day-media').children].forEach((img,i) => img.classList.toggle('current', i === index));
  $('day-media').dataset.time = dayStops[index].time;
  [...$('day-panels').children].forEach((p,i) => { p.hidden = i !== index; p.classList.toggle('is-active', i === index); });
  [...$('day-stops').children].forEach((b,i) => { b.setAttribute('aria-pressed', String(i === index)); b.classList.toggle('passed', i < index); });
  $('day-stops').style.setProperty('--day-p', index / (dayStops.length - 1));
}
$('day-stops').addEventListener('click', e => {
  const b = e.target.closest('.day-stop');
  if (b) setDay([...b.parentElement.children].indexOf(b));
});
$('day-stops').addEventListener('keydown', e => {
  const move = {ArrowRight:1, ArrowLeft:-1}[e.key];
  if (!move) return;
  e.preventDefault();
  const next = Math.max(0, Math.min(dayStops.length - 1, dayIndex + move));
  setDay(next);
  $('day-stops').children[next].focus();
});
setDay(0);

/* ---------- FAQ ---------- */
const faqs = [
  ['Do I need an English language test?',
   '<p>It depends on the university, the course and sometimes the visa route. Some providers accept certain previous study in English. Others ask for a specific test and minimum score.</p><p>Check which tests and scores your shortlisted courses accept before you book, so you only need to sit one test.</p>'],
  ['Is a foundation or pathway programme a step back?',
   '<p>Not necessarily. If your current qualifications don’t meet direct entry, a foundation or pathway programme can be the right bridge.</p><p>Ask how students move on to the degree, which grades they need to progress and whether progression is guaranteed or competitive.</p>'],
  ['How many universities should I apply to?',
   '<p>There’s no magic number. A balanced shortlist usually includes courses where you comfortably meet the entry criteria and one or two that would stretch you.</p><p>Each application takes time to do well, so a focused list of courses you’ve researched properly beats a long list of names.</p>'],
  ['Can I work while I study?',
   '<p>Work conditions depend on the destination, your visa and your course, and they can change. Read the current conditions on the official immigration website for your destination.</p><p>When you plan your budget, don’t count on income you haven’t secured yet.</p>'],
  ['Are scholarships available?',
   '<p>Some universities, governments and organisations offer scholarships, but availability, value and eligibility vary widely and change each year.</p><p>Check each provider’s own scholarships page and note the deadline, which can be earlier than the application deadline. Plan your budget without an award until you have it confirmed in writing.</p>'],
  ['How can I check that a university can enrol international students?',
   '<p>Each destination keeps an official record. In the UK, search the <a href="https://www.gov.uk/government/publications/register-of-licensed-sponsors-students" target="_blank" rel="noopener noreferrer">register of licensed student sponsors</a>. In Australia, look the provider up on <a href="https://cricos.education.gov.au/" target="_blank" rel="noopener noreferrer">CRICOS</a>. In Canada, check the <a href="https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html" target="_blank" rel="noopener noreferrer">list of designated learning institutions</a>.</p><p>For New Zealand, read <a href="https://www.immigration.govt.nz/visas/fee-paying-student-visa/" target="_blank" rel="noopener noreferrer">Immigration New Zealand’s student visa guidance</a> and ask the provider to confirm it can enrol international students.</p>'],
  ['Should my family be part of the planning?',
   '<p>Usually, yes. If family members are helping to pay, or simply care about where you’ll be, they’ll have questions too.</p><p>Save your budget and consultation summaries from the tools on this page and go through them together. Decisions feel lighter when everyone has seen the same numbers.</p>']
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

/* ---------- Application journey ---------- */
const journeyStages = [
  ['Consultation','Bring your big questions','What would you love to study? What can you spend? When could you leave? Put your goals and the questions you’ve been saving into a short summary to bring to your first conversation.','consult','Prepare my consultation'],
  ['Programme and university selection','Picture your week on campus','Look at the modules you’ll actually take, what rent might cost and how you’d get to class. Shortlist courses you’d be excited to attend, then check the university’s published entry criteria.','path','Find my study path'],
  ['Application submission','Give every deadline a place','Work back from your intended intake. Leave time to request transcripts and references, check each university’s submission instructions and save a copy of what you send.','timeline','Build my timeline'],
  ['Visa preparation','Get your documents in order','Use the destination’s official immigration guidance to see what applies to you. Keep track of the documents you have, the ones you still need and the questions you need to clarify.','checklist','Open my document checklist'],
  ['Pre-departure','Plan your first 48 hours','Decide where you’ll stay, how you’ll get there from the airport and what you’ll need to pay for when you arrive. Keep your arrival instructions and important documents easy to reach.','budget','Review my budget'],
  ['Start your edventure','Make campus feel like yours','Find your classrooms, go to orientation and learn where to ask for help. Pick one club, study group or campus event to try in your first week. One familiar face can make the next day easier.','readiness','Explore campus life','#campus']
];
let journeyStage = -1;
let journeyFrame = 0;
const journeyStory = $('journey-story');
const journeyTrack = $('journey-track');
const journeyScrubber = $('journey-scrubber');
const journeyScenes = journeyStory.querySelectorAll('.journey-scenes img');
const journeyDetail = $('journey-detail');
const lastJourneyStage = journeyStages.length - 1;
journeyTrack.style.setProperty('--journey-intervals', lastJourneyStage);
journeyScrubber.max = lastJourneyStage;
journeyScrubber.insertAdjacentHTML('beforebegin', `<div class="journey-nodes" aria-hidden="true">${journeyStages.map((_,i) => `<i style="left:${i / lastJourneyStage * 100}%"></i>`).join('')}</div>`);
const journeyNodes = journeyStory.querySelectorAll('.journey-nodes i');
journeyDetail.innerHTML = journeyStages.map(([stage, title, description, tool, label, link]) => {
  const action = link ? `<a class="button button-lime" href="${link}">${label}</a>` : `<button class="button button-lime" type="button" data-tool="${tool}">${label}</button>`;
  return `<div class="journey-panel" aria-hidden="true" inert><p class="journey-kicker">${stage}</p><h3>${title}</h3><p class="journey-description">${description}</p>${action}</div>`;
}).join('');
function setJourney(index) {
  if (index === journeyStage || !journeyStages[index]) return;
  journeyStage = index;
  $('journey-position').textContent = `Step ${index + 1} of ${journeyStages.length}`;
  journeyScenes.forEach((img, i) => img.classList.toggle('current', i === index));
  for (const [i, panel] of [...journeyDetail.children].entries()) {
    panel.inert = i !== index;
    panel.setAttribute('aria-hidden', String(panel.inert));
  }
  for (const button of $('journey-steps').children) button.setAttribute('aria-pressed', String(+button.dataset.stage === index));
  $('journey-prev').setAttribute('aria-disabled', String(index === 0));
  $('journey-next').setAttribute('aria-disabled', String(index === lastJourneyStage));
}
function paintJourney(position) {
  const bounded = Math.max(0, Math.min(lastJourneyStage, position));
  journeyScrubber.value = bounded;
  journeyScrubber.style.setProperty('--journey-progress', `${100 * bounded / lastJourneyStage}%`);
  journeyNodes.forEach((n, i) => n.classList.toggle('passed', i <= bounded + .001));
  setJourney(Math.round(bounded));
}
function journeyScrollPosition() {
  const inset = Number.parseFloat(getComputedStyle(journeyStory).top) || 0;
  return {start: scrollY + journeyTrack.getBoundingClientRect().top - inset, travel: journeyTrack.offsetHeight - journeyStory.offsetHeight};
}
function moveJourney(position) {
  if (position < 0 || position > lastJourneyStage) return;
  if (journeyTrack.classList.contains('journey-scroll-linked')) {
    const {start, travel} = journeyScrollPosition();
    window.scrollTo({top: start + travel * position / lastJourneyStage, behavior: 'instant'});
  }
  paintJourney(position);
}
function queueJourneyScroll() {
  if (journeyFrame || !journeyTrack.classList.contains('journey-scroll-linked')) return;
  journeyFrame = requestAnimationFrame(() => {
    journeyFrame = 0;
    const bounds = journeyTrack.getBoundingClientRect();
    if (!bounds.height || bounds.top >= innerHeight || bounds.bottom <= 0) return;
    const {start, travel} = journeyScrollPosition();
    if (travel > 0) paintJourney((scrollY - start) / travel * lastJourneyStage);
  });
}
function syncJourneyScroll() {
  if (!journeyStory.offsetHeight) return;
  const page = getComputedStyle(document.documentElement);
  const inset = Number.parseFloat(page.getPropertyValue('--nav-gap')) + Number.parseFloat(page.getPropertyValue('--nav-shell-height')) + 16;
  const fits = journeyStory.offsetHeight + inset + 8 <= innerHeight;
  journeyTrack.classList.toggle('journey-scroll-linked', fits && !motionIsReduced() && CSS.supports('position','sticky'));
  queueJourneyScroll();
}
journeyScrubber.addEventListener('input', () => moveJourney(journeyScrubber.valueAsNumber));
journeyScrubber.addEventListener('keydown', event => {
  let position;
  if (event.key === 'Home') position = 0;
  else if (event.key === 'End') position = lastJourneyStage;
  else if (['ArrowRight','ArrowDown','PageDown'].includes(event.key)) position = journeyStage + 1;
  else if (['ArrowLeft','ArrowUp','PageUp'].includes(event.key)) position = journeyStage - 1;
  else return;
  event.preventDefault();
  moveJourney(position);
});
$('journey-steps').innerHTML = journeyStages.map(([label], index) => `<button type="button" class="journey-chapter" data-stage="${index}" aria-label="${label}" aria-controls="journey-detail"><span class="journey-chapter-number" aria-hidden="true">${String(index + 1).padStart(2,'0')}</span><span class="journey-chapter-label">${label}</span></button>`).join('');
$('journey-prev').onclick = () => moveJourney(journeyStage - 1);
$('journey-next').onclick = () => moveJourney(journeyStage + 1);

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

const spyMap = {explore:'dest-trigger', start:'start', journey:'journey', tools:'tools', campus:'campus', faq:'faq'};
const spy = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const key = spyMap[entry.target.id];
    const link = key === 'dest-trigger' ? destTrigger : navLinks.querySelector(`[data-spy="${key}"]`);
    setSpy(link || null);
  }
}, {rootMargin:'-45% 0px -50% 0px'}) : null;
function setSpy(link) {
  spyTarget = link;
  navLinks.querySelectorAll('.nav-link').forEach(l => l.toggleAttribute('aria-current', false));
  if (link && link.tagName === 'A') link.setAttribute('aria-current', 'true');
  if (!navLinks.matches(':hover')) placeIndicator(link);
}
['destinations','start','explore','journey','tools','campus','approach','faq','contact'].forEach(id => { if ($(id)) spy?.observe($(id)); });
const spyNone = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) setSpy(null);
}, {rootMargin:'-45% 0px -50% 0px'});
['destinations','approach','contact'].forEach(id => spyNone.observe($(id)));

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
  const heroBottom = onHome ? $('destinations').getBoundingClientRect().bottom : 0;
  const shellBottom = header.querySelector('.nav-shell').getBoundingClientRect().bottom;
  const menuOpen = $('menu').getAttribute('aria-expanded') === 'true' || destTrigger.getAttribute('aria-expanded') === 'true';
  header.classList.toggle('on-dark', onHome && heroBottom > shellBottom && !menuOpen);
  const pastHero = !onHome || heroBottom < 0;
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
  $('europe-night').media = dark ? 'all' : 'not all';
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
  document.startViewTransition(() => setTheme(dark));
});
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
setTheme((storage.get('evtheme') || (systemTheme.matches ? 'dark' : 'light')) === 'dark');
systemTheme.addEventListener('change', e => { if (!storage.get('evtheme')) setTheme(e.matches); });

/* ---------- Global clicks ---------- */
$('galleryfilters').innerHTML = ['all', ...keys].map(key => `<button type="button" class="pill" data-gallery="${key}" aria-pressed="false">${key === 'all' ? 'All destinations' : D[key].name}</button>`).join('');
document.addEventListener('click', event => {
  const control = event.target.closest('[data-tool],[data-gallery],[data-photo],[data-close],[data-stage],#exportresult,#exportcheck');
  if (!control) return;
  if (control.dataset.tool) {
    const destination = control.closest('[data-destination]')?.dataset.destination;
    if (destination && Object.hasOwn(D, destination)) active = destination;
    openTool(control.dataset.tool);
  }
  if (control.dataset.gallery) gallery(control.dataset.gallery);
  if (control.dataset.photo) openPhoto(control);
  if (control.dataset.stage !== undefined) moveJourney(+control.dataset.stage);
  if (control.hasAttribute('data-close')) $('modal').close();
  if (control.id === 'exportresult') downloadText(`edventure-${currentTool}.txt`, exportText);
  if (control.id === 'exportcheck') downloadText('edventure-checklist.txt', [...document.querySelectorAll('[data-check]')].map(x => `${x.checked ? '[x]' : '[ ]'} ${x.parentElement.textContent.trim()}`).join('\n'));
});
document.addEventListener('change', event => { if (event.target.hasAttribute('data-check')) updateCheck(); });
$('closemodal').onclick = () => $('modal').close();
$('modal').addEventListener('click', dismissOnBackdrop);
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  const target = $('homepage').classList.contains('hide') ? $('main-content') : $('start');
  focusHeading(target.querySelector('h2') || target);
  target.scrollIntoView({behavior:'instant'});
});

/* ---------- Scroll reveal & route lines ---------- */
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
    ['.section-head', null], ['.ask', 'scale'], ['.bento-feature', 'scale'], ['.day', null],
    ['.gallery-head', null], ['.approach-art', 'scale'],
    ['.faq-intro', null], ['.cta', 'scale'], ['.journey-track', 'scale'], ['.facts > div', null], ['.visa-guide', null], ['.country-cta', 'scale']
  ];
  for (const [sel, kind] of groups) document.querySelectorAll(sel).forEach((el, i) => {
    if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal', kind || ''); el.style.setProperty('--d', el.style.getPropertyValue('--d') || i % 4); }
  });
  document.querySelectorAll('.bento-tools .tool').forEach((el,i) => { if (!el.hasAttribute('data-reveal') && !el.classList.contains('is-in')) { el.setAttribute('data-reveal',''); el.style.setProperty('--d', i); } });
  document.querySelectorAll('.page:not(.hide) [data-reveal]:not(.is-in)').forEach(el => reveal ? reveal.observe(el) : el.classList.add('is-in'));
}
const routeList = $('route-list');
function paintRoute() {}
document.querySelectorAll('.step').forEach((el,i) => { el.setAttribute('data-reveal',''); el.style.setProperty('--d', i); });

/* ---------- Start ---------- */
function renderLocation() {
  route();
  markReveals();
  updateHeader(true);
}
addEventListener('hashchange', renderLocation);
reducedMotion.addEventListener('change', syncMotionPreference);
syncMotionPreference();
gallery('all');
paintJourney(0);
paintRoute();
addEventListener('scroll', queueJourneyScroll, {passive:true});
addEventListener('resize', syncJourneyScroll, {passive:true});
reducedMotion.addEventListener('change', syncJourneyScroll);
if ('ResizeObserver' in window) new ResizeObserver(syncJourneyScroll).observe(journeyStory);
syncJourneyScroll();
document.addEventListener('DOMContentLoaded', () => {
  if (location.hash.startsWith('#destination-') && document.readyState !== 'complete') addEventListener('load', renderLocation, {once:true});
  else renderLocation();
}, {once:true});
