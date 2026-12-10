// One media clock drives the stage, chapter headings, scrubber and native scroll.
(() => {
  const root = document.documentElement;
  const movie = document.querySelector('#film');
  const run = document.querySelector('.film-run');
  const stage = run.querySelector('.cinema');
  const panel = document.querySelector('#chapter-index');
  const notes = document.querySelector('#film-notes');
  const play = document.querySelector('.play-toggle');
  const range = document.querySelector('#film-position');
  const card = document.querySelector('.cue-card');
  const researchLink = card.querySelector('.cue-research');
  const errorBox = document.querySelector('.media-error');
  const links = [...panel.querySelectorAll('[data-cue]')];
  const duration = Number(run.dataset.duration);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  const clamp = t => Math.max(0, Math.min(duration,t));
  const cueForHash = () => links.find(link => '#' + link.dataset.cue === location.hash);
  let active = null;
  let pending = null;
  let resumeOnLoad = false;
  let alignedY = null;
  let runTop = 0;
  let runway = 0;
  let scrollFrame = 0;
  let videoFrame = 0;
  let failed = false;
  let playbackAdvanced = false;
  let attemptedSeek = null;
  let localMedia = null;
  let copyRequest = null;

  function clock() { return pending ?? movie.currentTime; }
  function setTransport() {
    const replay = movie.ended || (movie.paused && clock() >= duration - .04);
    const action = replay ? 'replay' : movie.paused ? 'play' : 'pause';
    if (play.dataset.state === action) return;
    play.dataset.state = action;
    play.setAttribute('aria-label',play.dataset[action]);
    play.querySelector('use').setAttribute('href','#' + action + '-mark');
  }
  function paint(rawTime) {
    const time = clamp(rawTime);
    let current = links[0];
    for (const link of links) {
      if (Number(link.dataset.start) > time + .008) break;
      current = link;
    }
    if (current !== active) {
      active?.removeAttribute('aria-current');
      active = current;
      active.setAttribute('aria-current','location');
      card.dataset.opening = String(active === links[0]);
      card.querySelector('.cue-label span').textContent = active.dataset.label;
      card.querySelector('.cue-heading').textContent = active.dataset.heading;
      card.querySelector('.cue-body').textContent = active.dataset.body;
      if (researchLink) researchLink.href = active.dataset.research || '#research';
      range.setAttribute('aria-valuetext',active.dataset.heading);
    }
    range.value = String(time);
    range.style.setProperty('--played', (time / duration * 100) + '%');
    setTransport();
  }
  function stopFrameClock() {
    if (videoFrame && movie.cancelVideoFrameCallback) movie.cancelVideoFrameCallback(videoFrame);
    videoFrame = 0;
  }
  function frameClock() {
    if (videoFrame || movie.paused || !movie.requestVideoFrameCallback) return;
    videoFrame = movie.requestVideoFrameCallback((_,frame) => {
      videoFrame = 0;
      if (pending === null) paint(frame.mediaTime);
      frameClock();
    });
  }
  function measure() {
    const bounds = run.getBoundingClientRect();
    runTop = window.scrollY + bounds.top;
    runway = Math.max(0,bounds.height - stage.offsetHeight);
  }
  function pastRunway() {
    return window.scrollY > runTop + runway + 1;
  }
  function setScrollMode(enabled) {
    const before = run.getBoundingClientRect().bottom;
    const reading = before < stage.offsetHeight - 1;
    const changed = root.classList.contains('film-scroll') !== enabled;
    root.classList.toggle('film-scroll', enabled);
    measure();
    if (changed && reading) {
      // Keep the same research paragraph in view when the sticky film changes height.
      window.scrollBy({top:run.getBoundingClientRect().bottom - before,behavior:'instant'});
    }
  }
  function align(time) {
    if (!runway || motion.matches) return;
    playbackAdvanced = false;
    alignedY = Math.round(runTop + time / duration * runway);
    window.scrollTo({top:alignedY,behavior:'instant'});
  }
  // Some static servers send the whole MP4 to a byte-range request. A Blob URL
  // lets the browser seek locally when the requested frame is unavailable there.
  function clearMediaCopy() {
    copyRequest?.abort();
    copyRequest = null;
    if (localMedia) URL.revokeObjectURL(localMedia);
    localMedia = null;
    attemptedSeek = null;
  }
  async function prepareSeekableCopy() {
    const request = new AbortController();
    copyRequest = request;
    // A separate cache key avoids blocking behind a paused partial media request.
    const source = new URL(movie.currentSrc);
    source.searchParams.set('seek-copy','1');
    try {
      const response = await fetch(source,{signal:request.signal,cache:'no-store'});
      if (!response.ok) throw new Error();
      const data = await response.blob();
      if (request.signal.aborted || copyRequest !== request) return;
      localMedia = URL.createObjectURL(data);
      attemptedSeek = null;
      movie.src = localMedia;
      movie.load();
    } catch {
      if (!request.signal.aborted) showError();
    } finally {
      if (copyRequest === request) copyRequest = null;
    }
  }
  function applySeek() {
    if (pending === null || movie.readyState < 1 || movie.seeking || failed || copyRequest) return;
    if (Math.abs(movie.currentTime - pending) <= .025) {
      pending = null;
      attemptedSeek = null;
      return;
    }
    const sameAttempt = attemptedSeek === pending;
    const ranges = movie.seekable;
    const outOfRange = ranges.length === 0 || pending > ranges.end(ranges.length-1) + .05;
    if (!localMedia && /^https?:/.test(movie.currentSrc) && (sameAttempt || outOfRange)) {
      prepareSeekableCopy();
      return;
    }
    if (sameAttempt) { pending=null;paint(movie.currentTime);return; }
    attemptedSeek = pending;
    movie.currentTime = pending;
  }
  function seek(time, moveScrollbar = false) {
    resumeOnLoad = false;
    movie.pause();
    pending = clamp(time);
    if (moveScrollbar) align(pending);
    paint(pending);
    applySeek();
  }
  function startPlaying() {
    if (failed) return;
    if (copyRequest || movie.readyState < 1) {resumeOnLoad=true;return;}
    resumeOnLoad = false;
    const attempt = movie.play();
    attempt?.catch(() => { setTransport(); });
  }
  function togglePlay() {
    if (!movie.paused) {
      movie.pause();
      align(clock());
      return;
    }
    if (movie.ended || clock() >= duration - .04) seek(0,true);
    startPlaying();
  }
  function seekFromScroll() {
    scrollFrame = 0;
    if (pastRunway()) {
      resumeOnLoad = false;
      playbackAdvanced = false;
      if (!movie.paused) movie.pause();
    }
    if (motion.matches || !runway || failed) return;
    const y = window.scrollY;
    if (alignedY !== null && Math.abs(y-alignedY) <= 1.5) return;
    alignedY = null;
    playbackAdvanced = false;
    const next = clamp((y-runTop)/runway*duration);
    if (Math.abs(clock()-next) > .015) seek(next);
  }
  function pauseForScroll(event) {
    if ((movie.paused && !playbackAdvanced) || motion.matches || pastRunway() ||
        event.target.closest?.('#research,.panel,input')) return;
    movie.pause();
    align(clock());
  }
  function selectChapter(link, writeHistory) {
    if (writeHistory && location.hash !== '#' + link.dataset.cue)
      history.pushState(null,'','#' + link.dataset.cue);
    panel.hidePopover?.();
    notes.hidePopover?.();
    seek(Number(link.dataset.start),true);
    if (!runway) run.scrollIntoView({behavior:'instant'});
    movie.focus({preventScroll:true});
  }
  function useMotionPreference() {
    setScrollMode(!motion.matches && !failed);
    if (motion.matches) {resumeOnLoad=false; movie.pause();}
  }
  function chooseFormat(changeSource) {
    const shape = portrait.matches ? 'portrait' : 'wide';
    movie.poster = 'assets/tundra-' + shape + '-poster.webp';
    if (!changeSource) return;
    const time = clock();
    const followFilm = !pastRunway();
    const shouldResume = !movie.paused && !motion.matches && followFilm;
    clearMediaCopy();
    pending = time;
    resumeOnLoad = shouldResume;
    movie.src = 'assets/tundra-' + shape + '.mp4';
    movie.load();
    requestAnimationFrame(() => {measure();if (followFilm && !pastRunway()) align(time);});
  }
  movie.addEventListener('loadedmetadata', () => {
    failed = false;
    errorBox.hidden = true;
    play.disabled = false;
    range.disabled = false;
    useMotionPreference();
    applySeek();
    if (resumeOnLoad) startPlaying();
  });
  movie.addEventListener('seeked', () => {
    applySeek();
    if (pending === null) paint(movie.currentTime);
  });
  movie.addEventListener('timeupdate', () => {
    if (pending === null && (!movie.requestVideoFrameCallback || movie.paused)) paint(movie.currentTime);
  });
  movie.addEventListener('play', () => {playbackAdvanced=true;setTransport();frameClock();});
  movie.addEventListener('pause', () => {stopFrameClock();paint(clock());});
  movie.addEventListener('ended', () => {
    stopFrameClock();
    paint(duration);
    if (playbackAdvanced && !pastRunway()) align(duration);
  });
  function showError() {
    if (failed) return;
    failed = true;
    resumeOnLoad = false;
    setScrollMode(false);
    movie.pause();
    play.disabled = true;
    range.disabled = true;
    errorBox.hidden = false;
  }
  movie.addEventListener('error',showError);
  movie.querySelector('source:last-of-type')?.addEventListener('error', () => {
    if (movie.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) showError();
  });
  errorBox.querySelector('button').addEventListener('click', () => {
    failed=false;
    clearMediaCopy();
    resumeOnLoad = !motion.matches;
    movie.src = 'assets/tundra-' + (portrait.matches ? 'portrait':'wide') + '.mp4';
    movie.load();
  });
  play.addEventListener('click',togglePlay);
  movie.addEventListener('click',togglePlay);
  movie.addEventListener('keydown',event=>{
    if (event.key===' '||event.key==='Enter') {event.preventDefault();togglePlay();}
  });
  range.addEventListener('input',() => seek(Number(range.value),true));
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(seekFromScroll);
  },{passive:true});
  window.addEventListener('wheel',event=>{if(event.deltaY)pauseForScroll(event);},{passive:true});
  window.addEventListener('touchmove',pauseForScroll,{passive:true});
  window.addEventListener('keydown', event => {
    if (['PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(event.key)) pauseForScroll(event);
  });
  for (const link of links) link.addEventListener('click',event => {
    if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault(); selectChapter(link,true);
  });
  document.querySelector('.brand').addEventListener('click',event => {
    if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
    event.preventDefault();selectChapter(links[0],true);
  });
  function loadHash() {
    const cue = cueForHash();
    if (cue) selectChapter(cue,false);
  }
  window.addEventListener('hashchange', loadHash);
  document.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('a[href^="#"]');
    const target = link && document.getElementById(link.hash.slice(1));
    if (!target || run.contains(target)) return;
    resumeOnLoad = false;
    movie.pause();
    if (run.contains(link) && !pastRunway()) align(clock());
    link.closest('[popover]')?.hidePopover?.();
  });
  for (const sheet of [panel,notes]) sheet.addEventListener('beforetoggle',event=>{
    if(event.newState!=='open')return;
    movie.pause();
    resumeOnLoad=false;
    if (!pastRunway()) align(clock());
    if(sheet===notes){
      const selected=active?.dataset.cue;
      for(const row of notes.querySelectorAll('details'))row.open=row.dataset.note===selected;
      notes.scrollTop=0;
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){resumeOnLoad=false;movie.pause();}});
  window.addEventListener('pagehide',()=>{resumeOnLoad=false;movie.pause();stopFrameClock();cancelAnimationFrame(scrollFrame);scrollFrame=0;});
  window.addEventListener('pageshow',event=>{if(event.persisted){measure();paint(clock());}});
  window.addEventListener('resize',measure,{passive:true});
  motion.addEventListener('change',useMotionPreference);
  portrait.addEventListener('change',()=>chooseFormat(true));

  movie.controls=false;
  document.querySelector('.playback').hidden=false;
  root.classList.add('film-ready');
  chooseFormat(false);
  useMotionPreference();
  const entry = cueForHash();
  const restored = runway && !motion.matches ? (window.scrollY-runTop)/runway*duration : 0;
  pending = entry ? Number(entry.dataset.start) : clamp(restored);
  if (entry) align(pending);
  resumeOnLoad=!motion.matches && !document.hidden && !location.hash && restored<.1;
  paint(pending);
  if (movie.readyState>=1) {applySeek();if(resumeOnLoad)startPlaying();}
  if (movie.error) showError();
})();
