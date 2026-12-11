(() => {
  const mast = document.querySelector('.mast');
  const menu = mast.querySelector('.menu');
  const nav = mast.querySelector('.desktop-nav');
  const glass = mast.querySelector('.mast-inner');
  const links = [...mast.querySelectorAll('nav a')];
  const progress = mast.querySelector('.reading-progress');
  const main = document.querySelector('main');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 721px) and (min-height: 521px)');
  const parallax = matchMedia('screen and (min-width: 901px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)');
  const gallery = document.querySelector('.field-carousel');
  const galleryBackdrop = gallery.querySelector('.orbit-landscape');
  const nativeGalleryScroll = CSS.supports('view-timeline-name: --field-gallery') &&
    CSS.supports('animation-range: cover 0% cover 100%');
  const landmarks = [...document.querySelectorAll('#overview, #field-gallery, #chapters, .story-section, #field-map, #works-cited')];
  const rails = [...document.querySelectorAll('[data-photo-rail]')].map(rail => {
    const chapter = rail.closest('.story-section');
    const frames = [...rail.querySelectorAll('[data-photo-at]')].map(figure => ({
      figure,
      image: figure.querySelector('img'),
      question: document.getElementById(chapter.id + '-q' + figure.dataset.photoAt),
      top: 0,
      pan: null
    }));
    return {rail, chapter, frames, active: -1, top: 0, bottom: 0};
  });

  let stops = [];
  let maxScroll = 1;
  let navigationLine = 0;
  let readingLine = 0;
  let galleryTop = 0;
  let galleryHeight = 0;
  let glassBounds;
  let glintX;
  let selected;
  let hovering;
  let frameRequest = 0;
  let needsMeasure = true;

  function moveLens() {
    const link = hovering || nav.querySelector('a:focus-visible') || selected;
    if (!link || !nav.offsetWidth) return;
    nav.style.setProperty('--lens-x', link.offsetLeft + 'px');
    nav.style.setProperty('--lens-width', link.offsetWidth + 'px');
    nav.classList.add('is-tracking');
  }

  function selectLocation(id) {
    const current = nav.querySelector('a[href="#' + id + '"]');
    if (current === selected) return;
    selected = current;
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    moveLens();
  }

  function measure() {
    const y = scrollY;
    stops = landmarks.map(el => ({
      id: el.classList.contains('story-section') ? 'chapters' : el.id,
      top: el.getBoundingClientRect().top + y
    }));
    for (const sequence of rails) {
      const rect = sequence.chapter.getBoundingClientRect();
      sequence.top = rect.top + y;
      sequence.bottom = rect.bottom + y;
      for (const frame of sequence.frames) frame.top = frame.question.getBoundingClientRect().top + y;
    }
    maxScroll = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
    glassBounds = glass.getBoundingClientRect();
    navigationLine = glassBounds.bottom + 32;
    readingLine = Math.max(navigationLine, Math.min(innerHeight * 0.42, 395));
    const galleryRect = gallery.getBoundingClientRect();
    galleryTop = galleryRect.top + y;
    galleryHeight = galleryRect.height;
    needsMeasure = false;
    moveLens();
  }

  function updateRail(sequence, line) {
    if (!sequence.rail.classList.contains('is-sequenced')) return;
    let current = 0;
    for (let i = 1; i < sequence.frames.length; i++) {
      if (sequence.frames[i].top > line) break;
      current = i;
    }
    if (sequence.active === current) return;
    const focusWasInside = sequence.rail.contains(document.activeElement);
    for (const [i, {figure}] of sequence.frames.entries()) {
      figure.classList.toggle('is-current', i === current);
      figure.inert = i !== current;
      if (i === current) figure.removeAttribute('aria-hidden');
      else figure.setAttribute('aria-hidden', 'true');
    }
    sequence.rail.dispatchEvent(new CustomEvent('atlas:railchange', {
      detail: {previous: sequence.active, current}
    }));
    sequence.active = current;
    if (focusWasInside) sequence.frames[current].figure.querySelector('a').focus({preventScroll: true});
  }

  // Each photograph travels over the stretch of text it illustrates. The first
  // begins as the chapter enters; later photos pick up at their question.
  function panPhotos(sequence, y) {
    if (y + innerHeight < sequence.top || y > sequence.bottom) return;
    const {frames} = sequence;
    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      const start = i === 0 ? sequence.top - innerHeight : frame.top - readingLine;
      const end = frames[i + 1] ? frames[i + 1].top - readingLine : sequence.bottom;
      const progress = Math.max(0, Math.min(1, (y - start) / Math.max(end - start, 1)));
      const pan = ((progress - .5) * 15).toFixed(3) + '%';
      if (pan === frame.pan) continue;
      frame.image.style.setProperty('--photo-pan', pan);
      frame.pan = pan;
    }
  }

  function render() {
    frameRequest = 0;
    if (needsMeasure) measure();
    if (glintX !== undefined) {
      glass.style.setProperty('--glint-x', ((glintX - glassBounds.left) / glassBounds.width * 100).toFixed(1) + '%');
      glintX = undefined;
    }
    const y = Math.max(0, scrollY);
    mast.classList.toggle('has-scrolled', y > 36);
    progress.style.transform = 'scaleX(' + Math.min(1, y / maxScroll) + ')';
    if (parallax.matches) {
      if (!nativeGalleryScroll && y + innerHeight >= galleryTop && y <= galleryTop + galleryHeight) {
        const travel = (y - galleryTop + innerHeight) / (innerHeight + galleryHeight);
        galleryBackdrop.style.transform = 'translateY(' + ((travel - .5) * 44).toFixed(3) + 'vh)';
      }
      for (const sequence of rails) panPhotos(sequence, y);
    }
    let location = 'overview';
    for (const stop of stops) {
      if (stop.top > y + navigationLine) break;
      location = stop.id;
    }
    selectLocation(location);
    for (const sequence of rails) updateRail(sequence, y + readingLine);
  }

  function schedule() {
    if (!frameRequest) frameRequest = requestAnimationFrame(render);
  }

  function resize() {
    needsMeasure = true;
    schedule();
  }

  function configureRails() {
    for (const sequence of rails) {
      const enabled = wide.matches && sequence.frames.length > 1;
      sequence.rail.classList.toggle('is-sequenced', enabled);
      sequence.active = -1;
      if (!enabled) {
        for (const {figure} of sequence.frames) {
          figure.inert = false;
          figure.removeAttribute('aria-hidden');
          figure.classList.remove('is-current');
        }
      }
    }
    resize();
  }

  let observer;
  function configureReveals() {
    observer?.disconnect();
    const enabled = !still.matches && 'IntersectionObserver' in window;
    document.documentElement.classList.toggle('motion-ready', enabled);
    if (!enabled) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('reveal-shown');
        observer.unobserve(entry.target);
      }
    }, {rootMargin: '0px 0px -2% 0px'});
    const blocks = document.querySelectorAll('.contents-list li, .story-heading, .question, .map-copy, .map-figure, .source-page > h2');
    for (const block of blocks) {
      if (block.classList.contains('reveal-shown')) continue;
      if (block.getBoundingClientRect().top <= innerHeight) block.classList.add('reveal-shown');
      else {
        block.classList.add('reveal-pending');
        observer.observe(block);
      }
    }
  }

  nav.addEventListener('pointerover', event => {
    hovering = event.target.closest('a');
    moveLens();
  });
  nav.addEventListener('pointerleave', () => { hovering = null; moveLens(); });
  nav.addEventListener('focusin', moveLens);
  nav.addEventListener('focusout', () => requestAnimationFrame(moveLens));
  glass.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || still.matches) return;
    glintX = event.clientX;
    schedule();
  }, {passive: true});

  document.addEventListener('click', event => {
    if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', resize);
  window.addEventListener('pageshow', resize);
  wide.addEventListener('change', configureRails);
  parallax.addEventListener('change', () => {
    galleryBackdrop.style.removeProperty('transform');
    resize();
  });
  still.addEventListener('change', () => { configureReveals(); resize(); });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(main);
  document.fonts?.ready.then(resize);
  configureRails();
  configureReveals();
  render();
})();
