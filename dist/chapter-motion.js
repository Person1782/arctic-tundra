(() => {
  const desktop = matchMedia('screen and (min-width: 901px) and (min-height: 521px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spreads = [...document.querySelectorAll('.story-section')].map(section => {
    const rail = section.querySelector('[data-photo-rail]');
    const frames = [...rail.querySelectorAll('[data-photo-at]')].map(figure => ({
      figure,
      image: figure.querySelector('img'),
      question: document.getElementById(section.id + '-q' + figure.dataset.photoAt),
      start: 0,
      exposure: null,
      camera: null
    }));
    return {section, rail, frames, side: section.classList.contains('read-right') ? 1 : -1, current: -1};
  });
  let pending = 0;
  let needsMeasure = true;
  let viewport = 1;
  let dissolve = 1;

  function measure(y) {
    viewport = innerHeight;
    dissolve = Math.max(90, Math.min(viewport * .21, 215));
    for (const spread of spreads) {
      const bounds = spread.section.getBoundingClientRect();
      spread.start = bounds.top + y;
      spread.end = bounds.bottom + y;
      for (const frame of spread.frames) {
        frame.start = frame.question.getBoundingClientRect().top + y - viewport * .5;
      }
    }
    needsMeasure = false;
  }

  function select(spread, current) {
    if (current === spread.current) return;
    const focused = spread.rail.contains(document.activeElement);
    spread.frames.forEach(({figure}, index) => {
      const active = index === current;
      figure.classList.toggle('is-current', active);
      figure.inert = !active;
      if (active) figure.removeAttribute('aria-hidden');
      else figure.setAttribute('aria-hidden', 'true');
    });
    spread.current = current;
    if (focused) spread.frames[current].figure.querySelector('a').focus({preventScroll: true});
  }

  const unit = value => Math.max(0, Math.min(1, value));

  function expose(frame, value, side) {
    if (value === frame.exposure) return;
    frame.figure.style.setProperty('--exposure', value);
    frame.figure.style.visibility = value === 0 ? 'hidden' : 'visible';
    const dissolving = value > 0 && value < 1;
    frame.figure.classList.toggle('is-dissolving', dissolving);
    if (dissolving) frame.figure.style.setProperty('--sweep', ((side < 0 ? value : 1 - value) * 100).toFixed(2) + '%');
    frame.exposure = value;
  }

  function project(spread, y) {
    const {frames} = spread;
    let current = 0;
    let covered = false;
    // Later exposures are stacked over earlier ones. Leave the photograph below
    // opaque until the incoming one covers it, avoiding a dark flash halfway.
    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      const phase = i ? unit((y - frame.start + dissolve) / (2 * dissolve)) : 1;
      const amount = reduced.matches ? Number(phase >= .5) : phase * phase * (3 - 2 * phase);
      const opacity = covered ? 0 : Number(amount.toFixed(4));
      expose(frame, opacity, spread.side);
      if (phase >= .5) current = Math.max(i, current);
      if (opacity === 1) covered = true;
      if (!opacity || reduced.matches) continue;

      const start = i ? frame.start - dissolve : spread.start - viewport;
      const end = frames[i + 1] ? frames[i + 1].start + dissolve : spread.end;
      const distance = unit((y - start) / Math.max(1, end - start));
      const x = spread.side * (distance - .5) * 5;
      const camera = 'translate3d(' + x.toFixed(3) + '%,calc(' + ((distance - .5) * 10).toFixed(3) +
        '% * var(--vertical-travel, 1)),0) scale(' + (1.18 - .06 * distance).toFixed(4) + ')';
      if (camera !== frame.camera) {
        frame.image.style.setProperty('--camera', camera);
        frame.camera = camera;
      }
    }
    select(spread, current);
  }

  function render() {
    pending = 0;
    if (!desktop.matches) return;
    const y = scrollY;
    const measured = needsMeasure;
    if (measured) measure(y);
    for (const spread of spreads) {
      if (measured || (y + viewport >= spread.start - 240 && y <= spread.end + 240)) {
        project(spread, y);
      }
    }
  }

  function schedule() {
    if (desktop.matches && !pending) pending = requestAnimationFrame(render);
  }
  function resize() {
    needsMeasure = true;
    schedule();
  }

  function configure() {
    cancelAnimationFrame(pending);
    pending = 0;
    for (const spread of spreads) {
      spread.section.classList.toggle('is-immersive', desktop.matches);
      spread.current = -1;
      for (const frame of spread.frames) {
        frame.figure.classList.remove('is-current', 'is-dissolving');
        frame.figure.inert = false;
        frame.figure.removeAttribute('aria-hidden');
        frame.figure.style.removeProperty('--exposure');
        frame.figure.style.removeProperty('--sweep');
        frame.figure.style.removeProperty('visibility');
        frame.image.style.removeProperty('--camera');
        frame.exposure = null;
        frame.camera = null;
      }
    }
    needsMeasure = true;
    render();
  }

  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', resize);
  window.addEventListener('pageshow', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(document.querySelector('main'));
  document.fonts?.ready.then(resize);
  desktop.addEventListener('change', configure);
  reduced.addEventListener('change', configure);
  configure();
})();
