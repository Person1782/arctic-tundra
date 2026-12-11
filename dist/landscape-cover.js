(() => {
  const journey = document.querySelector('.cover-journey');
  if (!journey) return;
  const stage = journey.querySelector('.cover-stage');
  const motion = matchMedia('screen and (min-width: 951px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  const nativeTimeline = CSS.supports('animation-timeline: scroll(root)') &&
    CSS.supports('animation-range: 0px 100px');
  let distance = 1;
  let start = 0;
  let pending = 0;
  let visible = true;
  let observation;

  function draw() {
    pending = 0;
    const progress = Math.max(0, Math.min(1, (window.scrollY - start) / distance));
    journey.style.setProperty('--cover-phase', (-progress).toFixed(5) + 's');
  }
  function requestDraw() {
    if (visible && !pending) pending = requestAnimationFrame(draw);
  }
  function measure() {
    start = journey.getBoundingClientRect().top + window.scrollY;
    const height = stage.offsetHeight;
    distance = journey.offsetHeight - height + Math.min(.15 * height, 160);
    requestDraw();
  }
  function configure() {
    journey.classList.toggle('has-landscape-motion', motion.matches);
    journey.classList.toggle('has-native-landscape', motion.matches && nativeTimeline);
    observation?.disconnect();
    removeEventListener('resize', measure);
    removeEventListener('scroll', requestDraw);
    cancelAnimationFrame(pending);
    pending = 0;
    journey.style.removeProperty('--cover-phase');
    if (!motion.matches || nativeTimeline) return;
    visible = true;
    if ('IntersectionObserver' in window) {
      observation = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        requestDraw();
      });
      observation.observe(journey);
    }
    addEventListener('resize', measure);
    addEventListener('scroll', requestDraw, {passive: true});
    measure();
  }
  motion.addEventListener('change', configure);
  configure();
})();
