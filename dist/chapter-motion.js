(() => {
  const desktop = matchMedia('screen and (min-width: 901px) and (min-height: 521px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Each row follows the corresponding chapter's questions. Keep each kind of
  // reveal next to the subject it introduces, even on a direct question link.
  const sequence = [
    ['horizon', 'aperture', 'rise', 'exposure', 'shutters'],
    ['shutters', 'exposure', 'fold', 'aperture'],
    ['horizon', 'rise', 'diagonal', 'shutters', 'aperture'],
    ['fold', 'shutters', 'rise', 'aperture'],
    ['exposure', 'horizon', 'shutters', 'diagonal'],
    ['bank', 'aperture', 'horizon', 'exposure', 'rise'],
    ['rise', 'fold', 'diagonal', 'shutters', 'bank'],
    ['diagonal', 'bank', 'rise', 'horizon']
  ];
  // These animations are only instantiated for a photograph in transition.
  // Its predecessor stays fully visible behind every aperture and moving edge.
  const entrances = {
    horizon: [
      {clipPath: 'inset(43% 0 57% 0)', transform: 'scale(1.19)'},
      {offset: .48, clipPath: 'inset(26% 0 31% 0)', transform: 'scale(1.065)'},
      {clipPath: 'inset(0)', transform: 'scale(1)'}
    ],
    aperture: [
      {clipPath: 'circle(0% at var(--focus-x) 43%)', transform: 'scale(1.21)'},
      {offset: .5, clipPath: 'circle(38% at var(--focus-x) 43%)', transform: 'scale(1.08)'},
      {clipPath: 'circle(118% at var(--focus-x) 43%)', transform: 'scale(1)'}
    ],
    rise: [
      {transform: 'perspective(110vw) translate3d(0,155%,0) rotateX(48deg) rotateZ(calc(var(--side) * -6deg)) scale(.78)'},
      {offset: .59, transform: 'perspective(110vw) translate3d(0,16%,0) rotateX(14deg) rotateZ(calc(var(--side) * -2deg)) scale(.99)'},
      {transform: 'perspective(110vw) translate3d(0,0,0) rotateX(0deg) rotateZ(0deg) scale(1)'}
    ],
    exposure: [
      {opacity: 0, transform: 'scale(1.66)'},
      {offset: .46, opacity: .76, transform: 'scale(1.19)'},
      {opacity: 1, transform: 'scale(1)'}
    ],
    // One unbroken image appears in two outer windows. Their diagonal edges
    // meet on the same pixels, including when the reader drags the page back.
    shutters: [
      {clipPath: 'polygon(0 0,0% 0,0% 100%,100% 100%,100% 0,100% 0,100% 100%,0 100%)'},
      {offset: .48, clipPath: 'polygon(0 0,32% 0,23% 100%,78% 100%,69% 0,100% 0,100% 100%,0 100%)'},
      {clipPath: 'polygon(0 0,54% 0,45% 100%,45% 100%,54% 0,100% 0,100% 100%,0 100%)'}
    ],
    fold: [
      {opacity: 0, transform: 'perspective(150vw) rotateY(calc(var(--side) * -89deg))'},
      {offset: .12, opacity: 1, transform: 'perspective(150vw) rotateY(calc(var(--side) * -77deg))'},
      {opacity: 1, transform: 'perspective(150vw) rotateY(0deg)'}
    ],
    diagonal: [
      {clipPath: 'polygon(0 0,0 0,0 0,0 0)', transform: 'scale(1.13)'},
      {offset: .51, clipPath: 'polygon(0 0,100% 0,50% 54%,0 100%)', transform: 'scale(1.04)'},
      {clipPath: 'polygon(0 0,100% 0,100% 100%,0 100%)', transform: 'scale(1)'}
    ],
    bank: [
      {transform: 'perspective(95vw) translate3d(calc(var(--side) * 170%),-20%,-65vw) rotateY(calc(var(--side) * -49deg)) rotateZ(calc(var(--side) * 13deg))'},
      {offset: .52, transform: 'perspective(95vw) translate3d(calc(var(--side) * 38%),5%,-16vw) rotateY(calc(var(--side) * -17deg)) rotateZ(calc(var(--side) * -3deg))'},
      {transform: 'perspective(95vw) translate3d(0,0,0) rotateY(0deg) rotateZ(0deg)'}
    ]
  };

  const spreads = [...document.querySelectorAll('.story-section')].map((section, index) => {
    const rail = section.querySelector('[data-photo-rail]');
    const frames = [...section.querySelectorAll('[data-photo-at]')].map(figure => {
      const number = Number(figure.dataset.photoAt);
      const image = figure.querySelector('img');
      const question = document.getElementById(section.id + '-q' + number);
      const print = document.createElement('span');
      print.className = 'chapter-print';
      const entrance = sequence[index][number - 1];
      print.dataset.entrance = entrance;
      image.before(print);
      print.append(image);
      return {figure, image, print, question, entrance, links: [...figure.querySelectorAll('a')]};
    });
    return {section, rail, frames, current: -1};
  });
  let pending = 0;
  let needsMeasure = true;
  let viewport = 1;
  const unit = value => Math.max(0, Math.min(1, value));

  function measure(y) {
    viewport = innerHeight;
    const anchorInset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    for (const spread of spreads) {
      const bounds = spread.section.getBoundingClientRect();
      spread.start = bounds.top + y;
      spread.end = bounds.bottom + y;
      let previousHold = spread.start;
      for (const frame of spread.frames) {
        const rect = frame.question.getBoundingClientRect();
        const top = rect.top + y;
        const side = rect.left + rect.width * .5 < innerWidth * .5 ? 1 : -1;
        frame.side = side;
        frame.print.style.setProperty('--side', side);
        frame.print.style.setProperty('--focus-x', side > 0 ? '72%' : '28%');
        frame.print.style.setProperty('--hinge-x', side > 0 ? '100%' : '0%');
        const readingPosition = top + Math.min(rect.height * .5, 180) - viewport * .45;
        const bookmark = top - anchorInset;
        // Hold the picture both when the card is centered for reading and when
        // native navigation aligns its heading underneath the mast.
        frame.land = Math.min(readingPosition, bookmark) - 4;
        frame.enter = Math.max(frame.land - viewport * .44, Math.min(previousHold + 4, frame.land - 48));
        previousHold = Math.max(readingPosition, bookmark);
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
    if (focused) {
      const destination = spread.frames[current]?.links[0] || spread.section;
      destination.focus({preventScroll: true});
    }
  }

  function prepare(frame) {
    if (!frame || frame.requested) return;
    frame.requested = true;
    frame.image.loading = 'eager';
    const ready = () => {
      frame.ready = frame.image.naturalWidth > 0;
      schedule();
    };
    if (frame.image.decode) frame.image.decode().then(ready, ready);
    else if (frame.image.complete) ready();
    else frame.image.addEventListener('load', ready, {once: true});
  }

  function seek(frame, phase) {
    if (phase === frame.phase) return;
    frame.phase = phase;
    frame.figure.style.visibility = phase > 0 ? 'visible' : 'hidden';
    frame.figure.inert = phase === 0;
    const moving = phase > 0 && phase < 1;
    frame.print.classList.toggle('in-flight', moving);
    if (!moving) {
      frame.animation?.cancel();
      frame.animation = null;
      frame.print.style.removeProperty('--rim');
      return;
    }
    if (!frame.animation) {
      frame.animation = frame.print.animate(entrances[frame.entrance], {
        duration: 1000, easing: 'cubic-bezier(.45,.04,.46,1)', fill: 'both'
      });
      frame.animation.pause();
    }
    frame.animation.currentTime = phase * 1000;
    if (['bank', 'fold', 'rise'].includes(frame.entrance)) {
      frame.print.style.setProperty('--rim', unit((1 - phase) / .22).toFixed(3));
    }
  }

  function project(spread, y) {
    const {frames} = spread;
    const motion = !reduced.matches && typeof frames[0].print.animate === 'function';
    let target = 0;
    while (target + 1 < frames.length && y >= frames[target + 1].enter) target++;
    // Decode the neighbour on either side before it is needed. A fast jump
    // goes straight to its destination without decoding every crossed photo.
    prepare(frames[target - 1]);
    prepare(frames[target]);
    prepare(frames[target + 1]);
    let current = -1;
    let covered = false;
    for (let i = frames.length - 1; i >= 0; i--) {
      const frame = frames[i];
      const progress = unit((y - frame.enter) / (frame.land - frame.enter));
      let phase = motion ? progress : Number(progress >= .5);
      if (covered || !frame.ready) phase = 0;
      seek(frame, phase);
      const dominantAt = frame.entrance === 'exposure' ? .38 : .52;
      if (phase >= dominantAt) current = Math.max(i, current);
      covered ||= phase === 1;
      if (!phase || !motion) continue;

      const end = i + 1 < frames.length ? frames[i + 1].land : spread.end;
      const distance = unit((y - frame.enter) / Math.max(1, end - frame.enter));
      const next = frames[i + 1];
      const push = next?.entrance === 'exposure' ? .20 * next.phase : 0;
      const camera = 'translate3d(' + (-frame.side * (distance - .5) * 4).toFixed(3) +
        '%,calc(' + ((distance - .5) * 8).toFixed(3) + '% * var(--vertical-travel, 1)),0) scale(' +
        (1.13 - .04 * distance + push).toFixed(4) + ')';
      if (camera !== frame.camera) {
        frame.image.style.setProperty('--camera', camera);
        frame.camera = camera;
      }
    }
    if (spread.rail.dataset.intro && !spread.rail.style.getPropertyValue('--entry-ground')) {
      spread.rail.style.setProperty('--entry-ground', 'url("' + spread.rail.dataset.intro + '")');
    }
    select(spread, current);
  }

  function render() {
    pending = 0;
    if (!desktop.matches) return;
    const y = scrollY;
    if (needsMeasure) measure(y);
    for (const spread of spreads) {
      const near = y + viewport * 1.6 >= spread.start && y <= spread.end + viewport * .6;
      if (near) project(spread, y);
      else if (spread.near) {
        const lastVisible = y < spread.start ? 0 : spread.frames.length - 1;
        spread.frames.forEach((frame, i) => seek(frame, Number(i === lastVisible)));
        select(spread, lastVisible);
      }
      spread.near = near;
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
      spread.near = false;
      for (const [index, frame] of spread.frames.entries()) {
        if (desktop.matches && frame.figure.parentElement !== spread.rail) spread.rail.append(frame.figure);
        if (!desktop.matches && frame.question.nextElementSibling !== frame.figure) frame.question.after(frame.figure);
        frame.animation?.cancel();
        frame.animation = null;
        frame.print.classList.remove('in-flight');
        frame.figure.classList.remove('is-current');
        frame.figure.inert = false;
        frame.figure.style.removeProperty('visibility');
        for (const link of frame.links) link.removeAttribute('tabindex');
        frame.image.style.removeProperty('--camera');
        frame.phase = null;
        frame.camera = null;
        if (desktop.matches) seek(frame, Number(index === 0));
      }
      if (desktop.matches) select(spread, 0);
    }
    resize();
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
