(() => {
  const enabled = matchMedia('screen and (min-width: 901px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)');
  const decks = [...document.querySelectorAll('[data-photo-rail]')].map(rail => ({
    rail,
    figures: [...rail.querySelectorAll('.story-photo')],
    animations: new Set(),
    visible: false
  })).filter(deck => deck.figures.length > 1);
  const panoramas = [...document.querySelectorAll('.panorama')];
  const inView = new Set();
  const deckByRail = new Map(decks.map(deck => [deck.rail, deck]));
  const nativePano = CSS.supports('view-timeline-name: --panorama-visit') && CSS.supports('animation-range: cover 0% cover 100%');
  let viewportObserver;
  let cameraRequest = 0;

  function stop(deck) {
    for (const animation of deck.animations) animation.cancel();
    deck.animations.clear();
  }

  function play(deck, target, keyframes, duration) {
    const animation = target.animate(keyframes, {duration, easing: 'linear'});
    deck.animations.add(animation);
    animation.onfinish = animation.oncancel = () => deck.animations.delete(animation);
  }

  // Return only an edge of the next card to view at rest. Depth is bounded by
  // the column gutter, even when three photographs occupy the same rail.
  function restPose(rank, side) {
    return 'translate3d(' + side * rank * 12 + 'px,' + rank * -6 + 'px,' +
      rank * -16 + 'px) rotateY(' + side * rank * 3.5 + 'deg) rotateZ(' +
      side * rank * 2 + 'deg) scale(1)';
  }

  const launch = 'cubic-bezier(.36,.03,.34,.97)';
  const settle = 'cubic-bezier(.17,.77,.24,1)';

  function positionDeck(deck, previous, current) {
    const cards = deck.figures.map(figure => figure.querySelector('.photo-trigger'));
    const animate = deck.visible && previous !== -1 && previous !== current && !!cards[0].animate;
    // Read the live pose before cancelling, so a second trackpad movement can
    // redirect a partially turned card from exactly where it was drawn.
    const starts = animate ? cards.map(card => {
      const computed = getComputedStyle(card);
      return {transform: computed.transform, opacity: computed.opacity};
    }) : [];
    const interrupted = deck.animations.size > 0;
    stop(deck);
    const side = getComputedStyle(deck.rail).order === '1' ? 1 : -1;
    const turn = (current > previous ? 1 : -1) * side;
    const duration = interrupted ? 580 : 790;
    const count = cards.length;

    cards.forEach((card, index) => {
      const rank = (index - current + count) % count;
      const order = count - rank;
      const figure = deck.figures[index];
      const rest = restPose(rank, side);
      figure.style.setProperty('--plate-order', order);
      figure.style.setProperty('--plate-rest', rest);
      if (!animate) return;
      const end = {transform: rest, opacity: 1};
      const start = {...starts[index], easing: launch};
      if (index === previous) {
        // The departing print tilts edge-on, first above the incoming print,
        // then beneath it as its trailing edge slips into the pile.
        const arc = 'translate3d(' + turn * 9 + '%,-2%,48px) rotateY(' +
          turn * 32 + 'deg) rotateZ(' + turn * 3 + 'deg) scale(.96)';
        const lift = 'translate3d(' + turn * 14 + '%,-3%,56px) rotateY(' +
          turn * 63 + 'deg) rotateZ(' + turn * 5 + 'deg) scale(.94)';
        play(deck, card, [start, {offset: .31, transform: arc, opacity: .97, easing: 'ease-in'},
          {offset: .45, transform: lift, opacity: .12, easing: settle}, end], duration);
        play(deck, figure, [
          {zIndex: count + 1, offset: 0},
          {zIndex: count + 1, offset: .43},
          {zIndex: order, offset: .431}, {zIndex: order}
        ], duration);
      } else if (index === current) {
        const draw = 'translate3d(' + turn * -6 + '%,1%,36px) rotateY(' +
          turn * -22 + 'deg) rotateZ(' + turn * -2 + 'deg) scale(.98)';
        play(deck, card, [start, {offset: .42, transform: draw, opacity: 1, easing: settle}, end], duration);
      } else {
        play(deck, card, [{...starts[index], easing: settle}, end], duration);
      }
    });
  }

  for (const deck of decks) {
    deck.rail.addEventListener('atlas:railchange', event => {
      if (enabled.matches) positionDeck(deck, event.detail.previous, event.detail.current);
    });
  }

  function updateCameras() {
    cameraRequest = 0;
    const poses = [...inView].map(panorama => {
      const rect = panorama.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight + rect.height)));
      return {panorama, progress};
    });
    for (const {panorama, progress} of poses) {
      const offset = progress * 2 - 1;
      const edge = Math.max(0, (0.36 - progress) / 0.36, (progress - 0.65) / 0.35);
      panorama.style.setProperty('--pano-x', (offset * 2).toFixed(3) + '%');
      panorama.style.setProperty('--pano-y', (offset * 7).toFixed(3) + '%');
      panorama.style.setProperty('--pano-yaw', (offset * 4).toFixed(3) + 'deg');
      panorama.style.setProperty('--pano-scale', (1.13 + Math.abs(offset) * .1).toFixed(4));
      panorama.style.setProperty('--pano-matte-x', (edge * 7).toFixed(3) + '%');
      panorama.style.setProperty('--pano-matte-y', (edge * 7).toFixed(3) + '%');
      panorama.style.setProperty('--pano-radius', (edge * 32).toFixed(2) + 'px');
    }
  }

  function scheduleCamera() {
    if (inView.size && !cameraRequest) cameraRequest = requestAnimationFrame(updateCameras);
  }

  function configure() {
    viewportObserver?.disconnect();
    window.removeEventListener('scroll', scheduleCamera);
    window.removeEventListener('resize', scheduleCamera);
    cancelAnimationFrame(cameraRequest);
    cameraRequest = 0;
    inView.clear();
    for (const deck of decks) {
      stop(deck);
      deck.visible = false;
      deck.rail.classList.toggle('has-depth', enabled.matches);
      if (enabled.matches) {
        const selected = deck.figures.findIndex(figure => figure.classList.contains('is-current'));
        positionDeck(deck, -1, Math.max(0, selected));
      }
    }
    for (const panorama of panoramas) {
      const image = panorama.querySelector('img');
      if (enabled.matches && !image.closest('.pano-camera')) {
        const camera = document.createElement('span');
        camera.className = 'pano-camera';
        image.before(camera);
        camera.append(image);
      }
      panorama.classList.toggle('has-depth', enabled.matches);
    }
    if (!enabled.matches) return;

    if ('IntersectionObserver' in window) {
      viewportObserver = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const deck = deckByRail.get(entry.target);
          if (deck) deck.visible = entry.isIntersecting;
          else if (entry.isIntersecting) inView.add(entry.target);
          else inView.delete(entry.target);
        }
        if (!nativePano) scheduleCamera();
      }, {rootMargin: '100px 0px'});
      for (const deck of decks) viewportObserver.observe(deck.rail);
      if (!nativePano) for (const panorama of panoramas) viewportObserver.observe(panorama);
    } else {
      for (const deck of decks) deck.visible = true;
      if (!nativePano) for (const panorama of panoramas) inView.add(panorama);
    }
    if (!nativePano) {
      window.addEventListener('scroll', scheduleCamera, {passive: true});
      window.addEventListener('resize', scheduleCamera);
      scheduleCamera();
    }
  }

  enabled.addEventListener('change', configure);
  configure();
})();
