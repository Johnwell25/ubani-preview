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
  nav.classList.toggle('is-solid', open || scrollY > 80);
};
menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });
