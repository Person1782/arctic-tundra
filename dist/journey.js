// The illustrated world is one fixed surface. The document controls its state.
const root = document.documentElement;
const world = document.querySelector('.world');
const panel = document.querySelector('#chapter-index');
const sections = [...document.querySelectorAll('[data-beat]')];
const links = [...panel.querySelectorAll('[data-index-link]')];
const ranges = [...document.querySelectorAll('[data-comparison]')];
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));

function startJourney() {
  const listeners = new AbortController();
  const listen = (target, name, action, options = {}) => target.addEventListener(name, action, { ...options, signal: listeners.signal });
  const manual = new Map();
  let geometry = [];
  let landmarks = {};
  let viewport = 0;
  let mast = 0;
  let active = '';
  let frame = 0;
  let measureFrame = 0;
  let observer;
  let detailObserver;

  function syncRange(range, value) {
    const integer = Math.round(value * 100);
    if (Number(range.value) !== integer) range.value = String(integer);
    const label = integer === 0 ? range.dataset.first : integer === 100 ? range.dataset.last : range.dataset.middle;
    range.setAttribute('aria-valuetext', label);
    range.style.setProperty('--range-fill', integer + '%');
  }

  function observationValue(id, y) {
    const chapter = landmarks[id];
    const raw = clamp((y + mast - chapter.top) / Math.max(1, chapter.height - viewport * .86));
    return manual.get(id) ?? raw;
  }

  function update() {
    frame = 0;
    if (!geometry.length) return;
    const y = window.scrollY;
    const target = y + Math.max(mast + 2, viewport * .33);
    let current = geometry[0];
    for (const item of geometry) {
      if (item.top > target) break;
      current = item;
    }
    if (current.id !== active) {
      active = current.id;
      for (const link of links) {
        if (link.dataset.indexLink === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
      document.body.dataset.chapter = active;
    }
    document.body.dataset.head = y > Math.min(70, viewport * .09) ? 'solid' : 'clear';
    if (motionPreference.matches) return;

    // Read cached geometry only. Remove an override once its section leaves view.
    for (const id of manual.keys()) {
      const chapter = landmarks[id];
      if (y > chapter.top + chapter.height || y + viewport < chapter.top) manual.delete(id);
    }
    const opening = clamp(y / landmarks.opening.height);
    const returnHome = clamp((landmarks.closing.top - y) / viewport);
    const approach = opening * returnHome;
    world.style.setProperty('--camera-scale', String(1 + .035 * approach));
    world.style.setProperty('--camera-y', (-5 * approach) + 'px');
    const nearBankDrift = opening * (1 - clamp((y - landmarks.location.top + mast) / (viewport * .45)));
    world.style.setProperty('--near-shift', (12 * nearBankDrift) + 'px');

    const season = observationValue('seasons', y);
    const geographicReveal = clamp((y + viewport * .23 - landmarks.location.top) / Math.max(1, landmarks.location.height * .55));
    const winter = geographicReveal * (1 - season);
    const study = observationValue('change', y);
    const leaveStudy = clamp((landmarks.closing.top - y - viewport * .05) / Math.max(1, viewport * .48));
    world.style.setProperty('--winter', String(winter));
    world.style.setProperty('--study', (100 * study * leaveStudy) + '%');
    world.style.setProperty('--study-on', study > 0 && leaveStudy > 0 ? '1' : '0');
    syncRange(ranges[0], season);
    syncRange(ranges[1], study);
    for (const chapter of geometry) {
      if (chapter.top > y + viewport * 1.15 || chapter.top + chapter.height < y - viewport * .15) continue;
      const progress = clamp((y + viewport * .75 - chapter.top) / Math.max(1, chapter.height * .8));
      chapter.element.style.setProperty('--beat-progress', String(progress));
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    measureFrame = 0;
    viewport = window.innerHeight;
    mast = document.querySelector('.mast-inner').offsetHeight;
    geometry = sections.map(element => {
      const rect = element.getBoundingClientRect();
      return {element, id: element.id, top: rect.top + window.scrollY, height: rect.height};
    });
    landmarks = Object.fromEntries(geometry.map(sc => [sc.id, sc]));
    schedule();
  }
  function scheduleMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function preferenceChanged() {
    root.classList.toggle('motion', !motionPreference.matches);
    manual.clear();
    if (motionPreference.matches) world.removeAttribute('style');
    measure();
  }

  const variants = [['.winter', '#seasons'], ['.study', '#change']];
  function loadPlate(img) {
    if (!img.src) img.src = img.dataset.src;
  }
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const variant = variants.find(([, selector]) => entry.target.matches(selector));
        loadPlate(world.querySelector(variant[0]));
        observer.unobserve(entry.target);
      }
    }, {rootMargin: '35% 0px'});
    variants.forEach(([, selector]) => observer.observe(document.querySelector(selector)));
    detailObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-studied');
          detailObserver.unobserve(entry.target);
        }
      }
    }, {threshold:.45});
    document.querySelectorAll('.specimen-plant .field-plate, .specimen-animal .field-plate').forEach(plate => detailObserver.observe(plate));
  } else {
    variants.forEach(([selector]) => loadPlate(world.querySelector(selector)));
  }
  for (const image of world.querySelectorAll('img')) {
    listen(image, 'error', () => { image.hidden = true; });
    if (image.complete && image.getAttribute('src') && !image.naturalWidth) image.hidden = true;
  }
  function replaceMissingPlate(image) {
    const slot = document.createElement('div');
    slot.className = 'missing-plate';
    slot.setAttribute('role', 'img');
    slot.setAttribute('aria-label', image.alt);
    slot.textContent = image.alt;
    slot.style.aspectRatio = image.width && image.height ? image.width + '/' + image.height : '2/1';
    image.replaceWith(slot);
  }
  for (const image of document.querySelectorAll('figure img')) {
    listen(image, 'error', () => replaceMissingPlate(image), {once:true});
    if (image.complete && !image.naturalWidth) replaceMissingPlate(image);
  }
  for (const range of ranges) {
    listen(range, 'input', () => {
      manual.set(range.dataset.comparison, Number(range.value) / 100);
      schedule();
    });
  }
  for (const link of links) {
    listen(link, 'click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (typeof panel.hidePopover === 'function') panel.hidePopover();
      const heading = document.getElementById(link.dataset.indexLink + '-heading');
      requestAnimationFrame(() => heading.focus({preventScroll:true}));
    });
  }
  listen(window, 'scroll', schedule, {passive:true});
  listen(window, 'resize', scheduleMeasure, {passive:true});
  listen(motionPreference, 'change', preferenceChanged);
  const resize = new ResizeObserver(scheduleMeasure);
  resize.observe(document.querySelector('main'));
  document.fonts.ready.then(() => { if (!listeners.signal.aborted) scheduleMeasure(); });
  preferenceChanged();

  listen(window, 'pagehide', () => {
    listeners.abort();
    observer?.disconnect();
    detailObserver?.disconnect();
    resize.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(measureFrame);
  }, {once:true});
}

startJourney();
window.addEventListener('pageshow', event => { if (event.persisted) startJourney(); });
