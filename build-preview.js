// Build a single HTML file, with styles, scripts and images embedded, that opens directly in a browser.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const assets = path.join(__dirname, 'assets');
const mime = {'.jpg':'jpeg','.webp':'webp','.png':'png'};
const uri = name => `data:image/${mime[path.extname(name)]};base64,` + fs.readFileSync(path.join(assets, name)).toString('base64');
const embed = text => text.replace(/assets\/((?:bg\/)?[a-z0-9-]+\.(?:webp|jpg|png))/g, (_, name) => uri(name));
const lookup = "return `assets/lf-${country}-${number}${large ? '-1672w' : ''}.webp`;";
const source = read('app.js');
if (!source.includes(lookup)) throw new Error('Image source expression changed');
// The offline file embeds one size of each gallery photo (the large one) and uses it everywhere.
const campus = Object.fromEntries(fs.readdirSync(assets).filter(n => /^lf-(uk|au|nz|ca)-[1-3]-1672w\.webp$/.test(n)).map(n => [n, 'assets/' + n]));
const app = 'const embeddedPhotos = ' + JSON.stringify(campus) + ';\n' + source.replace(lookup, 'return embeddedPhotos[`lf-${country}-${number}-1672w.webp`];');
// The offline file is downloaded in full, so embed one sharp portrait per scene.
const html = read('index.html')
  .replace(/src="assets\/(students-[a-z]+)\.webp" srcset="[^"]+" sizes="[^"]+" width="1296" height="864"/g, 'src="assets/$1-2048w.webp" width="2048" height="1365"')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '</style>')
  .replace('<script src="app.js"></script>', () => '<script>\n' + app + '</script>')
  .replace('<script src="parallax.js"></script>', () => '<script>\n' + read('parallax.js') + '</script>');
fs.writeFileSync(process.argv[2] || path.join(__dirname, 'edventure_Website_Preview_v1.4.1.html'), embed(html));
