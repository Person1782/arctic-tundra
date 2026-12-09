// Chapter geometry is refreshed on resize or when a field note opens.
const root = document.documentElement;
const panel = document.querySelector('#chapter-index');
const sections = [...document.querySelectorAll('[data-beat]')];
const links = [...panel.querySelectorAll('[data-index-link]')];
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));

function startJourney() {
  const listeners = new AbortController();
  const listen = (target, name, action, options = {}) =>
    target.addEventListener(name, action, {...options, signal:listeners.signal});
  const manual = new Map();
  let geometry = [];
  let mast = 0;
  let viewport = 0;
  let active = '';
  let frame = 0;
  let measureFrame = 0;

  function paintSequence(chapter, scrollTop) {
    const {element, range, top, runwayHeight, stageHeight} = chapter;
    if (scrollTop + viewport < top || scrollTop > top + runwayHeight) manual.delete(element.id);
    const distance = Math.max(1, runwayHeight - stageHeight);
    const position = clamp((scrollTop + mast - top) / distance);
    const value = manual.get(element.id) ?? position;
    const percent = Math.round(value * 100);
    // The thaw blends throughout. Each animal pose holds before the next one takes over.
    const isCrossing = element.id === 'change';
    if (isCrossing) element.style.setProperty('--first-step-mix', String(clamp((value - .23) / .13)));
    const lastFrame = isCrossing ? clamp((value - .65) / .13) : value;
    element.style.setProperty('--sequence-mix', String(lastFrame));
    range.style.setProperty('--range-fill', percent + '%');
    if (Number(range.value) !== percent) range.value = String(percent);
    const atFirst = isCrossing ? value < .3 : percent === 0;
    const atLast = isCrossing ? value >= .72 : percent === 100;
    range.setAttribute('aria-valuetext', atFirst ? range.dataset.first : atLast ? range.dataset.last : range.dataset.middle);
  }
  function update() {
    frame = 0;
    if (!geometry.length) return;
    const y = window.scrollY;
    const focusLine = y + Math.max(mast + 2, viewport * .31);
    let current = geometry[0];
    for (const chapter of geometry) {
      if (chapter.top > focusLine) break;
      current = chapter;
    }
    if (current.element.id !== active) {
      active = current.element.id;
      for (const link of links) {
        if (link.dataset.indexLink === active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
    document.body.dataset.head = y > Math.min(56, viewport * .07) ? 'solid' : 'clear';
    if (motionPreference.matches) return;
    for (const chapter of geometry) {
      if (chapter.range) paintSequence(chapter, y);
      if (chapter.top > y + viewport || chapter.top + chapter.height < y) continue;
      const progress = clamp((y + viewport * .7 - chapter.top) / Math.max(1, chapter.height * .8));
      chapter.element.style.setProperty('--beat-progress', String(progress));
      if (chapter.element.id === 'opening') {
        chapter.element.style.setProperty('--cover-scale', String(1 + .025 * clamp(y / chapter.height)));
      }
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
      return {
        element, top: rect.top + window.scrollY, height: rect.height,
        range: element.querySelector('[data-comparison]'),
        runwayHeight: element.querySelector('.scrub-runway')?.offsetHeight,
        stageHeight: element.querySelector('.scrub-stage')?.offsetHeight
      };
    });
    schedule();
  }
  function scheduleMeasure() {
    if (!measureFrame) measureFrame = requestAnimationFrame(measure);
  }
  function preferenceChanged() {
    root.classList.toggle('motion', !motionPreference.matches);
    manual.clear();
    measure();
  }

  for (const range of document.querySelectorAll('[data-comparison]')) {
    listen(range, 'input', () => {
      manual.set(range.dataset.comparison, Number(range.value) / 100);
      schedule();
    });
  }
  for (const link of links) {
    listen(link, 'click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      panel.hidePopover?.();
      const heading = document.getElementById(link.dataset.indexLink + '-heading');
      requestAnimationFrame(() => heading.focus({preventScroll:true}));
    });
  }
  for (const image of document.querySelectorAll('figure img')) {
    function replaceMissing() {
      const slot = document.createElement('div');
      slot.className = 'missing-plate';
      slot.setAttribute('role','img');
      slot.setAttribute('aria-label',image.alt);
      slot.textContent = image.alt;
      slot.style.aspectRatio = image.getAttribute('width') + '/' + image.getAttribute('height');
      image.replaceWith(slot);
    }
    listen(image, 'error', replaceMissing, {once:true});
    if (image.complete && !image.naturalWidth) replaceMissing();
  }
  for (const note of document.querySelectorAll('details')) listen(note, 'toggle', scheduleMeasure);
  listen(window, 'scroll', schedule, {passive:true});
  listen(window, 'resize', scheduleMeasure, {passive:true});
  listen(motionPreference, 'change', preferenceChanged);
  const resize = new ResizeObserver(scheduleMeasure);
  resize.observe(document.querySelector('main'));
  document.fonts.ready.then(() => { if (!listeners.signal.aborted) scheduleMeasure(); });
  preferenceChanged();
  listen(window, 'pagehide', () => {
    listeners.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
    cancelAnimationFrame(measureFrame);
  }, {once:true});
}
startJourney();
window.addEventListener('pageshow', event => { if (event.persisted) startJourney(); });
