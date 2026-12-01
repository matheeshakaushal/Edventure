/* edventure inquiries and leads (v1.20)
   One file for everything about a consultation request after the visitor presses "Request my consultation":
   checking it, writing it out, and forwarding it to the places the owner chose (an email inbox, a Google Sheet, a CRM,
   or any tool through a webhook). Shared by the host's functions (functions/api/inquiry.js and
   functions/api/inquiries/), the admin on a computer (tools/admin-server.js) and the admin itself (which shows each
   connector's set-up steps). The demo uses describe() to show what would be sent, and sends nothing.
   Secrets (API keys and tokens) never reach the website or the repository: the host keeps them encrypted, and the
   admin only ever sees that one is saved. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EdvLeads = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['booked', 'Consultation booked'], ['applied', 'Applying'], ['closed', 'Closed']];
  const clip = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);

  /* ---------- One request, checked ---------- */
  // body: what the booking form sends. Returns {inquiry} or {error, field}. `now` is the time it arrived (ms).
  function normalize(body, now = Date.now()) {
    const b = body && typeof body === 'object' ? body : {};
    if (clip(b.website, 200)) return {error: 'spam', spam: true};               // a field people never see
    const started = Number(b.t);
    if (started && now - started < 2500) return {error: 'spam', spam: true};     // filled in faster than a person can
    const name = clip(b.name, 80), phone = clip(b.phone, 24), email = clip(b.email, 120).toLowerCase();
    const digits = phone.replace(/\D/g, '');
    if (!name) return {error: 'Add your name.', field: 'name'};
    if (digits.length < 9 || digits.length > 15 || /[^\d\s+()-]/.test(phone)) return {error: 'Add a phone number we can call or message, with at least 9 digits.', field: 'phone'};
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return {error: 'Check the email address, or leave it empty.', field: 'email'};
    const parts = name.split(/\s+/);
    const destination = /^[a-z]{2,12}$/.test(b.destination || '') ? b.destination : 'unsure';
    return {inquiry: {
      id: '', receivedAt: new Date(now).toISOString(), name, firstName: parts.length > 1 ? parts[0] : '', lastName: parts.length > 1 ? parts.slice(1).join(' ') : parts[0],
      phone, email, destination, destinationName: clip(b.destinationName, 60) || (destination === 'unsure' ? 'Not sure yet' : destination.toUpperCase()),
      level: clip(b.level, 60), start: clip(b.start, 60), parent: b.parent === true || b.parent === 'on' || b.parent === 'true',
      page: clip(b.page, 80), source: 'Website booking form', status: 'new', notes: '', forwards: []
    }};
  }
  // A Sri Lankan mobile number written 07X… becomes 947X… for WhatsApp; other numbers keep their country code.
  function whatsappNumber(phone) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (d.length === 10 && d.startsWith('0')) d = '94' + d.slice(1);
    return d;
  }
  function summary(q) {
    return [`New consultation request from the edventure website`, '', `Name: ${q.name}`, `Phone: ${q.phone}`, q.email ? `Email: ${q.email}` : '',
      `Destination: ${q.destinationName}`, `Study level: ${q.level || 'Not given'}`, `Hoping to start: ${q.start || 'Not given'}`,
      `Requested by: ${q.parent ? 'a parent or guardian' : 'the student'}`, `Received: ${q.receivedAt.replace('T', ' ').slice(0, 16)} UTC`].filter(x => x !== '').join('\n');
  }
  // The flat record sent to webhooks, Google Sheets and Zoho Flow: one value per field, easy to map.
  function record(q) {
    return {id: q.id, receivedAt: q.receivedAt, name: q.name, firstName: q.firstName, lastName: q.lastName, phone: q.phone, whatsapp: whatsappNumber(q.phone),
      email: q.email, destination: q.destination, destinationName: q.destinationName, level: q.level, start: q.start,
      requestedBy: q.parent ? 'Parent or guardian' : 'Student', source: q.source, page: q.page, summary: summary(q)};
  }
  const testInquiry = () => normalize({name: 'Test Lead edventure', phone: '0770000000', email: 'test@example.com', destination: 'uk', destinationName: 'United Kingdom', level: 'Master’s degree', start: '6–12 months', page: 'test'}, Date.now()).inquiry;

  /* ---------- Where requests can go ---------- */
  // Each connector: what the owner fills in (secret fields are stored encrypted and never shown again), plain set-up
  // steps, and send(q, cfg, fetch) → {ok, status, detail}. Steps describe each service's own screens; check them there.
  const https = v => /^https:\/\/[^\s]+$/.test(v || '');
  const CONNECTORS = [
    {id: 'email', name: 'Email', kind: 'Notify', what: 'An email for each request, to one or more addresses. Uses Resend, a sending service with a free plan.',
      fields: [{key: 'apiKey', label: 'Resend API key', secret: true, placeholder: 're_…'}, {key: 'to', label: 'Send to', placeholder: 'you@example.com, team@example.com', help: 'One or more addresses, separated by commas.'},
        {key: 'from', label: 'From (optional)', placeholder: 'edventure <onboarding@resend.dev>', help: 'Leave empty to send from Resend’s test address, which can only send to the email you signed up with. To send to anyone, add your domain in Resend and use an address on it.'}],
      steps: ['Create a free account at resend.com.', 'Open API Keys, create a key with “Sending access”, and copy it.', 'Paste it here, add the addresses to send to, switch Email on, and press Send a test lead.'],
      check: c => !c.apiKey ? 'Add the Resend API key.' : !(c.to || '').split(',').every(x => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.trim())) ? 'Check the addresses to send to.' : '',
      requests: (q, c) => [{url: 'https://api.resend.com/emails', method: 'POST', headers: {Authorization: `Bearer ${c.apiKey}`, 'Content-Type': 'application/json'},
        body: JSON.stringify({from: c.from || 'edventure <onboarding@resend.dev>', to: c.to.split(',').map(x => x.trim()).filter(Boolean), subject: `New consultation request: ${q.name} (${q.destinationName})`, text: summary(q), ...(q.email ? {reply_to: q.email} : {})})}]},
    {id: 'sheets', name: 'Google Sheets', kind: 'Keep a list', what: 'A new row in a Google Sheet for each request.',
      fields: [{key: 'url', label: 'Apps Script web app address', placeholder: 'https://script.google.com/macros/s/…/exec'}],
      steps: ['Open a new Google Sheet, then Extensions › Apps Script.', 'Replace everything there with the script below, and save.', 'Press Deploy › New deployment › Web app. Set “Execute as” to Me and “Who has access” to Anyone, then Deploy and allow access.', 'Copy the web app address, paste it here, switch Google Sheets on, and press Send a test lead.'],
      script: "function doPost(e) {\n  var d = JSON.parse(e.postData.contents);\n  var sheet = SpreadsheetApp.getActiveSheet();\n  if (sheet.getLastRow() === 0) sheet.appendRow(['Received', 'Name', 'Phone', 'WhatsApp', 'Email', 'Destination', 'Study level', 'Hoping to start', 'Requested by']);\n  sheet.appendRow([d.receivedAt, d.name, d.phone, d.whatsapp, d.email, d.destinationName, d.level, d.start, d.requestedBy]);\n  return ContentService.createTextOutput('ok');\n}",
      check: c => /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(c.url || '') ? '' : 'Paste the web app address: it starts with https://script.google.com/macros/s/ and ends with /exec.',
      // The script answers with a redirect to its result: a redirect means the row was added.
      okStatus: s => s === 200 || s === 302,
      requests: (q, c) => [{url: c.url, method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(record(q)), redirect: 'manual'}]},
    {id: 'hubspot', name: 'HubSpot', kind: 'CRM', what: 'A contact marked as a lead in HubSpot, with the request as a note.',
      fields: [{key: 'token', label: 'Private app access token', secret: true, placeholder: 'pat-…'}],
      steps: ['In HubSpot, open Settings › Integrations › Private Apps, and press Create a private app.', 'Name it “edventure website”. Under Scopes, tick crm.objects.contacts.write and crm.objects.contacts.read (and the notes scope, if HubSpot lists one).', 'Create the app and copy its access token.', 'Paste it here, switch HubSpot on, and press Send a test lead.'],
      check: c => c.token ? '' : 'Add the access token.',
      async send(q, c, f) {
        const H = {Authorization: `Bearer ${c.token}`, 'Content-Type': 'application/json'}, api = 'https://api.hubapi.com/crm/v3/objects';
        const props = {firstname: q.firstName, lastname: q.lastName, phone: q.phone, ...(q.email ? {email: q.email} : {}), hs_lead_status: 'NEW'};
        let r = await f(`${api}/contacts`, {method: 'POST', headers: H, body: JSON.stringify({properties: {...props, lifecyclestage: 'lead'}})}), t = await r.text(), id;
        if (r.status === 409) {
          id = (t.match(/Existing ID:\s*(\d+)/) || [])[1];
          if (!id) return {ok: false, status: 409, detail: 'HubSpot already has this contact and did not say which.'};
          r = await f(`${api}/contacts/${id}`, {method: 'PATCH', headers: H, body: JSON.stringify({properties: props})}); t = await r.text();
          if (!r.ok) return {ok: false, status: r.status, detail: brief(t)};
        } else if (!r.ok) return {ok: false, status: r.status, detail: brief(t)};
        else id = JSON.parse(t).id;
        const n = await f(`${api}/notes`, {method: 'POST', headers: H, body: JSON.stringify({properties: {hs_timestamp: q.receivedAt, hs_note_body: summary(q).replace(/\n/g, '<br>')},
          associations: [{to: {id}, types: [{associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202}]}]})});
        return {ok: true, status: r.status, detail: `Contact ${id}${n.ok ? ', with the request as a note' : ' (the note was not added: give the app the notes scope)'}.`};
      }},
    {id: 'zoho', name: 'Zoho CRM', kind: 'CRM', what: 'A lead in Zoho CRM, through Zoho Flow (free plan available).',
      fields: [{key: 'url', label: 'Zoho Flow webhook address', placeholder: 'https://flow.zoho.com/…'}],
      steps: ['In Zoho Flow, create a flow and choose Webhook as its trigger. Copy the webhook address it shows.', 'Paste it here, switch Zoho CRM on, and press Send a test lead, so Flow sees the fields.', 'Back in Zoho Flow, add the action Zoho CRM › Create lead. Map Last Name to lastName, First Name to firstName, Phone to phone, Email to email, and Description to summary. Turn the flow on.'],
      check: c => https(c.url) && /zoho\./.test(c.url) ? '' : 'Paste the Zoho Flow webhook address (https://flow.zoho…).',
      requests: (q, c) => [{url: c.url, method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(record(q))}]},
    {id: 'salesforce', name: 'Salesforce', kind: 'CRM', what: 'A lead in Salesforce, through its Web-to-Lead form.',
      fields: [{key: 'orgId', label: 'Organization ID', placeholder: '00D…'}],
      steps: ['In Salesforce Setup, search for Web-to-Lead and make sure it is enabled.', 'Search Setup for Company Information and copy the Salesforce Organization ID (it starts with 00D).', 'Paste it here, switch Salesforce on, and press Send a test lead. Then check Leads in Salesforce: Web-to-Lead does not report back.'],
      check: c => /^00D[A-Za-z0-9]{12,15}$/.test(c.orgId || '') ? '' : 'The Organization ID starts with 00D and has 15 or 18 characters.',
      okStatus: s => s >= 200 && s < 400,
      requests: (q, c) => [{url: 'https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8', method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, redirect: 'manual',
        body: new URLSearchParams({oid: c.orgId, first_name: q.firstName, last_name: q.lastName, phone: q.phone, email: q.email, company: 'Not provided', lead_source: 'Web', description: summary(q)}).toString()}],
      note: 'Salesforce accepted the request. Web-to-Lead never reports errors: check Leads to confirm.'},
    {id: 'pipedrive', name: 'Pipedrive', kind: 'CRM', what: 'A person and a lead in Pipedrive, with the request as a note.',
      fields: [{key: 'apiToken', label: 'Personal API token', secret: true}],
      steps: ['In Pipedrive, open your profile menu › Personal preferences › API, and copy your personal API token.', 'Paste it here, switch Pipedrive on, and press Send a test lead.'],
      check: c => c.apiToken ? '' : 'Add the API token.',
      async send(q, c, f) {
        const u = p => `https://api.pipedrive.com/v1/${p}?api_token=${encodeURIComponent(c.apiToken)}`, H = {'Content-Type': 'application/json'};
        let r = await f(u('persons'), {method: 'POST', headers: H, body: JSON.stringify({name: q.name, phone: [{value: q.phone, primary: true, label: 'mobile'}], ...(q.email ? {email: [{value: q.email, primary: true, label: 'home'}]} : {})})});
        let j = await r.json().catch(() => ({}));
        if (!r.ok || !j.data) return {ok: false, status: r.status, detail: brief(j.error || j)};
        const person = j.data.id;
        r = await f(u('leads'), {method: 'POST', headers: H, body: JSON.stringify({title: `${q.name}: ${q.destinationName}`, person_id: person})});
        j = await r.json().catch(() => ({}));
        if (!r.ok || !j.data) return {ok: false, status: r.status, detail: `Person ${person} added, but not the lead: ${brief(j.error || j)}`};
        await f(u('notes'), {method: 'POST', headers: H, body: JSON.stringify({content: summary(q).replace(/\n/g, '<br>'), lead_id: j.data.id})});
        return {ok: true, status: r.status, detail: `Lead added for person ${person}.`};
      }},
    {id: 'bitrix', name: 'Bitrix24', kind: 'CRM', what: 'A lead in Bitrix24.',
      fields: [{key: 'url', label: 'Inbound webhook address', secret: true, placeholder: 'https://your-company.bitrix24.com/rest/1/…/'}],
      steps: ['In Bitrix24, open Developer resources › Other › Inbound webhook.', 'Tick the CRM permission and save. Copy the webhook address.', 'Paste it here, switch Bitrix24 on, and press Send a test lead.'],
      check: c => https(c.url) && /\/rest\/\d+\/[^/]+\/?$/.test(c.url) ? '' : 'Paste the inbound webhook address (it contains /rest/).',
      requests: (q, c) => [{url: c.url.replace(/\/?$/, '/') + 'crm.lead.add.json', method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({fields: {TITLE: `${q.name}: ${q.destinationName}`, NAME: q.firstName, LAST_NAME: q.lastName, PHONE: [{VALUE: q.phone, VALUE_TYPE: 'MOBILE'}], ...(q.email ? {EMAIL: [{VALUE: q.email, VALUE_TYPE: 'WORK'}]} : {}), COMMENTS: summary(q), SOURCE_ID: 'WEB'}})}]},
    {id: 'webhook', name: 'Any other tool', kind: 'Zapier, Make, n8n', what: 'Sends each request to a webhook. Zapier, Make and n8n connect it to thousands of CRMs and apps.',
      fields: [{key: 'url', label: 'Webhook address', placeholder: 'https://hooks.zapier.com/…'}, {key: 'secret', label: 'Shared secret (optional)', secret: true, help: 'Sent as the X-Edventure-Secret header, so your tool can check the request came from your site.'}],
      steps: ['In Zapier, Make or n8n, start a new automation with a “Webhook” (Catch Hook) trigger, and copy its address.', 'Paste it here, switch it on, and press Send a test lead, so your tool sees the fields.', 'Add the action for your CRM (for example Create lead) and map the fields: name, phone, email, destinationName, level, start and summary.'],
      check: c => https(c.url) ? '' : 'Paste the webhook address (it starts with https://).',
      requests: (q, c) => [{url: c.url, method: 'POST', headers: {'Content-Type': 'application/json', ...(c.secret ? {'X-Edventure-Secret': c.secret} : {})}, body: JSON.stringify(record(q))}]}
  ];
  const brief = x => { const s = typeof x === 'string' ? x : JSON.stringify(x); return s.replace(/\s+/g, ' ').slice(0, 220); };
  const byId = id => CONNECTORS.find(c => c.id === id);

  // Send one request to one connector. Never throws: the result says what happened.
  async function send(id, q, cfg, f = fetch) {
    const c = byId(id);
    if (!c) return {ok: false, detail: 'Unknown connector.'};
    const problem = c.check(cfg || {});
    if (problem) return {ok: false, detail: problem};
    try {
      if (c.send) return await c.send(q, cfg, f);
      let last;
      for (const r of c.requests(q, cfg)) {
        const res = await f(r.url, {method: r.method, headers: r.headers, body: r.body, redirect: r.redirect || 'follow'});
        const text = await res.text().catch(() => '');
        const ok = c.okStatus ? c.okStatus(res.status) : res.ok;
        if (!ok) return {ok: false, status: res.status, detail: brief(text) || `The service answered ${res.status}.`};
        last = {ok: true, status: res.status, detail: c.note || 'Sent.'};
      }
      return last;
    } catch (e) { return {ok: false, detail: `Could not reach the service: ${e.message}`}; }
  }
  // Every connector that is switched on. Each result: {channel, name, ok, status, detail, at}.
  async function forward(q, settings, f = fetch) {
    const on = CONNECTORS.filter(c => settings?.channels?.[c.id]?.on);
    return Promise.all(on.map(async c => ({channel: c.id, name: c.name, ...(await send(c.id, q, settings.channels[c.id], f)), at: new Date().toISOString()})));
  }
  // What would be sent, without sending (the demo). Secrets are hidden.
  function describe(id, q, cfg) {
    const c = byId(id), hide = s => { let t = String(s); for (const fl of c.fields) if (fl.secret && cfg[fl.key]) t = t.split(cfg[fl.key]).join('•••'); return t; };
    if (c.requests) return c.requests(q, cfg).map(r => `${r.method} ${hide(r.url)}\n${hide(r.body)}`).join('\n\n');
    if (c.id === 'hubspot') return `POST https://api.hubapi.com/crm/v3/objects/contacts\n${JSON.stringify({properties: {firstname: q.firstName, lastname: q.lastName, phone: q.phone, email: q.email, lifecyclestage: 'lead'}})}\n\nthen a note with the request`;
    if (c.id === 'pipedrive') return `POST https://api.pipedrive.com/v1/persons?api_token=•••\n${JSON.stringify({name: q.name, phone: [{value: q.phone}]})}\n\nthen a lead, and a note with the request`;
    return '';
  }

  /* ---------- Settings: secrets are kept, never shown ---------- */
  // For the admin: each channel's fields, with secrets replaced by {saved: true, hint: '…1a2b'}.
  function mask(settings) {
    const out = {channels: {}};
    for (const c of CONNECTORS) {
      const s = settings?.channels?.[c.id] || {}, m = {on: !!s.on, last: s.last || null};
      for (const f of c.fields) m[f.key] = f.secret ? (s[f.key] ? {saved: true, hint: '…' + String(s[f.key]).slice(-4)} : {saved: false}) : (s[f.key] || '');
      out.channels[c.id] = m;
    }
    return out;
  }
  // The admin sends plain values; a secret left as {saved: true} (or empty with keep) keeps the stored one.
  function merge(stored, incoming) {
    const out = {channels: {}};
    for (const c of CONNECTORS) {
      const old = stored?.channels?.[c.id] || {}, inc = incoming?.channels?.[c.id] || {}, m = {on: !!inc.on, last: old.last || null};
      for (const f of c.fields) {
        const v = inc[f.key];
        if (f.secret && (v == null || typeof v === 'object' || v === '')) m[f.key] = v === '' && inc.clear?.includes(f.key) ? '' : (old[f.key] || '');
        else m[f.key] = clip(v, 600);
      }
      out.channels[c.id] = m;
    }
    return out;
  }
  // Channels switched on that cannot work yet, in plain words.
  function problems(settings) {
    return CONNECTORS.filter(c => settings?.channels?.[c.id]?.on).map(c => [c.id, c.check(settings.channels[c.id])]).filter(([, p]) => p);
  }
  // CSV for a spreadsheet: one row per request.
  function csv(items) {
    const cols = [['receivedAt', 'Received'], ['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['destinationName', 'Destination'], ['level', 'Study level'], ['start', 'Hoping to start'], ['requestedBy', 'Requested by'], ['status', 'Status'], ['notes', 'Notes']];
    const cell = v => { const s = String(v ?? ''); return /[",\n]/.test(s) || /^[=+\-@]/.test(s) ? `"${(/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""')}"` : s; };
    return [cols.map(c => c[1]).join(','), ...items.map(q => cols.map(([k]) => cell(k === 'requestedBy' ? (q.parent ? 'Parent or guardian' : 'Student') : k === 'status' ? (STATUSES.find(s => s[0] === q.status) || [, q.status])[1] : q[k])).join(','))].join('\r\n') + '\r\n';
  }
  return {STATUSES, CONNECTORS, normalize, summary, record, whatsappNumber, testInquiry, send, forward, describe, mask, merge, problems, csv};
});
