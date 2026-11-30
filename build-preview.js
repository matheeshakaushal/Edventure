// Build a single HTML file, with styles, scripts and images embedded, that opens directly in a browser.
// Images written into index.html are embedded in place. Images the pages build at runtime (destination pages,
// menus, the photo viewer) come from a map of embedded files: a small script rewrites each <img> and <source>
// that points into assets/ as it is added, keeping only srcset candidates that are embedded.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const assets = path.join(__dirname, 'assets');
const mime = {'.jpg': 'jpeg', '.webp': 'webp', '.png': 'png'};
const uri = name => `data:image/${mime[path.extname(name)]};base64,` + fs.readFileSync(path.join(assets, name)).toString('base64');
const embed = text => text.replace(/assets\/((?:bg\/)?[a-z0-9-]+\.(?:webp|jpg|png))/g, (_, name) => uri(name));
// Runtime images: landscapes at 1600 px, campus photos (card and large), At a glance photos and story photos.
const runtime = [];
const walk = dir => fs.readdirSync(path.join(assets, dir)).forEach(n => {
  const rel = dir ? `${dir}/${n}` : n;
  if (fs.statSync(path.join(assets, rel)).isDirectory()) { if (['dest', 'stories'].includes(rel)) walk(rel); return; }
  if (/^(scene|page)-[a-z-]+-1600w\.webp$|^lf-[a-z]+-[1-3](-\d+w)?\.(webp|jpg)$|^dest\/|^stories\//.test(rel)) runtime.push(rel);
});
walk('');
const map = Object.fromEntries(runtime.map(n => [n, uri(n)]));
const rewrite = `<script>
(function(){var E=${JSON.stringify(map)};
function fix(el){var s=el.getAttribute('src');if(s&&s.indexOf('assets/')===0&&E[s.slice(7)])el.setAttribute('src',E[s.slice(7)]);
var ss=el.getAttribute('srcset');if(ss&&ss.indexOf('assets/')>-1){var keep=ss.split(',').map(function(c){return c.trim();}).filter(function(c){return E[c.split(' ')[0].slice(7)];}).map(function(c){var p=c.split(' ');return E[p[0].slice(7)]+' '+(p[1]||'');});if(keep.length)el.setAttribute('srcset',keep.join(', '));else el.removeAttribute('srcset');}}
new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes'){fix(m.target);return;}m.addedNodes.forEach(function(n){if(!n.querySelectorAll)return;if(n.matches('img,source'))fix(n);n.querySelectorAll('img,source').forEach(fix);});});}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src','srcset']});})();
</script>`;
// The offline file is downloaded in full, so embed one sharp cut-out per scene.
const html = read('index.html')
  .replace(/src="assets\/(students-[a-z]+)\.webp" srcset="[^"]+" sizes="[^"]+" width="(\d+)" height="(\d+)"/g, 'src="assets/$1-1536w.webp" width="1536" height="1024"')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '</style>')
  .replace('<script src="app.js"></script>', () => rewrite + '\n<script>\n' + read('app.js') + '</script>')
  .replace('<script src="parallax.js"></script>', () => '<script>\n' + read('parallax.js') + '</script>');
fs.writeFileSync(process.argv[2] || path.join(__dirname, 'edventure_Website_Preview_v1.18.html'), embed(html));
