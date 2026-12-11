(() => {
  const mast = document.querySelector('.mast');
  const menu = mast.querySelector('.menu');
  const nav = mast.querySelector('.desktop-nav');
  const glass = mast.querySelector('.mast-inner');
  const links = [...mast.querySelectorAll('nav a')];
  const progress = mast.querySelector('.reading-progress');
  const main = document.querySelector('main');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const landmarks = [...document.querySelectorAll('#overview, #field-gallery, #chapters, .story-section, #field-map, #works-cited')];
  let stops = [];
  let maxScroll = 1;
  let navigationLine = 0;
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
    maxScroll = Math.max(document.documentElement.scrollHeight - innerHeight, 1);
    glassBounds = glass.getBoundingClientRect();
    navigationLine = glassBounds.bottom + 32;
    needsMeasure = false;
    moveLens();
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
    let location = 'overview';
    for (const stop of stops) {
      if (stop.top > y + navigationLine) break;
      location = stop.id;
    }
    selectLocation(location);
  }

  function schedule() {
    if (!frameRequest) frameRequest = requestAnimationFrame(render);
  }

  function resize() {
    needsMeasure = true;
    schedule();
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
    const blocks = document.querySelectorAll('.contents-list li, .map-copy, .map-figure, .source-page > h2');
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

  const contents = document.querySelector('.contents');
  const scenery = contents.querySelector('.contents-landscape');
  let requestedPhoto = '';
  async function previewChapter(event) {
    if (event.type === 'pointermove' && !event.movementX && !event.movementY) return;
    const link = event.target.closest('.contents-list a');
    if (!link || !matchMedia('(min-width: 951px)').matches) return;
    const thumb = link.querySelector('img');
    const src = thumb.src;
    if (requestedPhoto === src) return;
    requestedPhoto = src;
    const image = new Image();
    image.alt = '';
    image.src = src;
    try { await image.decode(); } catch {
      if (requestedPhoto === src) requestedPhoto = '';
      return;
    }
    if (requestedPhoto !== src) return;
    if (still.matches || !image.animate) {
      scenery.replaceChildren(image);
      return;
    }
    const previous = [...scenery.children];
    scenery.append(image);
    const start = thumb.getBoundingClientRect();
    const end = scenery.getBoundingClientRect();
    const x = start.left + start.width / 2 - end.left - end.width / 2;
    const y = start.top + start.height / 2 - end.top - end.height / 2;
    const scale = Math.max(start.width / end.width, start.height / end.height);
    const yaw = x > 0 ? -28 : 28;
    const pose = (x, y, yaw, scale) =>
      `translate3d(${x}px,${y}px,0) perspective(1450px) rotateY(${yaw}deg) scale(${scale})`;
    const change = image.animate([
      {transform: pose(x, y, yaw, scale), easing: 'cubic-bezier(.3,.05,.37,.87)'},
      {offset: .56, transform: pose(x * .4, y * .3, yaw * .5, .64), easing: 'cubic-bezier(.2,.68,.24,1)'},
      {transform: pose(0, 0, 0, 1)}
    ], {duration: 740});
    change.finished.then(() => previous.forEach(layer => layer.remove())).catch(() => {});
  }
  contents.addEventListener('pointermove', previewChapter);
  contents.addEventListener('focusin', previewChapter);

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
  still.addEventListener('change', () => {
    if (still.matches) scenery.getAnimations({subtree: true}).forEach(animation => animation.finish());
    configureReveals();
    resize();
  });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(main);
  document.fonts?.ready.then(resize);
  configureReveals();
  render();
})();
