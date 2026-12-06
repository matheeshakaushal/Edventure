/* edventure admin demo: the website with the drafts. Builds index.html from the drafts (inside the admin's preview
   frame from the admin itself; on its own from this browser's storage) and shows it in place of this page.
   preview.html?published shows the last version published in the demo, and ?privacy the privacy notice. */
(async function () {
  'use strict';
  const published = location.search.indexOf('published') > -1;
  let content = null, urls = {};
  try { const from = parent !== self && parent.EdvDemo; if (from) ({content, urls} = from.forPreview(published)); } catch {}
  if (!content) {
    const s = EdvDemoStore.load();
    content = s ? {schema: EDV_DEMO.content.schema, ...(published ? s.published : s.drafts)} : EDV_DEMO.content;
    try { for (const [p, b] of await EdvDemoStore.allFiles()) urls[p] = URL.createObjectURL(b); } catch {}
  }
  // A claude.ai preview of the demo keeps its newest built-in photos in its photo store (edv-asset-map.js, written
  // only for that preview, because a preview holds at most 511 files); they are looked up the same way.
  if (self.EDV_ASSET_MAP) urls = Object.assign({}, self.EDV_ASSET_MAP, urls);
  // The privacy notice from the drafts (preview.html?privacy), with its links kept inside the preview.
  const back = published ? 'preview.html?published' : 'preview.html';
  if (/[?&]privacy/.test(location.search)) {
    const page = EdvSiteBuild.privacyPage(content).replace(/href="\.\/(#[a-z-]+)?"/g, (m, h) => `href="${back}${h || ''}"`);
    document.open(); document.write(page); document.close(); return;
  }
  let html = EdvSiteBuild.renderIndex(EDV_DEMO.index, content).replace(/href="privacy\.html"/g, `href="${back}${published ? '&' : '?'}privacy"`);
  // The drafts' student guides, written into the page in place of guides.json.
  html = html.replace('<script src="app.js"></script>', `<script>window.EDV_GUIDES=${EdvSiteBuild.guides(content).trim().replace(/</g, '\\u003c')};<\/script><script src="app.js"></script>`);
  if (Object.keys(urls).length) {
    // Photos added in the demo: written into the page, and swapped in as the site draws its pages.
    html = html.replace(/assets\/[a-z0-9\/._-]+/g, m => urls[m] || m);
    const swap = `<script>(function(U){function f(el){['src','srcset'].forEach(function(a){var v=el.getAttribute(a);if(v&&v.indexOf('assets/')>-1){var n=v.replace(/assets\\/[a-z0-9\\/._-]+/g,function(m){return U[m]||m;});if(n!==v)el.setAttribute(a,n);}});}var R=function(v){return typeof v==='string'?v.replace(/assets\\/[a-z0-9\\/._-]+/g,function(m){return U[m]||m;}):v;};var d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get:d.get,set:function(v){d.set.call(this,R(v));},configurable:true});var ia=Element.prototype.insertAdjacentHTML;Element.prototype.insertAdjacentHTML=function(w,v){return ia.call(this,w,R(v));};new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes'){f(m.target);return;}m.addedNodes.forEach(function(n){if(!n.querySelectorAll)return;if(n.matches('img,source'))f(n);n.querySelectorAll('img,source').forEach(f);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});})(${JSON.stringify(urls)});<\/script>`;
    html = html.replace('<script src="app.js"></script>', swap + '<script src="app.js"></script>');
  }
  // The booking form's requests stay in this browser, for the admin's Inquiries screen.
  const inquiry = `<script>(function(){var f=window.fetch;window.fetch=function(u,o){var p;try{p=new URL(String(u),location.href).pathname}catch(e){p=''}if(/\\/api\\/inquiry$/.test(p)&&o&&o.method==='POST'){var r=EdvLeads.normalize(JSON.parse(o.body));if(r.error&&!r.spam)return Promise.resolve(new Response(JSON.stringify({error:r.error,field:r.field}),{status:400,headers:{'Content-Type':'application/json'}}));if(!r.spam)EdvDemoStore.addInquiry(r.inquiry);return Promise.resolve(new Response('{"ok":true}',{status:200,headers:{'Content-Type':'application/json'}}))}return f.apply(this,arguments)}})();<\/script>`;
  html = html.replace('<script src="app.js"></script>', inquiry + '<script src="app.js"></script>');
  document.open(); document.write(html); document.close();
})();
