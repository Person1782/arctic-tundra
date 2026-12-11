(() => {
  const enabled = matchMedia('screen and (min-width: 901px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)');
  const decks = [...document.querySelectorAll('[data-photo-rail]')].map(rail => ({
    rail,
    figures: [...rail.querySelectorAll('.story-photo')],
    animations: new Set(),
    visible: false
  })).filter(deck => deck.figures.length > 1);
  let viewportObserver;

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

  function configure() {
    viewportObserver?.disconnect();
    for (const deck of decks) {
      stop(deck);
      deck.visible = false;
      deck.rail.classList.toggle('has-depth', enabled.matches);
      if (enabled.matches) {
        const selected = deck.figures.findIndex(figure => figure.classList.contains('is-current'));
        positionDeck(deck, -1, Math.max(0, selected));
      }
    }
    if (!enabled.matches) return;
    if ('IntersectionObserver' in window) {
      const deckByRail = new Map(decks.map(deck => [deck.rail, deck]));
      viewportObserver = new IntersectionObserver(entries => {
        for (const entry of entries) deckByRail.get(entry.target).visible = entry.isIntersecting;
      }, {rootMargin: '100px 0px'});
      for (const deck of decks) viewportObserver.observe(deck.rail);
    } else {
      for (const deck of decks) deck.visible = true;
    }
  }

  enabled.addEventListener('change', configure);
  configure();
})();
