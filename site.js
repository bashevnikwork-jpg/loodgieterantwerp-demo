const header = document.querySelector('.site-header');
const toggle = header.querySelector('.menu-toggle');
const nav = header.querySelector('.main-nav');

function setMenu(open, restoreFocus = false) {
  header.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
  if (open) nav.querySelector('a').focus();
  if (restoreFocus) toggle.focus();
}

toggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) setMenu(false, true);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
document.documentElement.classList.add('js');

function openLinkedDetail() {
  const detail = document.getElementById(location.hash.slice(1));
  if (detail instanceof HTMLDetailsElement) detail.open = true;
}
window.addEventListener('hashchange', openLinkedDetail);
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) {
    const detail = document.getElementById(link.hash.slice(1));
    if (detail instanceof HTMLDetailsElement) detail.open = true;
  }
});
openLinkedDetail();

document.querySelector('.contact-form').addEventListener('submit', (event) => event.preventDefault());

const video = document.querySelector('.video-frame video');
if (video) {
  const playButton = video.nextElementSibling;
  playButton.hidden = false;
  video.controls = false;
  playButton.addEventListener('click', () => {
    video.controls = true;
    playButton.hidden = true;
    video.focus();
    video.play().catch(() => { video.controls = true; });
  });
}

const gallery = document.querySelector('.gallery');
if (gallery) {
  const dialog = gallery.querySelector('.gallery-dialog');
  const enlarged = dialog.querySelector('img');
  const caption = dialog.querySelector('figcaption');
  gallery.addEventListener('click', (event) => {
    const link = event.target.closest('.gallery-link');
    if (!link || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    dialog.showModal();
  });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const strip = document.querySelector('.filmstrip');
if (strip) {
  const controls = document.querySelector('.film-controls');
  const slides = [...strip.querySelectorAll('figure')];
  const index = () => slides.reduce((best, slide, i) => {
    const left = strip.getBoundingClientRect().left;
    return Math.abs(slide.getBoundingClientRect().left - left) < Math.abs(slides[best].getBoundingClientRect().left - left) ? i : best;
  }, 0);
  const refresh = () => {
    const current = index();
    controls.querySelector('output').textContent = (current + 1) + ' / ' + slides.length;
    controls.querySelector('[data-step="-1"]').disabled = current === 0;
    controls.querySelector('[data-step="1"]').disabled = current === slides.length - 1;
  };
  controls.hidden = false;
  controls.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (!step) return;
    const slide = slides[index() + Number(step.dataset.step)];
    if (slide) strip.scrollBy({left:slide.getBoundingClientRect().left - strip.getBoundingClientRect().left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  });
  strip.addEventListener('scroll', refresh, { passive:true });
  window.addEventListener('resize', refresh);
  refresh();
}

