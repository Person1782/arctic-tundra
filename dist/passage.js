(() => {
  const scenes = [...document.querySelectorAll('.passage[data-landscape]')];
  if (!scenes.length || !('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const enabled = matchMedia('screen and (min-width: 901px) and (min-height: 521px) and (prefers-reduced-motion: no-preference)');
  // The coast tracks sideways across the face of the bluff; at the Brooks
  // Range the camera advances toward the head of the valley.
  const tracks = {
    coast: [
      ['translate3d(-.4%, -6%, 0) scale(1.15)', 'translate3d(.4%, 6%, 0) scale(1.15)'],
      ['translate3d(-2.2%, -2%, 0) scale(1.12)', 'translate3d(2.2%, 2%, 0) scale(1.12)'],
      ['translate3d(-5.3%, 4.5%, 0) scale(1.18)', 'translate3d(5.3%, -4.5%, 0) scale(1.22)']
    ],
    range: [
      ['translate3d(-.35%, -5.2%, 0) scale(1.18)', 'translate3d(.35%, 5.2%, 0) scale(1.18)'],
      ['translate3d(-.8%, -.8%, 0) scale(1.04)', 'translate3d(.8%, 1.6%, 0) scale(1.18)'],
      ['translate3d(.4%, 1%, 0) scale(1.06)', 'translate3d(-.4%, -2%, 0) scale(1.28)']
    ]
  };
  const depths = ['far', 'middle', 'near'];
  const states = scenes.map(scene => ({scene, loading: false, camera: null, animations: []}));
  const visible = new Set();
  const nativeTimeline = typeof ViewTimeline === 'function';
  let proximity, fallbackFrame = 0;

  function sampleFallback() {
    fallbackFrame = 0;
    const poses = [...visible].map(state => {
      const box = state.scene.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height)));
      return [state, progress];
    });
    for (const [state, progress] of poses) {
      for (const animation of state.animations) animation.currentTime = progress * 1000;
    }
  }

  function scheduleFallback() {
    if (visible.size && !fallbackFrame) fallbackFrame = requestAnimationFrame(sampleFallback);
  }

  async function loadScene(state) {
    if (state.loading || state.camera) return;
    state.loading = true;
    const {scene} = state;
    const variant = scene.dataset.landscape;
    const images = depths.map(depth => {
      const img = new Image();
      img.className = 'passage-layer passage-' + depth;
      img.alt = '';
      img.src = 'media/passage-' + variant + '-' + depth + '.webp';
      return img;
    });
    try {
      await Promise.all(images.map(image => image.decode()));
      if (!enabled.matches) return;
      const camera = document.createElement('span');
      camera.className = 'passage-camera';
      camera.setAttribute('aria-hidden', 'true');
      camera.append(...images);
      scene.querySelector('.photo-zoom').before(camera);
      state.camera = camera;

      const timeline = nativeTimeline ? new ViewTimeline({subject: scene, axis: 'block', inset: '0px'}) : null;
      state.animations = images.map((image, index) => {
        const [from, to] = tracks[variant][index];
        // The center of the travel is where the landscape fills the viewport.
        // Ease onto and off the track while its upper or lower edge is passing.
        const keyframes = [
          {transform: from, offset: 0},
          {transform: from, offset: .26, easing: 'cubic-bezier(.32,.07,.68,.93)'},
          {transform: to, offset: .74},
          {transform: to, offset: 1}
        ];
        if (timeline) {
          const animation = new Animation(new KeyframeEffect(image, keyframes, {duration: 'auto', fill: 'both'}), timeline);
          animation.play();
          return animation;
        }
        const animation = image.animate(keyframes, {duration: 1000, fill: 'both'});
        animation.pause();
        return animation;
      });
      if (!timeline) sampleFallback();
      scene.dataset.plates = '';
    } catch {
      // The original photograph remains available if a decorative plate fails.
      state.camera?.remove();
      state.camera = null;
      for (const animation of state.animations) animation.cancel();
      state.animations = [];
    } finally {
      state.loading = false;
    }
  }

  function configure() {
    proximity?.disconnect();
    window.removeEventListener('scroll', scheduleFallback);
    window.removeEventListener('resize', scheduleFallback);
    cancelAnimationFrame(fallbackFrame);
    fallbackFrame = 0;
    visible.clear();
    for (const state of states) {
      for (const animation of state.animations) animation.cancel();
      state.animations = [];
      state.camera?.remove();
      state.camera = null;
      delete state.scene.dataset.plates;
      state.scene.toggleAttribute('data-travel', enabled.matches);
    }
    if (!enabled.matches) return;
    const byScene = new Map(states.map(state => [state.scene, state]));
    proximity = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        const state = byScene.get(target);
        if (isIntersecting) {
          visible.add(state);
          loadScene(state);
        } else {
          visible.delete(state);
        }
      }
      if (!nativeTimeline) scheduleFallback();
    }, {rootMargin: '100% 0px'});
    for (const state of states) proximity.observe(state.scene);
    if (!nativeTimeline) {
      window.addEventListener('scroll', scheduleFallback, {passive: true});
      window.addEventListener('resize', scheduleFallback);
    }
  }

  enabled.addEventListener('change', configure);
  configure();
})();
