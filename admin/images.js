/* edventure admin, photos in the browser (v1.18)
   The online admin cannot run tools/images.py, so this file does the same job in the browser, with the same rules
   (CLAUDE.md): a supplied JPEG or WebP is kept exactly as supplied; a PNG photo, or one that needs turning, is
   converted once to WebP at quality 90; smaller copies are made from it and never enlarged; hero images are at most
   2,048 px wide and are never overwritten without the owner's typed confirmation; Europe's hero images are locked;
   hero cut-outs must be transparent, 3:2, and are made fully opaque inside (alpha 245 or more becomes 255).
   EdvImages.process(kind, file, key, n, {replace, exists}) resolves to {meta, files: [{path, blob}]}, where meta has
   the same fields tools/images.py prints, or rejects with a plain-words Error. */
(function (root) {
  'use strict';
  const MAX_BYTES = 25 * 1024 * 1024;
  const fail = msg => { throw new Error(msg); };
  const ratioOk = (w, h, target, tol = 0.04) => Math.abs(w / h - target) / target <= tol;

  function sniff(b) {
    if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'JPEG';
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47) return 'PNG';
    if (String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP') return 'WEBP';
    return null;
  }
  // EXIF orientation of a JPEG (1 = upright).
  function orientation(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    let i = 2;
    while (i + 4 < b.length) {
      if (b[i] !== 0xFF) return 1;
      const marker = b[i + 1], len = v.getUint16(i + 2);
      if (marker === 0xE1 && String.fromCharCode(...b.slice(i + 4, i + 8)) === 'Exif') {
        const t = i + 10, little = v.getUint16(t) === 0x4949;
        const ifd = t + v.getUint32(t + 4, little), n = v.getUint16(ifd, little);
        for (let k = 0; k < n; k++) { const e = ifd + 2 + k * 12; if (v.getUint16(e, little) === 0x0112) return v.getUint16(e + 8, little); }
        return 1;
      }
      if (marker === 0xDA) return 1;
      i += 2 + len;
    }
    return 1;
  }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // A smaller copy, halving step by step for a clean result; never larger than the source.
  function resized(src, width) {
    let cur = src, cw = src.width, ch = src.height;
    const tw = Math.min(width, cw), th = Math.round(ch * tw / cw);
    while (cw / 2 >= tw * 1.05) {
      const nw = Math.round(cw / 2), nh = Math.round(ch / 2), c = canvas(nw, nh), x = c.getContext('2d');
      x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, nw, nh); cur = c; cw = nw; ch = nh;
    }
    const out = canvas(tw, th), x = out.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(cur, 0, 0, tw, th);
    return out;
  }
  function encode(c, quality) {
    return new Promise((resolve, reject) => c.toBlob(b => {
      if (!b || b.type !== 'image/webp') reject(new Error('This browser cannot make WebP photos. Upload this photo with Chrome, Edge or Firefox.'));
      else resolve(b);
    }, 'image/webp', quality));
  }
  // Five colour stops, top to bottom, like the hero's --scene-ph values (band averages).
  function placeholder(src) {
    const c = resized(src, 120), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, stops = [];
    for (let s = 0; s < 5; s++) {
      const y0 = Math.floor(c.height * s / 5), y1 = Math.floor(c.height * (s + 1) / 5); let r = 0, g = 0, b = 0, n = 0;
      for (let y = y0; y < y1; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      stops.push('#' + [r, g, b].map(v => Math.round(v / n).toString(16).padStart(2, '0')).join(''));
    }
    return `linear-gradient(180deg,${stops[0]},${stops[1]} 25%,${stops[2]} 50%,${stops[3]} 75%,${stops[4]})`;
  }
  function alphaInfo(src) {
    const c = resized(src, 512), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let min = 255, top = null;
    for (let i = 3, p = 0; i < d.length; i += 4, p++) { if (d[i] < min) min = d[i]; if (top === null && d[i] > 128) top = Math.floor(p / c.width); }
    return {min, top: top === null ? null : +(top / c.height).toFixed(3)};
  }
  function solidify(c) {
    const x = c.getContext('2d'), img = x.getImageData(0, 0, c.width, c.height), d = img.data;
    for (let i = 3; i < d.length; i += 4) if (d[i] >= 245) d[i] = 255;
    x.putImageData(img, 0, 0);
    return c;
  }

  async function process(kind, file, key, n = '', {replace = false, exists = () => false} = {}) {
    if (!/^[a-z]{2,12}$/.test(key)) fail('The web address name must be 2 to 12 lowercase letters.');
    if (file.size > MAX_BYTES) fail('This file is larger than 25 MB.');
    const bytes = new Uint8Array(await file.arrayBuffer());
    let fmt = sniff(bytes);
    if (!fmt) fail('Upload a JPEG, PNG or WebP photo.');
    if (fmt === 'JPEG' && orientation(bytes) !== 1) fmt = 'ROTATED';
    let bmp;
    try { bmp = await createImageBitmap(file, {imageOrientation: 'from-image', premultiplyAlpha: 'none'}); }
    catch { fail('This file is not a photo the site can use. Upload a JPEG, PNG or WebP.'); }
    const src = canvas(bmp.width, bmp.height); src.getContext('2d').drawImage(bmp, 0, 0);
    const w = src.width, h = src.height, warnings = [], files = [];
    const put = async (path, c, q) => files.push({path, blob: await encode(c, q)});
    // The large file: as supplied for JPEG and WebP, converted once for PNG or a photo that needs turning.
    const large = async base => {
      const ext = fmt === 'JPEG' ? 'jpg' : 'webp', name = `${base}-${w}w.${ext}`;
      if (fmt === 'JPEG' || fmt === 'WEBP') files.push({path: `assets/${name}`, blob: file});
      else await put(`assets/${name}`, src, 0.9);
      return name;
    };
    const meta = {ok: true, kind, w, h, warnings};

    if (['hero-landscape', 'hero-night', 'page-header', 'page-night'].includes(kind)) {
      const base = {'hero-landscape': `scene-${key}`, 'hero-night': `scene-${key}-night`, 'page-header': `page-${key}`, 'page-night': `page-${key}-night`}[kind];
      if (kind !== 'page-header' && kind !== 'page-night') {
        if (key === 'europe') fail('Europe’s hero images are locked and cannot be replaced.');
        if (exists(`assets/${base}-2048w.webp`) && !replace) fail('This destination already has hero images. Replacing them needs your confirmation.');
      }
      if (w < 2048) fail(`The landscape is ${w} px wide. It needs to be at least 2,048 px wide.`);
      if (!ratioOk(w, h, 16 / 9, 0.06)) warnings.push(`The landscape is ${w} × ${h}; 16:9 (for example 2752 × 1536) fits the hero best.`);
      const big = resized(src, 2048);
      await put(`assets/${base}-2048w.webp`, big, 0.82);
      await put(`assets/${base}-1600w.webp`, resized(src, 1600), 0.82);
      Object.assign(meta, {file: base, w: big.width, h: big.height, placeholder: placeholder(src)});
    } else if (kind === 'hero-students') {
      const base = `students-${key}`;
      if (key === 'europe') fail('Europe’s hero images are locked and cannot be replaced.');
      if (exists(`assets/${base}.webp`) && !replace) fail('This destination already has a student cut-out. Replacing it needs your confirmation.');
      if (fmt === 'JPEG') fail('The cut-out needs a transparent background (a PNG or WebP with the background removed).');
      const a = alphaInfo(src);
      if (a.min > 10) fail('The cut-out has no transparent background. Remove the background first, then upload it again.');
      if (w < 1536) fail(`The cut-out is ${w} px wide. It needs to be at least 1,536 px wide.`);
      if (!ratioOk(w, h, 3 / 2)) fail(`The cut-out is ${w} × ${h}. It needs the 3:2 shape of the other hero cut-outs (for example 2592 × 1728).`);
      await put(`assets/${base}-1536w.webp`, solidify(resized(src, 1536)), 0.86);
      const small = solidify(resized(src, 1296));
      await put(`assets/${base}.webp`, small, 0.86);
      Object.assign(meta, {file: base, w: small.width, h: small.height, large: 1536, top: a.top});
    } else if (/^(glance|life|family)-(light|dark)$/.test(kind)) {
      // Section photos on a destination's page (v1.22: life and family as well as At a glance), 3:2, day and evening.
      const [part, theme] = kind.split('-'), title = {glance: 'At a glance', life: 'Student guide', family: 'For parents'}[part], base = {glance: 'dest', life: 'life', family: 'family'}[part];
      if (w < 1600) fail(`The photo is ${w} px wide. It needs at least 2,000 px to look sharp across the section.`);
      if (w < 2000) warnings.push(`The photo is ${w} px wide; 2,000 px or more looks sharper.`);
      if (!ratioOk(w, h, 3 / 2, 0.06)) warnings.push(`The photo is ${w} × ${h}; the ${title} slot is 3:2.`);
      const name = await large(`dest/${base}-${key}-${theme}`);
      await put(`assets/dest/${base}-${key}-${theme}-960w.webp`, resized(src, 960), 0.8);
      Object.assign(meta, {src: `assets/${name}`, small: `assets/dest/${base}-${key}-${theme}-960w.webp`, w, h});
    } else if (kind === 'menu-light' || kind === 'menu-dark') {
      // The Destinations menu's photo (decision 52): portrait 2:3, by day and at night, drawn about 230 × 350 px.
      const theme = kind.split('-')[1];
      if (w < 768) fail(`The photo is ${w} px wide. It needs at least 1,024 px to look sharp in the menu.`);
      if (w < 1024) warnings.push(`The photo is ${w} px wide; 1,024 px or more looks sharper.`);
      if (!ratioOk(w, h, 2 / 3, 0.06)) warnings.push(`The photo is ${w} × ${h}; the menu photo is portrait 2:3 (for example 1024 × 1536).`);
      const name = await large(`dest/menu-${key}-${theme}`);
      await put(`assets/dest/menu-${key}-${theme}-640w.webp`, resized(src, 640), 0.8);
      Object.assign(meta, {src: `assets/${name}`, small: `assets/dest/menu-${key}-${theme}-640w.webp`, w, h});
    } else if (kind === 'gallery') {
      if (!['1', '2', '3'].includes(String(n))) fail('Campus photos are numbered 1 to 3.');
      if (w < 1672) fail(`The photo is ${w} px wide. It needs at least 1,672 px (2,000 px looks sharper).`);
      if (!ratioOk(w, h, 16 / 9, 0.06)) warnings.push(`The photo is ${w} × ${h}; campus photos are 16:9.`);
      const name = await large(`lf-${key}-${n}`);
      await put(`assets/lf-${key}-${n}.webp`, resized(src, 828), 0.8);
      Object.assign(meta, {large: name, w, n: Number(n)});
    } else if (kind === 'story-photo') {
      if (fmt === 'JPEG' || alphaInfo(src).min > 10) fail('A story photo is the student’s own head-and-shoulders cut-out with the background removed (a transparent PNG or WebP).');
      const slug = String(n || 'student').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'student';
      const path = `assets/stories/${key}-${slug}.webp`;
      await put(path, resized(src, 800), 0.86);
      meta.photo = path;
    } else fail(`Unknown kind ${kind}.`);
    return {meta, files};
  }
  root.EdvImages = {process};
})(self);
