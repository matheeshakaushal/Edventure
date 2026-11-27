/* edventure hero · scroll-driven destination scenes
   One sticky stage. Page scrolling sets a target position; a time-based
   spring eases the painted position toward it every animation frame.
   Only transforms and opacity change per frame, and only on the two
   scenes that are visible. Accessibility state changes only when the
   active scene changes. */
(() => {
  const track = document.querySelector('.destination-scroll');
  if (!track || !CSS.supports('position', 'sticky')) return;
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

  const layers = scenes.map(scene => ({
    scene,
    land: scene.querySelector('.scene-landscape'),
    people: scene.querySelector('.scene-students'),
    mast: scene.querySelector('.scene-masthead'),
    images: scene.querySelectorAll('.scene-landscape img, .scene-students img'),
    title: scene.querySelector('h2').textContent,
    cache: {}
  }));

  let pinned = false;
  let current = -1;
  let target = 0;
  let painted = 0;
  let frame = 0;
  let lastTime = 0;
  let pointer = {x: 0, y: 0, tx: 0, ty: 0};
  let autoScroll = null;
  let idleTimer = 0;
  let direction = 1;
  let previousScroll = scrollY;
  let introDone = false;

  track.style.setProperty('--scene-intervals', last);
  document.body.classList.add('destination-enhanced');
  heroActions.hidden = false;
  rail.hidden = false;
  cue.hidden = false;

  /* ---- Rail (scroll indicator) ---- */
  rail.innerHTML = `<div class="rail-body"><div class="rail-line"><i></i></div>${layers.map((l, i) =>
      `<button class="rail-node" type="button" data-scene="${i}" aria-label="${l.title}"><span class="rail-label">${l.title}</span><span class="rail-dot"></span></button>`).join('')}</div>`;
  const railFill = rail.querySelector('.rail-line i');
  const railNodes = [...rail.querySelectorAll('.rail-node')];
  rail.addEventListener('click', e => {
    const node = e.target.closest('.rail-node');
    if (node) go(+node.dataset.scene, {animate: true});
  });
  cue.addEventListener('click', () => {
    if (current < last && pinned) go(current + 1, {animate: true});
    else {
      const next = document.getElementById('start');
      next.scrollIntoView({behavior: motionIsReduced() ? 'instant' : 'smooth'});
    }
  });

  studyPath.addEventListener('click', () => {
    const plan = scenes[current].querySelector('a.scene-secondary');
    if (plan) { location.hash = plan.hash; return; }
    active = scenes[current].dataset.destination;
    openTool('path');
  });

  /* ---- Helpers ---- */
  function load(index) {
    const l = layers[index];
    if (!l) return;
    for (const img of l.images) if (img.loading === 'lazy') img.loading = 'eager';
  }
  function write(l, key, el, prop, value) {
    if (l.cache[key] === value) return;
    l.cache[key] = value;
    if (prop === 'opacity') el.style.opacity = value;
    else el.style.transform = value;
  }
  function geometry() {
    const bounds = track.getBoundingClientRect();
    const runway = track.offsetHeight - stage.offsetHeight;
    return {bounds, runway, start: scrollY + bounds.top};
  }
  function scrollPosition() {
    if (!pinned) return current < 0 ? 0 : current;
    const {bounds, runway} = geometry();
    return runway > 0 ? clamp(-bounds.top / runway * last, 0, last) : 0;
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
    [index - 1, index, index + 1].forEach(load);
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
    cue.classList.toggle('at-end', index === last);
    cueText.textContent = index === last ? 'Continue to your plan' : 'Scroll to travel';
    cue.setAttribute('aria-label', index === last ? 'Continue to the next section' : `Next destination: ${layers[index + 1].title}`);
    if (moveFocus) focusHeading(scene.querySelector('h2'));
  }

  /* Keep the active scene and its neighbours rasterised ahead of time, so a
     transition never has to decode or paint a large image mid-scroll. */
  let nearCenter = -1;
  function setNear(center, force) {
    if (center === nearCenter && !force) return;
    nearCenter = center;
    layers.forEach((l, i) => {
      const near = Math.abs(i - center) <= 1;
      if (l.cache.near === near) return;
      l.cache.near = near;
      l.scene.dataset.near = String(near);
      if (near) load(i);
    });
  }

  /* ---- Paint one frame ---- */
  function paint(position) {
    const lower = Math.floor(position);
    const upper = Math.min(lower + 1, last);
    const fraction = position - lower;
    const blend = lower === upper ? 0 : smoother(clamp((fraction - .04) / .92, 0, 1));
    select(blend < .5 ? lower : upper);

    const mobile = innerWidth < 680;
    const landTravel = mobile ? 130 : 200;
    const personTravel = mobile ? 42 : 90;
    const titleTravel = innerHeight < 480 ? 24 : 60;
    const px = pointer.x, py = pointer.y;

    layers.forEach((l, i) => {
      const visible = i === lower || (i === upper && blend > 0);
      if (visible && !l.cache.near) setNear(i, true);
      const show = visible || l.cache.near;
      if (l.cache.paint !== show) {
        l.cache.paint = show;
        l.scene.dataset.paint = String(show);
      }
      const z = i === upper && upper !== lower ? '2' : i === lower ? '1' : '0';
      if (l.cache.z !== z) { l.cache.z = z; l.scene.style.zIndex = z; }
      if (!visible) { write(l, 'o', l.scene, 'opacity', '0'); return; }
      const alpha = i === lower ? 1 : blend;
      const copy = i === lower ? 1 - clamp(blend * 2, 0, 1) : clamp((blend - .5) * 2, 0, 1);
      const slide = i === upper && upper !== lower ? Math.max(-.75, fraction - 1) : Math.min(.75, lower === upper ? 0 : fraction);
      write(l, 'o', l.scene, 'opacity', alpha.toFixed(3));
      write(l, 'mo', l.mast, 'opacity', copy.toFixed(3));
      write(l, 'land', l.land, 'transform', `translate3d(${(px * -12).toFixed(1)}px,${(slide * landTravel + py * -8).toFixed(1)}px,0) scale(1.06)`);
      write(l, 'people', l.people, 'transform', `translate3d(${(px * 14).toFixed(1)}px,${(-slide * personTravel + py * 5).toFixed(1)}px,0)`);
      write(l, 'mast', l.mast, 'transform', `translate3d(${(px * -5).toFixed(1)}px,${(slide * titleTravel).toFixed(1)}px,0)`);
    });

    const progress = position / last;
    railFill.style.transform = `scaleY(${progress.toFixed(4)})`;
    railNodes.forEach((n, i) => n.classList.toggle('passed', i < position - .001));
  }

  /* ---- Animation loop ---- */
  function tick(now) {
    frame = 0;
    const dt = clamp(now - (lastTime || now - 16), 4, 50);
    lastTime = now;
    if (autoScroll) stepAutoScroll(now);
    target = scrollPosition();
    const k = 1 - Math.exp(-dt / 45);
    painted += (target - painted) * k;
    if (Math.abs(target - painted) < .0004) painted = target;
    const kp = 1 - Math.exp(-dt / 180);
    pointer.x += (pointer.tx - pointer.x) * kp;
    pointer.y += (pointer.ty - pointer.y) * kp;
    paint(pinned ? painted : current < 0 ? 0 : current);
    const moving = autoScroll || Math.abs(target - painted) > 0 || Math.abs(pointer.tx - pointer.x) > .002 || Math.abs(pointer.ty - pointer.y) > .002;
    if (moving) queue();
    else { lastTime = 0; setNear(Math.round(painted)); }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function visible() {
    const r = track.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  }

  /* ---- Programmatic scrolling with easing (rail clicks and settling) ---- */
  function scrollToY(y, duration) {
    const from = scrollY;
    if (Math.abs(y - from) < 2) return;
    autoScroll = {from, to: y, start: performance.now(), duration};
    queue();
  }
  function stepAutoScroll(now) {
    const a = autoScroll;
    const t = clamp((now - a.start) / a.duration, 0, 1);
    const e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo({top: a.from + (a.to - a.from) * e, behavior: 'instant'});
    if (t >= 1) autoScroll = null;
  }
  function cancelAuto() {
    autoScroll = null;
    clearTimeout(idleTimer);
  }

  function go(index, {animate = false, focus = false} = {}) {
    if (index === undefined || !track.getClientRects().length) return;
    cancelAuto();
    load(index);
    const {runway, start} = geometry();
    if (pinned) {
      const y = Math.max(0, start + runway * index / last);
      if (animate && !motionIsReduced()) scrollToY(y, clamp(420 + Math.abs(index - painted) * 220, 500, 1300));
      else {
        window.scrollTo({top: y, behavior: 'instant'});
        painted = target = index;
      }
    } else {
      select(index);
      if (focus) window.scrollTo({top: Math.max(0, start), behavior: 'instant'});
    }
    paint(pinned ? painted : index);
    queue();
    if (focus) focusHeading(scenes[index].querySelector('h2'));
  }

  /* Settle into a complete scene when scrolling stops between two scenes. */
  function settle() {
    if (!pinned || autoScroll) return;
    const {runway, start} = geometry();
    if (runway <= 0) return;
    const position = clamp((scrollY - start) / runway * last, -1, last + 1);
    if (position <= 0 || position >= last) return;
    const fraction = position - Math.floor(position);
    if (fraction < .03 || fraction > .97) return;
    const stop = direction > 0 ? (fraction > .15 ? Math.ceil(position) : Math.floor(position))
                               : (fraction < .85 ? Math.floor(position) : Math.ceil(position));
    scrollToY(start + runway * stop / last, clamp(Math.abs(stop - position) * 900, 320, 700));
  }

  function onScroll() {
    const y = scrollY;
    const change = y - previousScroll;
    previousScroll = y;
    if (visible()) queue();
    if (autoScroll || !pinned || !change) return;
    direction = Math.sign(change);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(settle, 150);
  }

  function preference() {
    const was = pinned;
    pinned = !motionIsReduced();
    document.body.classList.toggle('destination-pinned', pinned);
    if (was !== pinned) {
      cancelAuto();
      const index = Math.max(0, current);
      painted = target = index;
      if (track.getBoundingClientRect().top < 100) go(index);
    }
    if (!pinned) {
      pointer = {x: 0, y: 0, tx: 0, ty: 0};
      document.body.classList.remove('hero-intro');
    }
    queue();
  }

  /* ---- Pointer depth (fine pointers only) ---- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  stage.addEventListener('pointermove', e => {
    if (!fine.matches || !pinned) return;
    pointer.tx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1);
    pointer.ty = clamp(e.clientY / innerHeight * 2 - 1, -1, 1);
    queue();
  }, {passive: true});
  stage.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; queue(); });

  for (const type of ['wheel', 'touchstart', 'keydown']) {
    addEventListener(type, e => {
      if (type === 'keydown' && !['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key)) return;
      if (autoScroll) cancelAuto();
    }, {passive: true});
  }
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', () => { for (const l of layers) l.cache = {}; queue(); }, {passive: true});
  document.addEventListener('destination-motion-change', preference);
  document.addEventListener('destination-jump', e => go(indexFor.get(e.detail), {focus: true}));
  document.addEventListener('page-change', () => { for (const l of layers) l.cache = {}; queue(); });

  const decodeAll = () => layers.forEach((l, i) => { load(i); l.images.forEach(img => img.decode?.().catch(() => {})); });
  if (document.readyState === 'complete') setTimeout(decodeAll, 600);
  else addEventListener('load', () => setTimeout(decodeAll, 600), {once: true});

  /* ---- Start ---- */
  if (location.hash.startsWith('#destination-')) {
    const i = indexFor.get(location.hash.slice('#destination-'.length));
    if (i !== undefined) load(i);
  }
  preference();
  painted = target = scrollPosition();
  select(Math.round(painted));
  setNear(Math.round(painted), true);
  paint(pinned ? painted : current);
  if (pinned && scrollY < 40 && !introDone) {
    introDone = true;
    document.body.classList.add('hero-intro');
    setTimeout(() => document.body.classList.remove('hero-intro'), 2200);
  }
})();
