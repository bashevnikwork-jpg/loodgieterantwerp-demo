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
  let photoLink;
  const caption = dialog.querySelector('figcaption');
  gallery.addEventListener('click', (event) => {
    const link = event.target.closest('.gallery-link');
    if (!link || !dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photoLink = link;
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    dialog.showModal();
    dialog.querySelector('.gallery-close').focus({preventScroll:true});
  });
  dialog.addEventListener('close', () => { if (photoLink) photoLink.focus({preventScroll:true}); });
  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const strip = document.querySelector('.filmstrip');
if (strip) {
  const controls = document.querySelector('.film-controls');
  const slides = [...strip.querySelectorAll('figure')];
  const lastStart = () => Math.max(0, slides.length - Math.round(strip.clientWidth / (slides[1].offsetLeft - slides[0].offsetLeft)));
  const index = () => slides.reduce((best, slide, i) => {
    const left = strip.getBoundingClientRect().left;
    return Math.abs(slide.getBoundingClientRect().left - left) < Math.abs(slides[best].getBoundingClientRect().left - left) ? i : best;
  }, 0);
  const refresh = () => {
    const current = index();
    controls.hidden = lastStart() === 0;
    controls.querySelector('output').textContent = (current + 1) + ' / ' + slides.length;
    controls.querySelector('[data-step="-1"]').disabled = current === 0;
    controls.querySelector('[data-step="1"]').disabled = current >= lastStart();
  };
  strip.scrollLeft = 0;
  controls.hidden = false;
  let target = null;
  function advance(step) {
    target = Math.max(0, Math.min(lastStart(), (target ?? index()) + step));
    const left = strip.scrollLeft + slides[target].getBoundingClientRect().left - strip.getBoundingClientRect().left;
    strip.scrollTo({left, behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  controls.addEventListener('click', event => {
    const button = event.target.closest('[data-step]');
    if (button) advance(Number(button.dataset.step));
  });
  strip.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    advance(event.key === 'ArrowLeft' ? -1 : 1);
  });
  strip.addEventListener('pointerdown', () => { target = null; });
  strip.addEventListener('wheel', () => { target = null; }, {passive:true});
  strip.addEventListener('scrollend', () => { if (index() === target) target = null; });
  strip.addEventListener('scroll', refresh, { passive:true });
  window.addEventListener('resize', refresh);
  refresh();
}



if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.hero-content > *', {y:20, opacity:0, duration:.8, stagger:.1, ease:'power2.out', clearProps:'opacity,transform'});
    gsap.from('.hero .benefit', {y:16, opacity:0, duration:.7, stagger:.09, delay:.35, clearProps:'opacity,transform'});
    gsap.to('.hero picture', {yPercent:7, ease:'none', scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:.7}});
    gsap.utils.toArray('.services .section-head, .process-heading, .route-step, .notes, .aftercare, .planning > div, .finishes > div').forEach(element => {
      gsap.from(element, {y:25, opacity:0, duration:.7, ease:'power2.out', clearProps:'opacity,transform', scrollTrigger:{trigger:element, start:'top 94%', once:true}});
    });
    gsap.utils.toArray('.planning img, .finishes img').forEach(element => {
      gsap.fromTo(element,{y:12},{y:-12,ease:'none',scrollTrigger:{trigger:element,start:'top bottom',end:'bottom top',scrub:1}});
    });
  });
  window.addEventListener('load', () => ScrollTrigger.refresh(), {once:true});
}
