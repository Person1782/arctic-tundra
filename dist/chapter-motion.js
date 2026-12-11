(() => {
  const desktop = matchMedia('screen and (min-width: 901px) and (min-height: 521px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spreads = [...document.querySelectorAll('.story-section')].map((section, index) => {
    const rail = section.querySelector('[data-photo-rail]');
    const frames = [...rail.querySelectorAll('[data-photo-at]')].map(figure => {
      const image = figure.querySelector('img');
      const print = document.createElement('span');
      print.className = 'chapter-print';
      image.before(print);
      print.append(image);
      const question = document.getElementById(section.id + '-q' + figure.dataset.photoAt);
      return {figure, image, print, question, links: [...figure.querySelectorAll('a')], phase: null, camera: null};
    });
    const previous = section.previousElementSibling;
    const departing = previous?.querySelector('.story-photo:last-child img, .passage-photo img, .map-figure img');
    const approach = departing?.getAttribute('src') || 'media/tundra.webp';
    return {section, rail, frames, approach, index, current: -1};
  });
  let pending = 0;
  let needsMeasure = true;
  let viewport = 1;

  function measure(y) {
    viewport = innerHeight;
    const halfFlight = Math.min(viewport * .32, 370);
    for (const spread of spreads) {
      const bounds = spread.section.getBoundingClientRect();
      spread.start = bounds.top + y;
      spread.end = bounds.bottom + y;
      const centers = spread.frames.map(({question}) => question.getBoundingClientRect().top + y - viewport * .50);
      for (const [i, frame] of spread.frames.entries()) {
        // The question's actual position gives the open side even when the owl
        // and fox in chapter six switch the reading column halfway through.
        const rect = frame.question.getBoundingClientRect();
        frame.side = rect.left + rect.width * .5 < innerWidth * .5 ? 1 : -1;
        frame.lift = (i + spread.index) % 2 ? 1 : -1;
        if (i === 0) {
          frame.enter = spread.start - viewport * .84;
          frame.land = spread.start - viewport * .13;
        } else {
          // Finish one pass before another begins, including at large text zoom.
          const previous = i === 1 ? spread.start : centers[i - 1];
          const next = i + 1 < centers.length ? centers[i + 1] : spread.end;
          frame.enter = centers[i] - Math.min(halfFlight, (centers[i] - previous) * .48);
          frame.land = centers[i] + Math.min(halfFlight, (next - centers[i]) * .48);
        }
      }
    }
    needsMeasure = false;
  }

  function select(spread, current) {
    if (current === spread.current) return;
    const focused = spread.rail.contains(document.activeElement);
    spread.frames.forEach(({figure, links}, index) => {
      const active = index === current;
      figure.classList.toggle('is-current', active);
      for (const link of links) {
        if (active) link.removeAttribute('tabindex');
        else link.tabIndex = -1;
      }
    });
    spread.current = current;
    if (focused) spread.frames[current].figure.querySelector('a').focus({preventScroll: true});
  }

  const unit = value => Math.max(0, Math.min(1, value));

  // The print approaches from its exposed side on a shallow arc. Perspective
  // projects actual depth and rotation; the image itself stays sharp throughout.
  function fly(frame, phase) {
    if (phase === frame.phase) return;
    frame.phase = phase;
    frame.figure.style.visibility = phase > 0 ? 'visible' : 'hidden';
    frame.figure.inert = phase === 0;
    const flying = phase > 0 && phase < 1;
    frame.print.classList.toggle('in-flight', flying);
    if (!flying) {
      frame.print.style.removeProperty('transform');
      frame.print.style.removeProperty('--rim');
      return;
    }
    const t = phase * phase * (3 - 2 * phase);
    const away = 1 - t;
    const arc = Math.sin(t * Math.PI);
    const x = frame.side * (119 * away * away + 32 * away);
    const y = frame.lift * (29 * away * away - 13 * arc);
    const depth = -85 * away;
    const yaw = frame.side * (-56 * away + 6 * arc);
    const pitch = frame.lift * (17 * away + 6 * arc);
    const roll = frame.side * frame.lift * (15 * away - 5 * arc);
    frame.print.style.transform = 'perspective(90vw) translate3d(' + x.toFixed(3) + '%,' +
      y.toFixed(3) + '%,' + depth.toFixed(3) + 'vw) rotateY(' + yaw.toFixed(3) +
      'deg) rotateX(' + pitch.toFixed(3) + 'deg) rotateZ(' + roll.toFixed(3) +
      'deg) scale(' + (1 - .21 * away).toFixed(4) + ')';
    frame.print.style.setProperty('--rim', unit((1 - phase) / .22).toFixed(3));
  }

  function project(spread, y) {
    const {frames} = spread;
    const motion = !reduced.matches;
    let current = 0;
    let covered = false;
    // A departing exposure stays completely opaque until the next print lands,
    // including when the reader reverses partway through a bank.
    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      const progress = unit((y - frame.enter) / (frame.land - frame.enter));
      const phase = motion ? progress : Number(i === 0 || progress >= .5);
      fly(frame, covered ? 0 : phase);
      if (phase >= .58) current = Math.max(i, current);
      covered ||= phase === 1;
      if (frame.phase === 0 || !motion) continue;

      const end = i + 1 < frames.length ? frames[i + 1].land : spread.end;
      const distance = unit((y - frame.enter) / Math.max(1, end - frame.enter));
      const camera = 'translate3d(' + (-frame.side * (distance - .5) * 5).toFixed(3) +
        '%,calc(' + ((distance - .5) * 10).toFixed(3) + '% * var(--vertical-travel, 1)),0) scale(' +
        (1.18 - .06 * distance).toFixed(4) + ')';
      if (camera !== frame.camera) {
        frame.image.style.setProperty('--camera', camera);
        frame.camera = camera;
      }
    }
    if (motion && y >= spread.start - viewport * 1.15 && y < frames[0].land &&
        !spread.rail.style.getPropertyValue('--entry-ground')) {
      spread.rail.style.setProperty('--entry-ground', 'url("' + spread.approach + '")');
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
        frame.figure.classList.remove('is-current');
        frame.print.classList.remove('in-flight');
        frame.print.style.removeProperty('transform');
        frame.print.style.removeProperty('--rim');
        frame.figure.inert = false;
        for (const link of frame.links) link.removeAttribute('tabindex');
        frame.figure.style.removeProperty('visibility');
        frame.image.style.removeProperty('--camera');
        frame.phase = null;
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
