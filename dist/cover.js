(() => {
  const hero = document.querySelector('.hero');
  const invitation = hero?.querySelector('.gallery-invitation');
  if (!invitation) return;
  const canMove = matchMedia('(min-width: 951px) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  let frame = 0;
  let previousTime = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let heroHeight = hero.offsetHeight;
  let visible = true;

  // Assemble the deck once on entry. Each print travels on its own plane,
  // inside the outer layer that follows the reader's scroll position.
  async function openPrints() {
    const motion = matchMedia('(min-width: 951px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
    if (!motion.matches || !invitation.animate || location.hash || scrollY > 8) return;
    const paths = [
      ['.print-far', -275, -115, -45, -18],
      ['.print-middle', 152, -176, 38, 19],
      ['.print-near', 118, 224, -42, -14]
    ];
    const flights = paths.map(([selector, x, y, yaw, roll], i) => {
      const print = invitation.querySelector(selector);
      const pose = (travel, depth, pitch) =>
        `translate3d(${x * travel}%,${y * travel}%,0) perspective(1900px) translateZ(${depth}px) rotateY(${yaw * travel}deg) rotateX(${pitch}deg) rotateZ(${roll * travel}deg)`;
      const animation = print.animate([
        {transform: pose(1, -970, 15), easing: 'cubic-bezier(.32,.23,.44,.91)'},
        {offset: .56, transform: pose(.19, -260, 7), easing: 'cubic-bezier(.19,.62,.21,1)'},
        {offset: 1}
      ], {delay: i * 115, duration: 1370, fill: 'backwards'});
      animation.id = 'cover-arrival-' + i;
      animation.pause();
      return animation;
    });
    const finish = () => flights.forEach(flight => flight.cancel());
    const onScroll = () => { if (scrollY > innerHeight * .16) finish(); };
    motion.addEventListener('change', finish);
    window.addEventListener('scroll', onScroll, {passive: true});
    // Attach handlers before decoding so an early scroll can cancel safely.
    const done = Promise.allSettled(flights.map(flight => flight.finished));
    await Promise.allSettled([...invitation.querySelectorAll('img')].map(image => image.decode()));
    if (motion.matches && scrollY <= innerHeight * .16 && !location.hash) {
      flights.filter(flight => flight.playState !== 'idle').forEach(flight => flight.play());
    } else finish();
    await done;
    motion.removeEventListener('change', finish);
    window.removeEventListener('scroll', onScroll);
  }
  openPrints();

  // Only follow the pointer while the cover is on screen. Exponential damping
  // gives a consistent weight to the glass at different display refresh rates.
  function draw(time) {
    frame = 0;
    if (!canMove.matches || !visible) return;
    const dt = Math.min(64, previousTime ? time - previousTime : 16);
    previousTime = time;
    const mix = 1 - Math.exp(-dt / 85);
    x += (targetX - x) * mix;
    y += (targetY - y) * mix;
    invitation.style.setProperty('--look-x', (x * 12).toFixed(2) + 'deg');
    invitation.style.setProperty('--look-y', (-y * 8).toFixed(2) + 'deg');
    invitation.style.setProperty('--reflection', (50 + x * 36).toFixed(1) + '%');
    if (Math.abs(x - targetX) + Math.abs(y - targetY) > .002) schedule();
    else previousTime = 0;
  }
  function schedule() {
    if (canMove.matches && visible && !frame) frame = requestAnimationFrame(draw);
  }
  hero.addEventListener('pointermove', event => {
    if (!canMove.matches || event.pointerType !== 'mouse') return;
    targetX = 2 * event.clientX / innerWidth - 1;
    const localY = event.clientY - hero.getBoundingClientRect().top;
    targetY = Math.min(1, Math.max(-1, 2 * localY / heroHeight - 1));
    schedule();
  }, {passive: true});
  hero.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; schedule(); });
  window.addEventListener('resize', () => { heroHeight = hero.offsetHeight; schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(hero);
  }
  canMove.addEventListener('change', () => {
    x = y = targetX = targetY = previousTime = 0;
    invitation.removeAttribute('style');
    schedule();
  });
  schedule();

  // The front cover print and the opening gallery photograph are the same
  // exposure. Hand that single image from one surface to the other on entry.
  invitation.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!canMove.matches || typeof document.startViewTransition !== 'function') return;
    const gallery = document.querySelector('#field-gallery');
    if (gallery?.dataset.index !== '0' || gallery.dataset.settled !== 'true') return;
    const from = invitation.querySelector('.print-near img');
    const to = gallery.querySelector('[data-active="true"] .orbit-open img');
    if (!to || from.src !== to.src || !to.complete || !to.naturalWidth) return;
    event.preventDefault();

    const root = document.documentElement;
    root.classList.add('opening-gallery');
    from.style.viewTransitionName = 'field-print';
    const transition = document.startViewTransition(() => {
      from.style.removeProperty('view-transition-name');
      to.style.viewTransitionName = 'field-print';
      if (location.hash !== '#field-gallery') location.hash = 'field-gallery';
      gallery.scrollIntoView({behavior: 'instant', block: 'start'});
      gallery.querySelector('[data-carousel-stage]').focus({preventScroll: true});
    });
    const reset = () => {
      root.classList.remove('opening-gallery');
      from.style.removeProperty('view-transition-name');
      to.style.removeProperty('view-transition-name');
    };
    transition.finished.then(reset, reset);
  });
})();
