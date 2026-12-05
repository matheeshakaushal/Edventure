/* edventure marketing tags (v1.22)
   Loaded only when the owner has set a tracking ID (Marketing and SEO in the admin; the build writes the settings
   into #edv-track). It runs only on the live web address, never in previews, the admin or on a computer.

   Consent first. Google tags start with Google Consent Mode v2 set to "denied", so they send nothing that needs
   cookies until a visitor chooses "Allow"; Meta, TikTok, LinkedIn and Clarity load only after "Allow". The choice is
   kept in this browser, and "Cookie settings" in the footer lets a visitor change it. With consent switched off
   in the admin, everything starts at once.

   Events come from app.js as `edv:track` events and carry no personal details: never a name, phone number or email.
     page_view          every page and destination page (the site changes pages without reloading)
     view_destination   a destination page: its key and name
     book_click         a button that goes to the booking form, and where it was
     use_tool           a planning tool opened
     lead               the booking form sent (Google Ads conversion, Meta Lead, TikTok SubmitForm)
     contact            a hand-over to WhatsApp or email */
(function () {
  'use strict';
  var el = document.getElementById('edv-track');
  if (!el) return;
  var C; try { C = JSON.parse(el.textContent); } catch (e) { return; }
  var host = location.hostname.replace(/^www\./, '');
  if (!C.domain || host !== String(C.domain).replace(/^www\./, '')) return;

  var KEY = 'edv-consent';
  var dl = window.dataLayer = window.dataLayer || [];
  function gtag() { dl.push(arguments); }
  window.gtag = window.gtag || gtag;
  function script(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); return s; }
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var all = {ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted'};
  gtag('consent', 'default', {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted', wait_for_update: 500});
  gtag('set', 'ads_data_redaction', true);

  // Google: Tag Manager and the Google tag load now and follow the consent state.
  if (C.gtm) { dl.push({'gtm.start': Date.now(), event: 'gtm.js'}); script('https://www.googletagmanager.com/gtm.js?id=' + C.gtm); }
  var gid = C.ga4 || C.googleAds;
  if (gid) {
    script('https://www.googletagmanager.com/gtag/js?id=' + gid);
    gtag('js', new Date());
    if (C.ga4) gtag('config', C.ga4, {send_page_view: false});
    if (C.googleAds) gtag('config', C.googleAds);
  }

  // The other tags, after "Allow". Their own queues hold events sent before they arrive.
  var pixels = false;
  function loadPixels() {
    if (pixels) return; pixels = true;
    if (C.metaPixel) {
      (function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; script(v); })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', C.metaPixel);
    }
    if (C.tiktokPixel) {
      var t = window.ttq = window.ttq || [];
      t.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
      t.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat([].slice.call(arguments, 0))); }; };
      for (var i = 0; i < t.methods.length; i++) t.setAndDefer(t, t.methods[i]);
      script('https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=' + C.tiktokPixel + '&lib=ttq');
    }
    if (C.linkedin) {
      window._linkedin_partner_id = C.linkedin;
      window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
      window._linkedin_data_partner_ids.push(C.linkedin);
      script('https://snap.licdn.com/li.lms-analytics/insight.min.js');
    }
    if (C.clarity) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      script('https://www.clarity.ms/tag/' + C.clarity);
    }
  }
  var granted = !C.consent || saved() === 'granted';
  function grant(remember) {
    granted = true;
    gtag('consent', 'update', all);
    if (remember) save('granted');
    loadPixels();
    // The page the visitor is on, for the tools that only start now (Google counted it already, in consent mode).
    if (window.fbq) window.fbq('track', 'PageView');
    if (window.ttq) window.ttq.page();
  }
  function refuse() {
    granted = false; save('denied');
    gtag('consent', 'update', {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied'});
  }

  /* ---- Events ---- */
  function send(name, p) {
    p = p || {};
    dl.push(Object.assign({event: 'edv_' + name}, p));
    var ga = typeof window.gtag === 'function' && (C.ga4 || C.googleAds);
    var fb = granted && window.fbq, tt = granted && window.ttq && window.ttq.track;
    if (name === 'page_view') {
      if (ga && C.ga4) gtag('event', 'page_view', {page_location: location.href, page_path: p.page_path, page_title: document.title, send_to: C.ga4});
      if (fb) window.fbq('track', 'PageView');
      if (granted && window.ttq) window.ttq.page();
    } else if (name === 'view_destination') {
      if (ga && C.ga4) gtag('event', 'view_destination', {destination: p.destination, destination_name: p.name, send_to: C.ga4});
      if (fb) window.fbq('track', 'ViewContent', {content_ids: [p.destination], content_name: p.name, content_category: 'destination', content_type: 'product'});
      if (tt) window.ttq.track('ViewContent', {content_id: p.destination, content_name: p.name, content_type: 'product'});
    } else if (name === 'lead') {
      if (ga && C.ga4) gtag('event', 'generate_lead', {lead_source: 'booking_form', destination: p.destination || '', send_to: C.ga4});
      if (ga && C.googleAds && C.googleAdsLabel) gtag('event', 'conversion', {send_to: C.googleAds + '/' + C.googleAdsLabel});
      if (fb) window.fbq('track', 'Lead', {content_name: p.destination || ''});
      if (tt) window.ttq.track('SubmitForm', {content_id: p.destination || ''});
    } else if (name === 'contact') {
      if (ga && C.ga4) gtag('event', 'contact', {method: p.method, send_to: C.ga4});
      if (fb) window.fbq('track', 'Contact');
      if (tt) window.ttq.track('Contact');
    } else if (ga && C.ga4) {
      gtag('event', name, Object.assign({send_to: C.ga4}, p));
    }
  }
  document.addEventListener('edv:track', function (e) { if (e.detail && e.detail.name) send(e.detail.name, e.detail.params); });

  /* ---- The consent banner ---- */
  var text = C.text || 'We’d like to use cookies to see how visitors use this site and to measure our advertising. We never share your name or contact details with these tools.';
  function banner() {
    if (document.getElementById('consent')) return;
    var box = document.createElement('div');
    box.className = 'consent'; box.id = 'consent';
    box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Cookie choice');
    box.innerHTML = '<p><strong>Cookies and measurement.</strong> <span></span> <a href="privacy.html">Privacy notice</a></p><div class="consent-actions"><button class="button button-sm" type="button" data-consent="yes">Allow</button><button class="button button-sm button-quiet" type="button" data-consent="no">No, thanks</button></div>';
    box.querySelector('span').textContent = text;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]'); if (!b) return;
      if (b.dataset.consent === 'yes') grant(true); else refuse();
      box.remove();
    });
    document.body.appendChild(box);
  }
  function settingsLink() {
    var foot = document.querySelector('.footer-meta') || document.querySelector('footer');
    if (!foot || document.getElementById('consent-settings')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'consent-settings'; b.className = 'consent-link'; b.textContent = 'Cookie settings';
    b.addEventListener('click', banner);
    foot.appendChild(b);
  }
  function start() {
    if (granted) { if (C.consent) gtag('consent', 'update', all); loadPixels(); }
    // Page views come from app.js (edv:track), for the first page too: it draws the page after this script runs.
    if (C.consent) { settingsLink(); if (!saved()) banner(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
