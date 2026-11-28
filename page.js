// The page's own behaviour: the entrance, the nav that turns solid past the hero, the phone menu and the phone bar.
const html = document.documentElement;
const nav = document.querySelector('[data-nav]');
const hero = document.querySelector('.hero');
const bar = document.querySelector('[data-bar]');
const menu = document.querySelector('[data-menu]');
const menuBtn = document.querySelector('[data-menu-btn]');

// the entrance: once, after the fonts (250 ms at most), so the headline's lines rise where they will stay
Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 250))]).then(() => requestAnimationFrame(() => html.classList.add('is-in')));

// past the top of the page the nav gets its ground; past the hero the phone bar comes up
let ticking = false;
const solid = () => { ticking = false; nav.classList.toggle('is-solid', scrollY > 40 || menu.classList.contains('is-open')); };
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(solid); } }, { passive: true });
solid();
if (bar && hero) new IntersectionObserver(([e]) => bar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(hero);

// the phone menu
const setMenu = open => {
  menu.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
  if (window.lenis) open ? window.lenis.stop() : window.lenis.start();
  nav.classList.toggle('is-solid', open || scrollY > 80);
};
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

// the questions: open on a computer, closed on a phone (tap to open)
const wide = matchMedia('(min-width: 900px)');
const setFaq = () => document.querySelectorAll('.faq__item').forEach(d => { d.open = wide.matches; });
setFaq();
wide.addEventListener('change', setFaq);
document.addEventListener('click', e => { if (wide.matches && e.target.closest('.faq__item summary')) e.preventDefault(); });

// ---------------------------------------------------------------- smooth scroll (Lenis, from its authors' recommended setup)
// One driver: autoRaf. Native touch scrolling stays as it is on phones (syncTouch off); the wheel and trackpad
// are smoothed, and in-page links glide to their section and stop below the menu. Reduced motion: Lenis jumps instantly.
const navH = () => parseInt(getComputedStyle(html).getPropertyValue('--nav')) || 76;
if (window.Lenis) {
  window.lenis = new window.Lenis({ autoRaf: true, lerp: 0.09, allowNestedScroll: true });
}
const SHEETS = /^(bag|finder|scent-\d{3})$/;
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
  const id = a.getAttribute('href').slice(1);
  if (!id || SHEETS.test(id) || document.querySelector('dialog[open]')) return; // the sheets keep their own #names
  const target = id === 'top' ? 0 : document.getElementById(id);
  if (target === null) return;
  e.preventDefault();
  if (menu.classList.contains('is-open')) setMenu(false);
  if (window.lenis) window.lenis.scrollTo(target, { offset: target === 0 ? 0 : -navH(), duration: 1.1 });
  else (target === 0 ? scrollTo(0, 0) : target.scrollIntoView());
});

// ---------------------------------------------------------------- reveals: each heading block and photograph arrives once, gently
// Transform and opacity only, a strong ease-out, 700 ms for text, a slow unmask for photographs. Nothing is hidden
// without scripts or under reduced motion, and nothing replays on the way back up.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = [...document.querySelectorAll('[data-reveal]')];
if (!still && 'IntersectionObserver' in window) {
  html.classList.add('can-reveal');
  // a clipped photograph never counts as visible, so its frame's parent is what is watched
  const watched = new Map();
  const show = el => { el.classList.add('is-shown'); io.unobserve(watched.get(el) || el); };
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const el = en.target._reveal || en.target;
      // seen now, or already scrolled past (a jump from a link): show it either way, so nothing waits above the reader
      if (en.isIntersecting || en.boundingClientRect.bottom < 0) show(el);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  items.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.9 && r.bottom > 0) { el.classList.add('is-shown'); return; }
    const t = el.dataset.reveal === 'photo' ? el.parentElement : el;
    t._reveal = el; watched.set(el, t); io.observe(t);
  });
  // stagger siblings that arrive together (the three chapters, the three products)
  document.querySelectorAll('.chapters, .records').forEach(g => [...g.children].forEach((c, i) => {
    (c.matches('[data-reveal]') ? c : c.querySelector('[data-reveal]'))?.style.setProperty('--d', `${i * 90}ms`);
  }));
}
