const mast = document.querySelector('.mast');
const menu = mast.querySelector('.menu');

document.addEventListener('click', event => {
  if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) {
    menu.open = false;
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

// The article and every anchor work without this reading-position indicator.
const chapterNavigation = mast.querySelectorAll('nav a[href^="#"]');
const sections = [...document.querySelectorAll('#overview, #chapters, .story-section, #field-map, #works-cited')];
let updatePending = false;
let currentSection;

function updateNavigation() {
  updatePending = false;
  const threshold = mast.offsetHeight + 32;
  let current = 'overview';
  for (const section of sections) {
    if (section.getBoundingClientRect().top > threshold) break;
    current = section.classList.contains('story-section') ? 'chapters' : section.id;
  }
  if (current === currentSection) return;
  currentSection = current;
  for (const link of chapterNavigation) {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function scheduleUpdate() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(updateNavigation);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
updateNavigation();
