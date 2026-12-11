(() => {
  const dialog = document.querySelector('.viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const photo = dialog.querySelector('.viewer-image');
  const caption = dialog.querySelector('figcaption');
  const closeButton = dialog.querySelector('.viewer-close');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let opener;
  let animation;
  let closing = false;

  // The thumbnail may crop its photograph. Scale uniformly and animate that crop
  // away so shapes keep their proportions on the journey into the enlarged view.
  function flightFrames(small, large, isPhoto) {
    const scale = Math.max(small.width / large.width, small.height / large.height);
    const dx = small.left + small.width / 2 - large.left - large.width / 2;
    const dy = small.top + small.height / 2 - large.top - large.height / 2;
    const cropX = Math.max(0, (large.width - small.width / scale) / 2);
    const cropY = Math.max(0, (large.height - small.height / scale) / 2);
    const yaw = dx < 0 ? -11 : 11;
    // Give a photograph a shallow arc before it settles square to the viewer.
    // Coordinate diagrams and maps stay square through the same enlargement.
    return [0, .45, 1].map(t => {
      const remaining = 1 - t;
      const lift = isPhoto && t === .45 ? 1 : 0;
      return {
        offset: t,
        transform: 'perspective(1400px) translate3d(' + dx * remaining + 'px,' +
          (dy * remaining - 16 * lift) + 'px,' + 29 * lift + 'px) rotateY(' +
          yaw * lift + 'deg) rotateX(' + 3 * lift + 'deg) scale(' + (scale * remaining + t) + ')',
        clipPath: 'inset(' + cropY * remaining + 'px ' + cropX * remaining + 'px round 8px)'
      };
    });
  }

  function transition(out) {
    animation?.cancel();
    animation = null;
    if (reduced.matches || !photo.animate) return;
    const frame = opener.querySelector('.chapter-print') ||
      (opener.classList.contains('photo-trigger') ? opener : opener.querySelector('img'));
    const small = frame.getBoundingClientRect();
    const large = photo.getBoundingClientRect();
    if (!small.width || !small.height || !large.width || !large.height) return;
    const isPhoto = !opener.closest('.map-figure, .diagram');
    let frames = flightFrames(small, large, isPhoto);
    if (out) frames = frames.reverse().map(frame => ({...frame, offset: 1 - frame.offset}));
    animation = photo.animate(frames, {
      duration: out ? 300 : 520,
      easing: out ? 'cubic-bezier(.48,0,.68,.35)' : 'cubic-bezier(.16,.80,.21,1)',
      fill: 'both'
    });
    return animation;
  }

  function finish() {
    if (!dialog.open) return;
    dialog.close();
    animation?.cancel();
    animation = null;
    closing = false;
    dialog.classList.remove('is-closing');
    document.documentElement.classList.remove('viewer-open');
    opener?.focus({preventScroll: true});
    opener = null;
    photo.removeAttribute('src');
  }

  function close() {
    if (closing || !dialog.open) return;
    closing = true;
    dialog.classList.add('is-closing');
    let active;
    if (!reduced.matches && animation?.playState === 'running') {
      // A quick Escape can reverse an enlargement without jumping to its end.
      animation.reverse();
      active = animation;
    } else {
      active = transition(true);
    }
    if (active) active.finished.then(finish, finish);
    else finish();
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[data-viewer]');
    if (!link || dialog.open) return;
    const thumbnail = link.querySelector('img');
    if (!thumbnail) return;
    event.preventDefault();
    opener = link;
    const initialWidth = thumbnail.naturalWidth || Number(thumbnail.getAttribute('width')) || 1;
    const initialHeight = thumbnail.naturalHeight || Number(thumbnail.getAttribute('height')) || 1;
    photo.width = initialWidth;
    photo.height = initialHeight;
    photo.style.setProperty('--photo-aspect', initialWidth / initialHeight);
    photo.alt = thumbnail.alt;
    photo.src = link.href;
    const source = link.closest('figure').querySelector('figcaption');
    caption.replaceChildren(...Array.from(source.childNodes, node => node.cloneNode(true)));
    const root = document.documentElement;
    root.style.setProperty('--viewer-gutter', (innerWidth - root.clientWidth) + 'px');
    root.classList.add('viewer-open');
    dialog.showModal();
    function showOriginal() {
      if (opener !== link || closing || !photo.naturalWidth) return;
      // An art-directed preview can have a different crop from the original.
      photo.width = photo.naturalWidth;
      photo.height = photo.naturalHeight;
      photo.style.setProperty('--photo-aspect', photo.naturalWidth / photo.naturalHeight);
      transition(false);
    }
    if (photo.complete) showOriginal();
    else photo.decode().then(showOriginal).catch(() => {});
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  closeButton.addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) close();
  });
})();
