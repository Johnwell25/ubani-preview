// Scroll motion with GSAP ScrollTrigger, kept in step with Lenis. Each effect is quiet and has one job:
// the hero gives way as you leave it, the idea reads itself in, the numbers settle like a counter,
// the worn photographs arrive together. Nothing here moves under reduced motion, and no photograph is
// scaled or shifted in a way that could cut a bottle or a face.
const { gsap, ScrollTrigger } = window;
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.lenis) window.lenis.on('scroll', ScrollTrigger.update);

  // the reading line in the nav: how far through the story you are (a transform, not a width)
  const line = document.createElement('i');
  line.className = 'readline'; line.setAttribute('aria-hidden', 'true');
  document.querySelector('[data-nav]')?.append(line);

  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width: 900px)' }, ({ conditions: c }) => {
    if (!c.motion) { gsap.set(line, { scaleX: 0 }); return; }

    gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // hero: the photograph drifts up slower than the page and the words step back as you leave
    const hero = document.querySelector('.hero');
    if (hero) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      tl.to('.hero__media img', { '--py': '7%', ease: 'none' }, 0);
      if (c.desk) tl.to('.hero__text', { y: -60, opacity: 0.25, ease: 'none' }, 0);
    }

    // the idea: the sentence reads itself in, word by word, as it crosses the screen
    const idea = document.querySelector('.idea__line');
    if (idea && !idea.dataset.split) {
      idea.dataset.split = '1';
      const words = [];
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = t; words.push(s); frag.append(s);
          });
          n.replaceWith(frag);
        } else walk(n);
      });
      walk(idea);
      idea.classList.add('is-shown');           // the scrub takes over from the plain reveal
      gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: idea, start: 'top 82%', end: 'bottom 45%', scrub: 0.4 } });
    }

    // the numbers move: each three-digit number flickers through digits and lands on itself, every time it
    // comes back into view (the idea list and the hero only). The real number is in the label for screen readers.
    const roll = (el, delay) => {
      const final = el.dataset.n || (el.dataset.n = el.textContent.trim());
      if (!el.getAttribute('aria-label') && el.getAttribute('aria-hidden') !== 'true') el.setAttribute('aria-label', final);
      const t0 = performance.now() + delay, dur = 1100;
      cancelAnimationFrame(el._raf);
      const tick = now => {
        const p = (now - t0) / dur;
        if (p < 0) { el._raf = requestAnimationFrame(tick); return; }
        el.textContent = p >= 1 ? final : [...final].map((d, k) => p > (k + 1) / (final.length + 1) ? d : Math.floor(Math.random() * 10)).join('');
        if (p < 1) el._raf = requestAnimationFrame(tick);
      };
      el._raf = requestAnimationFrame(tick);
    };
    [['.facts__n', 140], ['.hero__index b', 90]].forEach(([sel, step]) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 90%', end: 'bottom 10%', onEnter: () => roll(el, i * step), onEnterBack: () => roll(el, i * step) });
      });
    });

    // the three worn photographs arrive together, a beat apart
    gsap.set('.worn__item', { y: 48, opacity: 0 });
    ScrollTrigger.batch('.worn__item', { start: 'top 88%', once: true,
      onEnter: b => gsap.to(b, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.09, overwrite: true }) });

    // the band of three bottles opens out to the full width as it crosses the screen (its edges only: nothing is cut at rest)
    if (c.desk) gsap.fromTo('.band', { clipPath: 'inset(0% 7% 0% 7%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
      scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'center 55%', scrub: true } });

    return () => { gsap.set('.worn__item', { clearProps: 'all' }); };
  });

  // the product photographs catch a soft warm light where the pointer is (a pointer, not a finger)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.rec__img, .worn__item').forEach(el => {
      el.classList.add('has-glow');
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  // photographs load lazily and the fonts settle late: measure again once everything is in
  addEventListener('load', () => ScrollTrigger.refresh());
}
