"""claude.ai previews only, never the site: a published preview holds at most 511 files, so the newest photos live in
each preview's photo store, and edv-asset-map.js looks them up by their site path (assets/...).

  python3 tools/preview-store/asset-map.py tools/preview-store/site.json <folder>/edv-asset-map.js   (website preview)
  python3 tools/preview-store/asset-map.py tools/preview-store/demo.json demo/edv-asset-map.js       (admin demo)

Then load it before the page's own scripts (website: before app.js; demo: before tools/content-rules.js in
index.html and preview.html). site.json and demo.json map each stored photo's path to its /_blob/ address in that
preview; a photo added to the site later needs uploading to both stores and adding here."""
import json, sys
m = json.load(open(sys.argv[1]))
js = """/* claude.ai preview only, not part of the site: a preview holds at most 511 files, so the newest photos live in its
   photo store and are looked up here by their site path (assets/...). */
(function (U) {
  'use strict';
  window.EDV_ASSET_MAP = U;
  var RE = /assets\\/[A-Za-z0-9\\/._-]+/g;
  function R(v) { return typeof v === 'string' && v.indexOf('assets/') > -1 ? v.replace(RE, function (p) { return U[p] || p; }) : v; }
  function fix(el) { if (!el.getAttribute) return; ['src', 'srcset'].forEach(function (a) { var v = el.getAttribute(a), n = R(v); if (v && n !== v) el.setAttribute(a, n); }); }
  var ih = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
  Object.defineProperty(Element.prototype, 'innerHTML', {get: ih.get, set: function (v) { ih.set.call(this, R(v)); }, configurable: true});
  var ia = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (w, v) { return ia.call(this, w, R(v)); };
  var sa = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (k, v) { return sa.call(this, k, /^(src|srcset|href)$/.test(k) ? R(v) : v); };
  ['HTMLImageElement', 'HTMLSourceElement', 'HTMLLinkElement'].forEach(function (n) {
    var P = window[n] && window[n].prototype; if (!P) return;
    ['src', 'srcset', 'href'].forEach(function (a) {
      var d = Object.getOwnPropertyDescriptor(P, a); if (!d || !d.set) return;
      Object.defineProperty(P, a, {get: d.get, set: function (v) { d.set.call(this, R(v)); }, configurable: true, enumerable: d.enumerable});
    });
  });
  document.querySelectorAll('img,source').forEach(fix);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (!n.querySelectorAll) return; if (n.matches('img,source')) fix(n); n.querySelectorAll('img,source').forEach(fix); }); }); })
    .observe(document.documentElement, {childList: true, subtree: true});
})(%s);
""" % json.dumps(m, separators=(',', ':'))
open(sys.argv[2], 'w').write(js)
print('wrote', sys.argv[2], len(js), 'bytes,', len(m), 'photos')
