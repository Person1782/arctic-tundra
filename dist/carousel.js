(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const stage = root.querySelector('[data-carousel-stage]');
  const room = root.querySelector('.orbit-room');
  const cards = [...root.querySelectorAll('.orbit-card')];
  const slots = cards.map(card => card.parentElement);
  const selectors = [...root.querySelectorAll('[data-go]')];
  const photos = cards.map(card => ({
    link: card.querySelector('.orbit-open'),
    caption: card.querySelector('figcaption')
  }));
  const count = cards.length;
  // During a long filmstrip jump the departing photograph temporarily occupies
  // the stop beside the requested one. Adjacent swipes keep their native order.
  const stops = cards.map((card, index) => index);
  let swappedStops;
  const caption = root.querySelector('[data-carousel-caption]');
  const counter = root.querySelector('.orbit-count');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wrap = value => ((value % count) + count) % count;
  const shortest = difference => wrap(difference + count / 2) - count / 2;
  let position = 0;
  let destination = 0;
  let velocity = 0;
  let selected = -1;
  let width;
  let height;
  let interval;
  let flightDirection = 1;
  let previousPosition = 0;
  let frame = 0;
  let lastTime = 0;
  let pointer;
  let wheel;
  let wheelTimer;
  let suppressClick = false;
  let captionMotion;

  function draw() {
    const lower = Math.floor(position);
    const fraction = position - lower;
    if (!fraction || reduced.matches) {
      interval = undefined;
      previousPosition = position;
      const active = stops[wrap(Math.round(position))];
      slots.forEach((slot, index) => setRole(slot, index === active ? 'rest' : 'hidden'));
      select(active);
      return;
    }
    // Keep the same two planes and the same stacking order when the reader
    // pulls back mid-flight. Crossing a whole photograph starts a new flight.
    if (lower !== interval) {
      interval = lower;
      flightDirection = position > previousPosition ? 1 : -1;
    }
    previousPosition = position;
    const side = flightDirection;
    const departing = stops[wrap(side > 0 ? lower : lower + 1)];
    const arriving = stops[wrap(side > 0 ? lower + 1 : lower)];
    const t = side > 0 ? fraction : 1 - fraction;
    slots.forEach((slot, index) => {
      setRole(slot, index === arriving ? 'arriving' : index === departing ? 'departing' : 'hidden');
    });
    reveal(slots[arriving], slots[departing], t, side);
    select(t < .52 ? departing : arriving);
  }

  function reveal(front, back, t, side) {
    const away = 1 - t;
    const arc = Math.sin(Math.PI * t);
    const style = front.dataset.reveal;
    if (style === 'bank' || style === 'swoop') {
      if (style === 'swoop') {
        pose(front, side * width * .32 * away, -height * 2.5 * away ** 2,
          -width * .46 * away, side * -23 * away, -36 * away, side * 12 * arc, away);
      } else {
        pose(front, side * width * 1.84 * away ** 2.5, -height * (.12 * away + .115 * arc),
          -width * .91 * away ** 1.35, side * -53 * away, 11 * away, side * 8 * away, away);
      }
      pose(back, -side * width * .36 * t, height * .09 * t,
        -width * .62 * t, side * 18 * t, -7 * t, -side * 4 * t, t);
      return;
    }

    // The underlay still fills the screen through every opening in the mask.
    // Both exposures sample the same drag position when the reader reverses.
    pose(back, 0, 0, width * .055 * t, 0, 0, 0, t * .4);
    pose(front, 0, 0, width * .14 * away, 0, 0, 0, 0);
    if (style === 'lens') {
      front.style.clipPath = `circle(${(100 * t).toFixed(2)}% at 57% 48%)`;
    } else if (style === 'shore') {
      const edge = 125 * away;
      front.style.clipPath = `polygon(0 ${edge}%, 100% ${edge - 25}%, 100% 100%, 0 100%)`;
    } else if (style === 'horizon') {
      front.style.clipPath = `inset(${45 * away}% 0 ${55 * away}% 0)`;
    } else if (style === 'light') {
      front.style.opacity = (t * t * (3 - 2 * t)).toFixed(4);
    }
  }

  function setRole(slot, role) {
    if (slot.dataset.flight === role) return;
    slot.dataset.flight = role;
    slot.style.removeProperty('clip-path');
    slot.style.removeProperty('opacity');
    if (role === 'rest' || role === 'hidden') {
      slot.style.removeProperty('transform');
      slot.style.removeProperty('--flight-light');
    }
  }

  function pose(slot, x, y, z, yaw, pitch, roll, light) {
    slot.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,' + z.toFixed(2) + 'px) ' +
      'rotateY(' + yaw.toFixed(2) + 'deg) rotateX(' + pitch.toFixed(2) + 'deg) rotateZ(' + roll.toFixed(2) + 'deg)';
    slot.style.setProperty('--flight-light', light.toFixed(3));
  }

  function select(index) {
    if (selected === index) return;
    if (selected >= 0 && cards[selected].contains(document.activeElement)) {
      stage.focus({preventScroll: true});
    }
    selected = index;
    root.dataset.index = String(index);
    for (const [i, card] of cards.entries()) {
      const active = i === index;
      card.dataset.active = String(active);
      card.setAttribute('aria-hidden', String(!active));
      photos[i].link.tabIndex = active ? 0 : -1;
      if (active) selectors[i].setAttribute('aria-current', 'true');
      else selectors[i].removeAttribute('aria-current');
    }
    counter.firstChild.nodeValue = String(index + 1).padStart(2, '0') + ' ';
    caption.replaceChildren(...[...photos[index].caption.childNodes].map(n => n.cloneNode(true)));
    if (root.dataset.settled && !reduced.matches && caption.animate) {
      captionMotion?.cancel();
      captionMotion = caption.animate([
        {opacity: .84, transform: 'translateY(4px)'},
        {opacity: 1, transform: 'translateY(0)'}
      ], {duration: 260, easing: 'ease-out'});
    }
  }

  function paint(time) {
    frame = 0;
    if (pointer?.dragging || wheel) {
      draw();
      return;
    }
    const elapsed = lastTime ? Math.min((time - lastTime) / 1000, .07) : 1 / 60;
    lastTime = time;
    // Closed-form critically damped spring is stable on both 60 and 144 Hz
    // displays and can reverse midflight without resetting its position.
    const offset = position - destination;
    const speed = 8.5;
    const b = velocity + speed * offset;
    const decay = Math.exp(-speed * elapsed);
    position = destination + (offset + b * elapsed) * decay;
    velocity = (velocity - speed * b * elapsed) * decay;
    if (reduced.matches || (Math.abs(destination - position) < .0005 && Math.abs(velocity) < .009)) {
      if (swappedStops) {
        destination = stops[wrap(destination)];
        for (const index of swappedStops) stops[index] = index;
        swappedStops = undefined;
      }
      position = destination;
      velocity = 0;
      lastTime = 0;
      root.dataset.settled = 'true';
      root.classList.remove('is-moving');
    } else {
      frame = requestAnimationFrame(paint);
    }
    draw();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  function go(value) {
    clearTimeout(wheelTimer);
    wheel = null;
    destination = Math.round(value);
    root.dataset.settled = 'false';
    root.classList.add('is-moving');
    if (reduced.matches) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      paint(0);
    } else {
      schedule();
    }
  }
  function direct(index) {
    const distance = shortest(stops.indexOf(index) - wrap(destination));
    const landing = destination + distance;
    if (root.dataset.settled === 'true' && !reduced.matches && Math.abs(distance) > 1) {
      const origin = wrap(destination);
      position = landing - Math.sign(distance);
      previousPosition = position;
      const neighbor = wrap(position);
      stops[neighbor] = origin;
      stops[origin] = neighbor;
      swappedStops = [neighbor, origin];
    }
    go(landing);
  }

  root.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    const pick = event.target.closest('[data-go]');
    if (step) go(destination + Number(step.dataset.step));
    if (pick) direct(Number(pick.dataset.go));
  });
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    switch (event.key) {
      case 'ArrowLeft': go(destination - 1); break;
      case 'ArrowRight': go(destination + 1); break;
      case 'Home': direct(0); break;
      case 'End': direct(count - 1); break;
      default: return;
    }
    event.preventDefault();
  });
  stage.addEventListener('click', event => {
    if (event.detail === 0) suppressClick = false;
    const face = event.target.closest('.orbit-card');
    if (!suppressClick && (!face || face.dataset.active === 'true')) return;
    event.preventDefault();
    event.stopPropagation();
    if (!suppressClick && face) direct(Number(face.dataset.index));
    suppressClick = false;
  }, true);
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    if (wheel) go(position);
    suppressClick = false;
    pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, dragging: false};
  });
  stage.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.dragging) {
      const dy = event.clientY - pointer.y;
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { pointer = null; return; }
      if (Math.abs(dx) < 6) return;
      pointer.dragging = true;
      pointer.origin = position;
      pointer.lastX = pointer.x;
      pointer.dragWidth = Math.max(180, Math.min(730, width * .47));
      pointer.speed = 0;
      root.dataset.settled = 'false';
      root.classList.add('is-dragging', 'is-moving');
      stage.setPointerCapture(event.pointerId);
      stage.focus({preventScroll: true});
    }
    if (event.cancelable) event.preventDefault();
    const dt = Math.max(1, event.timeStamp - pointer.time) / 1000;
    const sample = (pointer.lastX - event.clientX) / pointer.dragWidth / dt;
    pointer.speed = .54 * pointer.speed + .46 * Math.max(-8, Math.min(8, sample));
    pointer.time = event.timeStamp;
    pointer.lastX = event.clientX;
    position = pointer.origin - dx / pointer.dragWidth;
    schedule();
  });
  function release(event) {
    if (event.pointerId !== pointer?.id) return;
    const drag = pointer;
    pointer = null;
    if (!drag.dragging) return;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    suppressClick = true;
    root.classList.remove('is-dragging');
    velocity = event.timeStamp - drag.time > 95 || event.type === 'pointercancel' ? 0 : drag.speed;
    lastTime = 0;
    go(position + Math.max(-1.1, Math.min(1.1, velocity * .13)));
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('lostpointercapture', release);
  stage.addEventListener('pointerleave', event => {
    if (pointer?.id === event.pointerId && !pointer.dragging) pointer = null;
  });

  // Ordinary vertical scrolling, diagonal reading gestures, and pinch zoom
  // remain native. Only a deliberate lateral movement turns the carousel.
  stage.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || pointer) return;
    const horizontal = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
    if (!horizontal || (!event.shiftKey && Math.abs(horizontal) <= Math.abs(event.deltaY) * 1.45)) return;
    event.preventDefault();
    if (!wheel) {
      wheel = {origin: position};
      root.dataset.settled = 'false';
      root.classList.add('is-moving');
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width * .7 : 1;
    position += Math.max(-1, Math.min(1, horizontal * unit / Math.max(210, Math.min(760, width * .46))));
    schedule();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      const movement = position - wheel.origin;
      let snap = Math.round(position);
      if (snap === Math.round(wheel.origin) && Math.abs(movement) > .14) snap += Math.sign(movement);
      velocity = 0;
      lastTime = 0;
      go(snap);
    }, 125);
  }, {passive: false});

  root.classList.add('is-ready');
  root.querySelector('.orbit-paddles').hidden = false;
  root.querySelector('.orbit-foot').hidden = false;
  function measure() {
    width = room.offsetWidth;
    height = room.offsetHeight;
    draw();
  }
  select(0);
  root.dataset.settled = 'true';
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
  else window.addEventListener('resize', measure);
  reduced.addEventListener('change', () => go(destination));

  // Browsers without view timelines use the same vertical travel as the CSS
  // animation. No wheel input is intercepted to produce this layer movement.
  if (!CSS.supports('animation-timeline: view()') || !CSS.supports('animation-range: cover 0% cover 100%')) {
    let scrolling = 0;
    let visible = true;
    function parallax() {
      scrolling = 0;
      if (reduced.matches) {
        stage.style.removeProperty('--orbit-elevation');
        return;
      }
      const bounds = root.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
      stage.style.setProperty('--orbit-elevation', ((progress - .5) * 7).toFixed(3) + '%');
    }
    function requestParallax() {
      if (visible && !scrolling) scrolling = requestAnimationFrame(parallax);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; requestParallax(); }).observe(root);
    }
    window.addEventListener('scroll', requestParallax, {passive: true});
    window.addEventListener('resize', requestParallax);
    reduced.addEventListener('change', requestParallax);
    requestParallax();
  }
})();
