/* edventure hero · destination scenes

   Four ways to run, picked per browser, preference and scene count:
   - css:    browsers with scroll-driven animations. The scroll position drives
             every scene on the compositor thread, so the motion stays in step
             with the page even when the main thread is busy.
   - js:     other browsers. A time-based spring eases the scenes toward the
             scroll position, writing only transform and opacity.
   - auto:   more than AUTO_FROM scenes (owner decision 32). The hero is one screen,
             not pinned to the scroll, and the scenes crossfade by themselves every
             few seconds, with the same depth motion. It pauses while a visitor
             points at or focuses it, when it is off screen or the tab is hidden,
             and with its pause button (WCAG 2.2.2).
   - static: reduced motion. The hero is not pinned and the rail switches
             scenes in place. Nothing plays by itself.

   Per scene there are three moving layers: the landscape (with its grade
   painted into the same layer), the title and the students. One shared shade
   sits above all scenes. Only the active scene and its neighbours are painted,
   and accessibility state changes only when the active scene changes.

   Loading: the scenes are stacked in one frame, so the browser's lazy loading
   would fetch all five at once and the first scene would wait for the others.
   Instead the first scene loads alone, then the others one at a time, in
   order. A scene's photos stay hidden (display:none, see .hero-js in the CSS)
   until it is its turn, and each photo fades in once it has fully arrived. */
(() => {
  const track = document.querySelector('.destination-scroll');
  if (!track || !CSS.supports('position', 'sticky')) { document.documentElement.classList.remove('hero-js'); return; }
  const stage = track.querySelector('.destination-stage');
  const scenes = [...track.querySelectorAll('.destination-scene')];
  const last = scenes.length - 1;
  const heroActions = stage.querySelector('.hero-actions');
  const explore = heroActions.querySelector('.scene-primary');
  const studyPath = heroActions.querySelector('.scene-secondary');
  const rail = document.getElementById('hero-rail');
  const cue = document.getElementById('hero-cue');
  const cueText = document.getElementById('cue-text');
  const indexFor = new Map(scenes.map((s, i) => [s.dataset.destination, i]));
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const smoother = t => t * t * t * (t * (t * 6 - 15) + 10);
  /* Within each interval the scenes hold briefly, then dissolve. */
  const A = .1, B = .9;
  const blendAt = f => f <= A ? 0 : f >= B ? 1 : smoother((f - A) / (B - A));
  const timelineSupport = CSS.supports('animation-timeline', '--a') && CSS.supports('view-timeline-name', '--a') && CSS.supports('animation-range', 'contain 0% contain 100%');
  /* Self-playing hero: more scenes than this play by themselves instead of moving with the scroll. */
  const AUTO_FROM = 5, HOLD = 6500, FADE = 1500;

  const layers = scenes.map(scene => ({
    scene,
    land: scene.querySelector('.scene-landscape'),
    people: scene.querySelector('.scene-students'),
    mast: scene.querySelector('.scene-masthead'),
    images: scene.querySelectorAll('.scene-landscape img, .scene-students img'),
    title: scene.querySelector('h2').textContent,
    cache: {}
  }));

  let mode = 'static';
  let current = -1;
  let target = 0;
  let painted = 0;
  let frame = 0;
  let lastTime = 0;
  let pointer = {x: 0, y: 0, tx: 0, ty: 0};
  let idleTimer = 0;
  let direction = 1;
  let previousScroll = scrollY;
  let introDone = false;
  let keyframeKey = '';
  let timeline = null;
  const sheet = document.createElement('style');
  document.head.append(sheet);

  track.style.setProperty('--scene-intervals', last);
  document.body.classList.add('destination-enhanced');
  heroActions.hidden = false;
  rail.hidden = false;
  cue.hidden = false;

  /* ---- Rail (slide indicator: a vertical route at the right edge of the hero) ---- */
  rail.style.setProperty('--rail-n', layers.length);
  rail.innerHTML = `<div class="rail-body"><div class="rail-line"><i></i></div>${layers.map((l, i) =>
      `<button class="rail-node" type="button" data-scene="${i}" aria-label="${l.title}"><span class="rail-label">${l.title}</span><span class="rail-dot"></span></button>`).join('')}</div>`;
  const railFill = rail.querySelector('.rail-line i');
  const railNodes = [...rail.querySelectorAll('.rail-node')];
  /* The self-playing hero's pause button sits under the dots: the same size as a dot's target, no label on screen. */
  const playToggle = document.createElement('button');
  playToggle.type = 'button';
  playToggle.className = 'rail-play';
  playToggle.hidden = true;
  playToggle.innerHTML = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path class="rp-pause" d="M3.5 2.5v7M8.5 2.5v7"/><path class="rp-play" d="M3.5 2.2v7.6L9.8 6z"/></svg>';
  rail.append(playToggle);
  // Pointing at or focusing a dot fetches its scene, so a click finds it ready.
  for (const type of ['pointerover', 'focusin']) rail.addEventListener(type, e => { const node = e.target.closest('.rail-node'); if (node) load(+node.dataset.scene); }, {passive: true});
  rail.addEventListener('click', e => {
    if (e.target.closest('.rail-play')) { setPaused(!paused.user, 'user'); return; }
    const node = e.target.closest('.rail-node');
    if (node) go(+node.dataset.scene, {animate: true});
  });
  cue.addEventListener('click', () => {
    if (current < last && mode !== 'static' && mode !== 'auto') go(current + 1, {animate: true});
    else document.getElementById('why').scrollIntoView({behavior: motionIsReduced() ? 'instant' : 'smooth'});
  });

  studyPath.addEventListener('click', () => {
    const plan = scenes[current].querySelector('a.scene-secondary');
    if (plan) { location.hash = plan.hash; return; }
    active = scenes[current].dataset.destination;
    openTool('path');
  });

  /* ---- Motion values ---- */
  function travel() {
    const mobile = innerWidth < 680;
    return {land: mobile ? 80 : 120, people: mobile ? 36 : 72, title: innerHeight < 480 ? 20 : 48};
  }

  /* ---- Keyframes for the compositor mode, generated for the scene count ---- */
  function buildKeyframes() {
    const t = travel();
    const key = JSON.stringify(t);
    if (key === keyframeKey) return;
    keyframeKey = key;
    const pct = pos => `${(clamp(pos, 0, last) / last * 100).toFixed(3)}%`;
    const block = (name, stops) => {
      const seen = new Map();
      for (const [pos, value] of stops) if (pos >= 0 && pos <= last) seen.set(pct(pos), value);
      return `@keyframes ${name}{${[...seen].map(([at, v]) => `${at}{${v}}`).join('')}}`;
    };
    const steps = 12;
    let css = '';
    layers.forEach((l, i) => {
      const id = l.scene.id;
      // Scene opacity: fades in over the previous scene, then hides once the next one fully covers it.
      const so = [[0, i === 0 ? 1 : 0]];
      if (i > 0) for (let s = 0; s <= steps; s++) { const f = A + (B - A) * s / steps; so.push([i - 1 + f, blendAt(f)]); }
      if (i < last) { so.push([i + B, 1], [i + B + .002, 0], [last, 0]); } else so.push([last, 1]);
      // Title: the outgoing title leaves in the first half of the blend, the new one arrives in the second.
      const mo = [[0, i === 0 ? 1 : 0]];
      if (i > 0) for (let s = 0; s <= steps; s++) { const f = A + (B - A) * s / steps; mo.push([i - 1 + f, clamp((blendAt(f) - .5) * 2, 0, 1)]); }
      if (i < last) { for (let s = 0; s <= steps; s++) { const f = A + (B - A) * s / steps; mo.push([i + f, 1 - clamp(blendAt(f) * 2, 0, 1)]); } mo.push([last, 0]); }
      else mo.push([last, 1]);
      // Depth: each layer slides with the scroll, by a different amount.
      const slides = [[0, clamp(-i, -.75, .75)], [i - .75, -.75], [i + .75, .75], [last, clamp(last - i, -.75, .75)]];
      const move = (by, sign = 1) => slides.map(([p, s]) => [p, `transform:translate3d(0,${(s * by * sign).toFixed(1)}px,0)`]);
      css += block(`hs${i}`, so.map(([p, v]) => [p, `opacity:${v.toFixed(3)}`]));
      css += block(`hmo${i}`, mo.map(([p, v]) => [p, `opacity:${v.toFixed(3)}`]));
      css += block(`hl${i}`, move(t.land));
      css += block(`hp${i}`, move(t.people, -1));
      css += block(`ht${i}`, move(t.title));
      // Scenes that are not painted carry no animation at all, so they cost nothing per frame.
      const on = `.hero-css #${id}[data-paint=true]`;
      css += `.hero-css #${id}{z-index:${i}}${on}{animation-name:hs${i}}`;
      css += `${on} .scene-landscape{animation-name:hl${i}}`;
      css += `${on} .scene-students{animation-name:hp${i}}`;
      css += `${on} .scene-masthead{animation-name:hmo${i},ht${i}}`;
    });
    css += '@keyframes hrail{from{transform:scaleY(0)}to{transform:scaleY(1)}}.hero-css .rail-line i{animation-name:hrail}';
    sheet.textContent = css;
  }

  /* ---- Loading ---- */
  const ready = img => img.complete && img.naturalWidth > 0;
  function markReady(img) {
    if (ready(img)) { img.classList.add('is-ready'); return; }
    img.addEventListener('load', () => img.classList.add('is-ready'), {once: true});
  }
  layers.forEach(l => l.images.forEach(markReady));
  /* Resolves when every photo of a scene has arrived (or failed), or after a time limit. */
  function arrived(index, limit = 12000) {
    const waits = [...layers[index].images].filter(img => !ready(img)).map(img => new Promise(done => {
      img.addEventListener('load', done, {once: true});
      img.addEventListener('error', done, {once: true});
    }));
    return Promise.race([Promise.all(waits), new Promise(done => setTimeout(done, limit))]);
  }
  let firstReady = false;
  function load(index) {
    const l = layers[index];
    if (!l || l.scene.dataset.load === 'true') return;
    l.scene.dataset.load = 'true';
    for (const img of l.images) if (img.loading === 'lazy') img.loading = 'eager';
  }
  /* Neighbours load early only once the first scene is on screen, unless the visitor is already moving. */
  const loadNear = (index, moving) => { if (firstReady || moving || index === Math.max(0, current)) load(index); };
  async function loadInOrder() {
    const start = Math.max(0, current);
    load(start);
    await arrived(start, 6000);
    firstReady = true;
    document.dispatchEvent(new Event('hero-first'));
    // Self-playing (v1.22): only the next scene comes now, and each crossfade fetches the one after it. Fetching all
    // 13 at once cost about 6.5 MB, mostly on phones, before anyone saw the second scene.
    if (mode === 'auto') {
      const next = (start + 1) % layers.length;
      load(next);
      await arrived(next, 8000);
      document.dispatchEvent(new Event('hero-loaded'));
      return;
    }
    const order = layers.map((_, i) => i).sort((a, b) => Math.abs(a - start) - Math.abs(b - start) || a - b);
    for (const i of order) {
      if (layers[i].scene.dataset.load === 'true' && i !== start) { await arrived(i, 8000); continue; }
      load(i);
      await arrived(i, 8000);
      layers[i].images.forEach(img => img.decode?.().catch(() => {}));
    }
    document.dispatchEvent(new Event('hero-loaded'));
  }

  /* ---- Helpers ---- */
  function write(l, key, el, prop, value) {
    if (l.cache[key] === value) return;
    l.cache[key] = value;
    el.style[prop] = value;
  }
  /* Scroll range of the pinned stage. In compositor mode this is read from the
     timeline itself, so script and compositor always agree. */
  function geometry() {
    const top = scrollY + track.getBoundingClientRect().top;
    let viewport = stage.offsetHeight;
    if (mode === 'css') {
      viewport = innerHeight;
      timeline ||= scenes[0].getAnimations()[0]?.timeline || null;
      const tl = timeline;
      if (tl && tl.startOffset && tl.endOffset) {
        const span = tl.endOffset.value - tl.startOffset.value - track.offsetHeight;
        if (span > 0) viewport = span;
      }
    }
    return {start: top, runway: track.offsetHeight - viewport};
  }
  function scrollPosition() {
    if (mode === 'static' || mode === 'auto') return current < 0 ? 0 : current;
    const {start, runway} = geometry();
    return runway > 0 ? clamp((scrollY - start) / runway * last, 0, last) : 0;
  }

  /* ---- Active scene: accessibility and copy, changed only on switch ---- */
  function select(index) {
    if (index === current) return;
    const moveFocus = current >= 0 && scenes[current].contains(document.activeElement);
    current = index;
    const scene = scenes[index];
    explore.setAttribute('href', scene.querySelector('.scene-primary').getAttribute('href'));
    explore.setAttribute('aria-label', `Explore destination: ${layers[index].title}`);
    studyPath.setAttribute('aria-label', `Find my study path: ${layers[index].title}`);
    load(index);
    [index - 1, index + 1].forEach(i => loadNear(i, moved));
    const destination = scene.dataset.destination;
    if (Object.hasOwn(D, destination)) active = destination;
    track.dataset.current = destination;
    scenes.forEach((s, i) => {
      const live = i === index;
      s.inert = !live;
      if (live) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
    });
    railNodes.forEach((n, i) => {
      if (i === index) n.setAttribute('aria-current', 'step'); else n.removeAttribute('aria-current');
    });
    const toPlan = index === last || mode === 'auto';
    cue.classList.toggle('at-end', toPlan);
    cueText.textContent = toPlan ? 'Continue to your plan' : 'Scroll to travel';
    cue.setAttribute('aria-label', toPlan ? 'Continue to the next section' : `Next destination: ${layers[index + 1].title}`);
    if (moveFocus) focusHeading(scene.querySelector('h2'));
  }

  /* Paint only the active scene and its neighbours, so a transition never
     has to decode or rasterise a large image mid-scroll, and scenes further
     away hold no graphics memory. */
  let nearCenter = -1;
  function setNear(center, force, also = -1) {
    const key = `${center}/${also}`;
    if (key === nearCenter && !force) return;
    nearCenter = key;
    /* The self-playing hero goes round: the scene after the last is the first. */
    const ring = (a, b) => mode === 'auto' ? Math.min(Math.abs(a - b), layers.length - Math.abs(a - b)) : Math.abs(a - b);
    layers.forEach((l, i) => {
      const near = ring(i, center) <= 1 || i === also;
      if (l.cache.near === near) return;
      l.cache.near = near;
      l.scene.dataset.near = String(near);
      l.scene.dataset.paint = String(near);
      if (near) loadNear(i, moved);
    });
  }

  let passed = -1;
  function markPassed(position) {
    const p = Math.floor(position + .001);
    if (p === passed) return;
    passed = p;
    railNodes.forEach((n, i) => n.classList.toggle('passed', i < position - .001));
  }

  /* ---- State from a scroll position (all modes) ---- */
  function state(position) {
    const lower = Math.floor(position);
    const upper = Math.min(lower + 1, last);
    const blend = lower === upper ? 0 : blendAt(position - lower);
    select(blend < .5 ? lower : upper);
    setNear(blend < .5 ? lower : upper);
    markPassed(position);
    return {lower, upper, blend};
  }

  /* ---- Script mode: paint one frame ---- */
  function paint(position) {
    const {lower, upper, blend} = state(position);
    const fraction = position - lower;
    const t = travel();
    layers.forEach((l, i) => {
      const visible = i === lower || (i === upper && blend > 0);
      const z = i === upper && upper !== lower ? '2' : i === lower ? '1' : '0';
      write(l, 'z', l.scene, 'zIndex', z);
      if (!visible) { write(l, 'o', l.scene, 'opacity', '0'); return; }
      const alpha = i === lower ? 1 : blend;
      const copy = i === lower ? 1 - clamp(blend * 2, 0, 1) : clamp((blend - .5) * 2, 0, 1);
      const slide = mode === 'static' ? 0 : clamp(i === upper && upper !== lower ? fraction - 1 : lower === upper ? 0 : fraction, -.75, .75);
      write(l, 'o', l.scene, 'opacity', alpha.toFixed(3));
      write(l, 'mo', l.mast, 'opacity', copy.toFixed(3));
      write(l, 'land', l.land, 'transform', `translate3d(0,${(slide * t.land).toFixed(1)}px,0)`);
      write(l, 'people', l.people, 'transform', `translate3d(0,${(-slide * t.people).toFixed(1)}px,0)`);
      write(l, 'mast', l.mast, 'transform', `translate3d(0,${(slide * t.title).toFixed(1)}px,0)`);
    });
    railFill.style.transform = `scaleY(${(position / last).toFixed(4)})`;
  }

  /* Pointer depth uses the separate translate property, so it combines with
     the scroll motion in every mode without touching it. */
  function paintPointer() {
    const px = pointer.x, py = pointer.y;
    const a = `${(px * -12).toFixed(1)}px ${(py * -8).toFixed(1)}px`;
    const b = `${(px * 14).toFixed(1)}px ${(py * 5).toFixed(1)}px`;
    const c = `${(px * -5).toFixed(1)}px 0px`;
    layers.forEach(l => {
      if (!l.cache.near) return;
      write(l, 'pl', l.land, 'translate', a);
      write(l, 'pp', l.people, 'translate', b);
      write(l, 'pm', l.mast, 'translate', c);
    });
  }

  function clearInline() {
    for (const l of layers) {
      for (const el of [l.scene, l.land, l.people, l.mast]) el.style.removeProperty('opacity'), el.style.removeProperty('transform');
      l.scene.style.removeProperty('z-index');
      l.cache = {near: l.cache.near};
    }
    railFill.style.removeProperty('transform');
  }

  /* ---- Self-playing mode: crossfade one pair of scenes over time ---- */
  let fade = null;            // {from, to, start} while a crossfade runs
  let holdTimer = 0;
  const paused = {user: false, hover: false, focus: false, hidden: document.hidden, away: false};
  const isPaused = () => Object.values(paused).some(Boolean);
  function paintPair(from, to, p) {
    const blend = smoother(clamp(p, 0, 1));
    const t = travel();
    select(blend < .5 ? from : to);
    setNear(blend < .5 ? from : to, false, blend < .5 ? to : from);
    layers.forEach((l, i) => {
      const isFrom = i === from, isTo = i === to && from !== to;
      write(l, 'z', l.scene, 'zIndex', isTo ? '2' : isFrom ? '1' : '0');
      if (!isFrom && !isTo) { write(l, 'o', l.scene, 'opacity', '0'); return; }
      const alpha = isFrom ? 1 : blend;
      const copy = isFrom ? (from === to ? 1 : 1 - clamp(blend * 2, 0, 1)) : clamp((blend - .5) * 2, 0, 1);
      const slide = from === to ? 0 : clamp(isTo ? p - 1 : p, -.75, .75);
      write(l, 'o', l.scene, 'opacity', alpha.toFixed(3));
      write(l, 'mo', l.mast, 'opacity', copy.toFixed(3));
      write(l, 'land', l.land, 'transform', `translate3d(0,${(slide * t.land).toFixed(1)}px,0)`);
      write(l, 'people', l.people, 'transform', `translate3d(0,${(-slide * t.people).toFixed(1)}px,0)`);
      write(l, 'mast', l.mast, 'transform', `translate3d(0,${(slide * t.title).toFixed(1)}px,0)`);
    });
    railFill.style.transform = `scaleY(${((blend < .5 ? from : to) / last).toFixed(4)})`;
  }
  let fadeToken = 0;
  async function crossfade(to) {
    to = ((to % layers.length) + layers.length) % layers.length;
    const token = ++fadeToken;
    clearTimeout(holdTimer);
    // A new choice during a crossfade: finish on the scene that is showing, then go on from there.
    if (fade) { fade = null; paintPair(Math.max(0, current), Math.max(0, current), 1); }
    if (to === Math.max(0, current)) { schedule(); return; }
    load(to);
    await arrived(to, 4000);
    if (mode !== 'auto' || token !== fadeToken) return;
    load((to + 1) % layers.length);
    fade = {from: Math.max(0, current), to, start: 0};
    queue();
  }
  function schedule() {
    clearTimeout(holdTimer);
    if (mode !== 'auto' || isPaused() || fade) return;
    holdTimer = setTimeout(() => { if (mode === 'auto' && !isPaused()) crossfade(current + 1); }, HOLD);
  }
  function setPaused(on, why) {
    paused[why] = on;
    if (why === 'user') {
      playToggle.setAttribute('aria-label', on ? 'Play the destination slideshow' : 'Pause the destination slideshow');
      playToggle.classList.toggle('is-paused', on);
    }
    if (isPaused()) clearTimeout(holdTimer); else schedule();
  }
  // A mouse over the hero pauses it (a touch does not: it has no way to leave).
  const hoverPause = e => { if (mode === 'auto' && e.pointerType === 'mouse' && !paused.hover) setPaused(true, 'hover'); };
  stage.addEventListener('pointerover', hoverPause);
  stage.addEventListener('pointermove', hoverPause, {passive: true});
  stage.addEventListener('pointerleave', () => setPaused(false, 'hover'));
  // Keyboard focus pauses; a mouse click on a dot does not keep it paused once the pointer leaves.
  stage.addEventListener('focusin', e => { if (mode === 'auto' && e.target.matches?.(':focus-visible')) setPaused(true, 'focus'); });
  stage.addEventListener('focusout', e => { if (!stage.contains(e.relatedTarget)) setPaused(false, 'focus'); });
  document.addEventListener('visibilitychange', () => setPaused(document.hidden, 'hidden'));
  new IntersectionObserver(([e]) => setPaused(!e.isIntersecting, 'away'), {threshold: .25}).observe(stage);

  /* ---- Animation loop ---- */
  function tick(now) {
    frame = 0;
    const dt = clamp(now - (lastTime || now - 16), 4, 50);
    lastTime = now;
    target = scrollPosition();
    let moving = false;
    if (mode === 'js') {
      const k = 1 - Math.exp(-dt / 45);
      painted += (target - painted) * k;
      if (Math.abs(target - painted) < .0004) painted = target;
      paint(painted);
      moving = Math.abs(target - painted) > 0;
    } else if (mode === 'css') {
      painted = target;
      state(painted);
    } else if (mode === 'auto') {
      if (fade) {
        fade.start ||= now;
        const p = (now - fade.start) / FADE;
        paintPair(fade.from, fade.to, p);
        if (p >= 1) { fade = null; schedule(); } else moving = true;
      } else paintPair(Math.max(0, current), Math.max(0, current), 1);
    } else paint(current < 0 ? 0 : current);
    const kp = 1 - Math.exp(-dt / 180);
    pointer.x += (pointer.tx - pointer.x) * kp;
    pointer.y += (pointer.ty - pointer.y) * kp;
    if (mode !== 'static') paintPointer();
    moving ||= Math.abs(pointer.tx - pointer.x) > .002 || Math.abs(pointer.ty - pointer.y) > .002;
    if (moving) queue();
    else lastTime = 0;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function visible() {
    const r = track.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }

  /* ---- Travel to a scene with the browser's own smooth scrolling ---- */
  function go(index, {animate = false, focus = false} = {}) {
    if (index === undefined || !track.getClientRects().length) return;
    clearTimeout(idleTimer);
    load(index);
    if (mode === 'auto') {
      if (animate) crossfade(index);
      else { fade = null; select(index); paintPair(index, index, 1); schedule(); }
      if (focus) { window.scrollTo({top: Math.max(0, geometry().start), behavior: 'instant'}); focusHeading(scenes[index].querySelector('h2')); }
      return;
    }
    const {runway, start} = geometry();
    if (mode !== 'static') {
      const y = Math.max(0, start + runway * index / last);
      if (animate && !motionIsReduced()) window.scrollTo({top: y, behavior: 'smooth'});
      else {
        window.scrollTo({top: y, behavior: 'instant'});
        painted = target = index;
        if (mode === 'js') paint(index); else state(index);
      }
    } else {
      select(index);
      setNear(index);
      paint(index);
      if (focus) window.scrollTo({top: Math.max(0, start), behavior: 'instant'});
    }
    queue();
    if (focus) focusHeading(scenes[index].querySelector('h2'));
  }

  /* Settle into a complete scene when scrolling stops between two scenes.
     While the page's smooth wheel scrolling is still gliding, wait for it to finish. */
  function settle() {
    if (mode === 'static' || mode === 'auto' || window.smoothScroll?.busy()) return;
    const {runway, start} = geometry();
    if (runway <= 0) return;
    const position = clamp((scrollY - start) / runway * last, -1, last + 1);
    if (position <= 0 || position >= last) return;
    const fraction = position - Math.floor(position);
    if (fraction < .03 || fraction > .97) return;
    const stop = direction > 0 ? (fraction > .15 ? Math.ceil(position) : Math.floor(position))
                               : (fraction < .85 ? Math.floor(position) : Math.ceil(position));
    window.scrollTo({top: start + runway * stop / last, behavior: 'smooth'});
  }
  const hasScrollEnd = 'onscrollend' in window;

  let moved = false;
  function onScroll() {
    const y = scrollY;
    const change = y - previousScroll;
    previousScroll = y;
    if (change) moved = true;
    if (visible()) queue();
    if (mode === 'static' || mode === 'auto' || !change) return;
    direction = Math.sign(change);
    if (!hasScrollEnd) { clearTimeout(idleTimer); idleTimer = setTimeout(settle, 180); }
  }

  function setMode(initial) {
    const next = motionIsReduced() ? 'static' : layers.length > AUTO_FROM ? 'auto' : timelineSupport ? 'css' : 'js';
    if (next === mode && initial !== true) return;
    mode = next;
    timeline = null;
    document.body.classList.toggle('destination-pinned', mode === 'css' || mode === 'js');
    document.body.classList.toggle('hero-css', mode === 'css');
    document.body.classList.toggle('hero-auto', mode === 'auto');
    playToggle.hidden = mode !== 'auto';
    rail.style.setProperty('--rail-n', layers.length + (mode === 'auto' ? 1.5 : 0));
    if (mode === 'auto') setPaused(paused.user, 'user'); else { clearTimeout(holdTimer); fade = null; }
    clearTimeout(idleTimer);
    clearInline();
    if (mode === 'css') buildKeyframes();
    if (mode === 'static') {
      pointer = {x: 0, y: 0, tx: 0, ty: 0};
      for (const l of layers) for (const el of [l.land, l.people, l.mast]) el.style.removeProperty('translate');
      document.body.classList.remove('hero-intro');
    }
    if (initial === true) return;
    /* A preference change while the hero is on screen keeps the same scene in view. */
    const index = Math.max(0, current);
    const r = track.getBoundingClientRect();
    painted = target = index;
    if (mode === 'auto') { paintPair(index, index, 1); schedule(); }
    else if (r.top < 100 && r.bottom > 0) go(index);
    else if (mode === 'css') state(index);
    else paint(index);
    queue();
  }

  /* ---- Pointer depth (fine pointers only) ---- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  stage.addEventListener('pointermove', e => {
    if (!fine.matches || mode === 'static') return;
    pointer.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1);
    pointer.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1);
    queue();
  }, {passive: true});
  stage.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; queue(); });

  addEventListener('scroll', onScroll, {passive: true});
  if (hasScrollEnd) addEventListener('scrollend', () => { if (visible()) settle(); });
  document.addEventListener('smooth-scroll-end', () => { if (visible()) settle(); });
  addEventListener('resize', () => {
    for (const l of layers) l.cache = {near: l.cache.near};
    if (mode === 'css') buildKeyframes();
    queue();
  }, {passive: true});
  document.addEventListener('destination-motion-change', setMode);
  document.addEventListener('destination-jump', e => go(indexFor.get(e.detail), {focus: true}));
  document.addEventListener('page-change', () => { for (const l of layers) l.cache = {near: l.cache.near}; queue(); });

  /* ---- Start ---- */
  if (location.hash.startsWith('#destination-')) {
    const i = indexFor.get(location.hash.slice('#destination-'.length));
    if (i !== undefined) load(i);
  }
  setMode(true);
  painted = target = scrollPosition();
  const startScene = clamp(Math.round(painted), 0, last);
  load(startScene);
  setNear(startScene, true);
  if (mode === 'css') state(painted);
  else if (mode === 'auto') { paintPair(startScene, startScene, 1); schedule(); }
  else paint(mode === 'static' ? Math.max(0, current) : painted);
  // Opened on a destination page (v1.22): the home hero's photos wait until the home page is shown.
  const home = document.getElementById('homepage');
  const onHome = () => !home || !home.classList.contains('hide');
  if (onHome()) loadInOrder();
  else {
    const wait = () => { if (onHome()) { document.removeEventListener('page-change', wait); loadInOrder(); } };
    document.addEventListener('page-change', wait);
  }
  if (mode !== 'static' && scrollY < 40 && !introDone) {
    introDone = true;
    document.body.classList.add('hero-intro');
    setTimeout(() => document.body.classList.remove('hero-intro'), 3200);
  }
})();
