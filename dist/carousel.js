(() => {
  const root = document.querySelector('[data-carousel]');
  if (!root) return;
  const stage = root.querySelector('[data-carousel-stage]');
  const cards = [...root.querySelectorAll('.orbit-card')];
  const selectors = [...root.querySelectorAll('[data-go]')];
  const photos = cards.map(card => ({
    link: card.querySelector('.orbit-open'),
    coating: card.querySelector('.orbit-coating'),
    caption: card.querySelector('figcaption'),
    img: card.querySelector('img')
  }));
  const count = cards.length;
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
  let frame = 0;
  let lastTime = 0;
  let pointer;
  let wheel;
  let wheelTimer;
  let opening = 1;
  let openingFrame = 0;
  let entranceObserver;
  let suppressClick = false;
  let entranceClickFace;
  let captionMotion;

  function draw() {
    for (const [index, card] of cards.entries()) {
      const distance = shortest(index - position);
      const absolute = Math.abs(distance);
      card.parentElement.style.zIndex = String(Math.round((count - absolute) * 100));
      if (reduced.matches) {
        card.style.transform = 'translate(-50%, -50%)';
        card.style.opacity = index === selected ? '1' : '0';
        card.style.pointerEvents = index === selected ? 'auto' : 'none';
        photos[index].coating.style.opacity = '0.18';
        continue;
      }
      // Five faces share a perspective camera. The outer two fall farther
      // from its centre, leaving a visible edge behind each adjacent card.
      const near = Math.min(1, absolute);
      const mid = Math.min(1, Math.max(0, absolute - 1));
      const far = Math.max(0, absolute - 2);
      const direction = Math.sign(distance);
      const x = direction * width * (.71 * near + .45 * mid + .27 * far) * (.80 + .20 * opening);
      const z = -width * (.39 * near * near + .54 * mid + .40 * far + .09 * (1 - opening));
      const yaw = direction * ((41 + (1 - opening) * 22) * near + 9 * mid + 4 * far);
      const y = width * (.027 * near + .011 * mid);
      const alpha = Math.max(0, 1 - Math.max(0, absolute - 2.03) * 1.78);
      card.style.transform = 'translate(-50%, -50%) translate3d(' + x.toFixed(2) + 'px,' +
        y.toFixed(2) + 'px,' + z.toFixed(2) + 'px) rotateY(' + yaw.toFixed(3) + 'deg)';
      card.style.opacity = alpha.toFixed(3);
      card.style.pointerEvents = alpha > .3 ? 'auto' : 'none';
      photos[index].coating.style.opacity = (.17 + .59 * near + .15 * mid).toFixed(3);
    }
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
        {opacity: .45, transform: 'translateY(4px)'},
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
    const speed = 12;
    const b = velocity + speed * offset;
    const decay = Math.exp(-speed * elapsed);
    position = destination + (offset + b * elapsed) * decay;
    velocity = (velocity - speed * b * elapsed) * decay;
    if (reduced.matches || (Math.abs(destination - position) < .0005 && Math.abs(velocity) < .009)) {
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
    finishEntrance();
    clearTimeout(wheelTimer);
    wheel = null;
    destination = Math.round(value);
    select(wrap(destination));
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
    go(destination + shortest(index - wrap(destination)));
  }

  function finishEntrance() {
    entranceObserver?.disconnect();
    if (openingFrame) cancelAnimationFrame(openingFrame);
    openingFrame = 0;
    if (opening === 1) return;
    opening = 1;
    root.dataset.settled = 'true';
    draw();
  }
  function unfold() {
    entranceObserver.disconnect();
    root.dataset.settled = 'false';
    const start = performance.now();
    function next(time) {
      const progress = Math.min(1, (time - start) / 730);
      opening = 1 - (1 - progress) ** 3;
      draw();
      if (progress === 1) root.dataset.settled = 'true';
      openingFrame = progress < 1 ? requestAnimationFrame(next) : 0;
    }
    openingFrame = requestAnimationFrame(next);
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
    const hit = event.target.closest('.orbit-card');
    const face = (event.detail > 0 && entranceClickFace) || hit;
    entranceClickFace = null;
    if (!suppressClick && (!face || (face.dataset.active === 'true' && face === hit))) return;
    event.preventDefault();
    event.stopPropagation();
    if (!suppressClick && face) {
      if (face.dataset.active === 'true') photos[selected].link.click();
      else direct(Number(face.dataset.index));
    }
    suppressClick = false;
  }, true);
  stage.addEventListener('dragstart', event => event.preventDefault());
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer) return;
    // Finishing the entrance can move a wing away from the pointer. Retain
    // the face the user actually pressed for the following click.
    entranceClickFace = opening < 1 ? event.target.closest('.orbit-card') : null;
    finishEntrance();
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
      entranceClickFace = null;
      pointer.origin = position;
      pointer.lastX = pointer.x;
      pointer.dragWidth = Math.max(width * .70, 180);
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
    if (reduced.matches) select(wrap(Math.round(position)));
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
    finishEntrance();
    if (!wheel) {
      wheel = {origin: position};
      root.dataset.settled = 'false';
      root.classList.add('is-moving');
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width * .7 : 1;
    position += Math.max(-1, Math.min(1, horizontal * unit / Math.max(210, width * .66)));
    if (reduced.matches) select(wrap(Math.round(position)));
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
    width = cards[0].offsetWidth;
    draw();
  }
  select(0);
  root.dataset.settled = 'true';
  if (!reduced.matches && location.hash !== '#field-gallery' && 'IntersectionObserver' in window) {
    opening = 0;
    entranceObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) unfold();
    }, {threshold: .12});
    entranceObserver.observe(stage);
    root.addEventListener('focusin', finishEntrance, {once: true});
  }
  measure();
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(stage);
  else window.addEventListener('resize', measure);
  reduced.addEventListener('change', () => go(destination));
})();
