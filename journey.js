// The shopping journey: scent details, the finder, the bag and a three-step checkout, a toast after each add,
// and the nav marking where the reader is. Every sheet has its own #name, so a link can open it, the browser's
// back button closes it, and a shared link lands on it (#bag, #finder, #scent-001).
const PRICE = 154;
const SHIP = { courier: 25, pickup: 0 };
const P = {
  '001': { name: 'The Origin', family: 'Aromatic fougère', img: 'card-001.webp', sm: 'card-001-sm.webp',
    alt: 'A hand setting the 001 bottle on an open book among white flowers',
    number: 'The first composition finished in our lab, and the reference every later one was measured against.',
    scent: 'Sharp freshness over dry, mineral warmth, settling into a peppered amber base.',
    wear: 'Crisp, and noticed without force. A good first UBANI for daytime and the heat.' },
  '054': { name: 'The Essence', family: 'Amber floral over cedar', img: 'card-054.webp', sm: 'card-054-sm.webp',
    alt: 'The 054 bottle beside its white and red box in low sunlight',
    number: 'The 54 sovereign African states recognised by the United Nations: one figure holding a continent.',
    scent: 'Bright citrus opens to soft florals, then warm amber and dry cedar.',
    wear: 'Open and unhurried. Easy to wear every day.' },
  '249': { name: 'The Legacy', family: 'Leather', img: 'card-249.webp', sm: 'card-249-sm.webp',
    alt: 'The 249 bottle and its box on a low table set with coffee cups',
    number: 'The international dialling code for Sudan: a point on the map, and the lineage this house begins from.',
    scent: 'Smoked patchouli and truffled depth under dark leather.',
    wear: 'Dense and slow to move. Made for evenings and cool, conditioned rooms.' },
};
const aed = n => `AED ${n.toLocaleString('en-US')}`;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------------------------------------------------------- state */
let bag = {};
let ship = 'courier';
try { bag = JSON.parse(localStorage.getItem('ubani-bag') || '{}') || {}; } catch { bag = {}; }
const save = () => { try { localStorage.setItem('ubani-bag', JSON.stringify(bag)); } catch { /* private mode */ } };
const count = () => Object.values(bag).reduce((a, b) => a + b, 0);
const subtotal = () => count() * PRICE;
const total = () => subtotal() + (count() ? SHIP[ship] : 0);

/* ---------------------------------------------------------------- sheets and the hash */
const sheets = { bag: $('#bag'), finder: $('#finder'), scent: $('#scent') };
let current = null, opener = null, pushed = false;
function openSheet(name) {
  const d = sheets[name];
  if (current === d) return;
  if (current) closeNow(current);
  opener = opener || document.activeElement;
  d.showModal();
  current = d;
  window.lenis?.stop();
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
  $('h2', d).focus({ preventScroll: true });
}
function closeNow(d) { d.classList.remove('is-open'); d.close(); }
function closeSheet() {
  const d = current;
  if (!d) return;
  current = null;
  window.lenis?.start();
  d.classList.remove('is-open');
  const done = () => { if (d.open) d.close(); if (opener?.isConnected) opener.focus({ preventScroll: true }); opener = null; };
  setTimeout(done, reduce.matches ? 180 : 280);   // the exit is shorter than the entrance
}
// the hash decides which sheet is open: the back button closes it, a link opens it
function route() {
  const h = location.hash.slice(1);
  if (h === 'bag') { renderBag(); openSheet('bag'); }
  else if (h === 'finder') { resetFinder(); openSheet('finder'); }
  else if (/^scent-(001|054|249)$/.test(h)) { renderScent(h.slice(6)); openSheet('scent'); }
  else if (current) closeSheet();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const h = a.getAttribute('href').slice(1);
  if (h === 'bag' || h === 'finder' || h.startsWith('scent-')) { opener = a; pushed = true; }
  else if (current) { // a link inside a sheet to a section: close the sheet, then go there
    e.preventDefault(); pushed = false; history.replaceState(null, '', `#${h}`); closeSheet();
    setTimeout(() => { const t = document.getElementById(h); if (!t) return; window.lenis ? window.lenis.scrollTo(t, { offset: -parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || -76 }) : t.scrollIntoView(); }, 120);
  }
});
function leave() { // the close button and Escape: undo our own hash step when we made it, so back stays honest
  if (pushed) { pushed = false; history.back(); }
  else { history.replaceState(null, '', location.pathname + location.search); closeSheet(); }
}
Object.values(sheets).forEach(d => {
  d.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  d.addEventListener('click', e => { if (e.target === d) leave(); });   // the backdrop
  $$('[data-close]', d).forEach(b => b.addEventListener('click', leave));
});
addEventListener('hashchange', route);

/* ---------------------------------------------------------------- counts, toast */
function counts() {
  const n = count();
  $$('[data-bag-count]').forEach(c => { c.textContent = n; c.toggleAttribute('data-zero', !n); });
  $$('[data-bag-link]').forEach(a => a.setAttribute('aria-label', `Bag, ${n} ${n === 1 ? 'item' : 'items'}`));
  const main = $('[data-bar-main]');
  if (main) { main.textContent = n ? `View bag (${n})` : 'Order a bottle'; main.setAttribute('href', n ? '#bag' : '#collection'); }
}
function bump() { $$('[data-bag-count]').forEach(c => { c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump'); }); }
const toast = $('[data-toast]');
let toastT = 0;
function say(id) {
  toast.innerHTML = `<span>${id} ${P[id].name} is in your bag</span><a href="#bag">View bag</a>`;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add('is-on'));
  clearTimeout(toastT);
  toastT = setTimeout(hideToast, 4000);
}
function hideToast() { toast.classList.remove('is-on'); setTimeout(() => { if (!toast.classList.contains('is-on')) toast.hidden = true; }, 220); }
toast.addEventListener('pointerenter', () => clearTimeout(toastT));
toast.addEventListener('pointerleave', () => { toastT = setTimeout(hideToast, 2000); });
toast.addEventListener('click', e => { if (e.target.closest('a')) hideToast(); });

function add(id, btn) {
  bag[id] = (bag[id] || 0) + 1;
  save(); counts(); bump();
  if (btn) {
    btn.classList.add('is-added');
    btn.textContent = 'Added to bag';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = btn.dataset.label || 'Add to bag'; }, 1800);
  }
  if (current === sheets.bag) renderBag();
  else if (current && btn && !btn.nextElementSibling?.matches('[data-view-bag]')) {
    // inside a sheet the toast would sit under it: the way to the bag appears beside the button instead
    const a = document.createElement('a');
    a.className = 'btn btn--secondary'; a.href = '#bag'; a.dataset.viewBag = ''; a.textContent = `View bag (${count()})`;
    btn.after(a);
  } else if (current && btn) btn.nextElementSibling.textContent = `View bag (${count()})`;
  else say(id);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b) return;
  b.dataset.label = b.dataset.label || b.textContent;
  add(b.dataset.add, b);
});

/* ---------------------------------------------------------------- scent details */
function renderScent(id) {
  const p = P[id];
  $('#scent-h').textContent = `${id} ${p.name}`;
  $('[data-scent-body]').innerHTML = `
    <div class="scent">
      <img src="${p.img}" alt="${p.alt}" width="600" height="750">
      <div class="scent__text">
        <p class="scent__num">${id}</p>
        <h3>${p.name}</h3>
        <ul class="rows rows--spec">
          <li><span class="rows__name">Family</span><span class="rows__value">${p.family}</span></li>
          <li><span class="rows__name">Size</span><span class="rows__value">100 ml eau de parfum</span></li>
          <li><span class="rows__name">Price</span><span class="rows__value">${aed(PRICE)}</span></li>
        </ul>
        <p><b>The number.</b> ${p.number}</p>
        <p><b>The scent.</b> ${p.scent}</p>
        <p><b>How it wears.</b> ${p.wear}</p>
        <div class="btn-row"><button class="btn btn--primary" type="button" data-add="${id}">Add to bag</button><a class="btn btn--secondary" href="#finder">Compare in the finder</a></div>
        <p class="t-small muted">14 days to try it. Return a bottle still above the line for full store credit.</p>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------- the finder: two questions, one number */
let picks = [];
function resetFinder() {
  picks = [];
  $$('[data-q]', sheets.finder).forEach((q, i) => { q.hidden = i !== 0; });
  $('[data-result]', sheets.finder).hidden = true;
  $('[data-q-count]', sheets.finder).hidden = false;
  $('[data-q-count]', sheets.finder).textContent = 'Question 1 of 2';
}
sheets.finder.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]');
  if (b) {
    picks.push(b.dataset.pick);
    const step = picks.length;
    $$('[data-q]', sheets.finder).forEach(q => { q.hidden = +q.dataset.q !== step + 1; });
    if (step < 2) { $('[data-q-count]', sheets.finder).textContent = 'Question 2 of 2'; $(`[data-q="2"] button`, sheets.finder).focus(); return; }
    showResult();
    return;
  }
  if (e.target.closest('[data-restart]')) { resetFinder(); $('[data-q="1"] button', sheets.finder).focus(); }
});
function showResult() {
  // the second answer (how it sits) wins a split; agreement says so
  const id = picks[1];
  const agree = picks[0] === picks[1];
  const p = P[id];
  const r = $('[data-result]', sheets.finder);
  $('[data-q-count]', sheets.finder).hidden = true;
  r.innerHTML = `
    <p class="t-small muted">${agree ? 'Both answers point to one number' : 'Your answers lean to'}</p>
    <img src="${p.sm}" alt="${p.alt}" width="360" height="270">
    <p class="result__num">${id} <span style="color:var(--ink)">${p.name}</span></p>
    <p>${p.scent} ${p.wear}</p>
    ${agree ? '' : `<p class="t-small muted">Your first answer matched ${picks[0]} ${P[picks[0]].name}, so it may suit you too.</p>`}
    <div class="btn-row"><button class="btn btn--primary" type="button" data-add="${id}">Add ${id} to bag</button><a class="btn btn--secondary" href="#scent-${id}">See ${id} in full</a></div>
    <button class="text-btn" type="button" data-restart>Start again</button>`;
  r.hidden = false;
  $('.result__num', r).setAttribute('tabindex', '-1');
  $('.result__num', r).focus();
}

/* ---------------------------------------------------------------- the bag and checkout */
let step = 1;
const bagEl = sheets.bag;
const nextBtn = $('[data-next]', bagEl);
const NEXT = { 1: 'Continue to details', 2: 'Continue to payment' };
function renderBag() {
  const list = $('[data-bag-list]', bagEl);
  const ids = Object.keys(bag).filter(id => bag[id] > 0);
  list.innerHTML = ids.length ? '' : `<li class="bag__empty"><p>Your bag is empty.</p><a class="btn btn--primary" href="#collection">See the three numbers</a><a class="link" href="#finder">Find your number</a></li>`;
  for (const id of ids) {
    const p = P[id];
    const li = document.createElement('li');
    li.className = 'bag__item';
    li.innerHTML = `<img src="${p.sm}" alt="" width="72" height="72"><div><div><b>${id}</b> ${p.name}</div><div class="t-small muted">100 ml eau de parfum</div>
      <div class="bag__qty"><button type="button" data-dec="${id}" aria-label="One fewer ${id} ${p.name}">−</button><span aria-label="Quantity">${bag[id]}</span><button type="button" data-inc="${id}" aria-label="One more ${id} ${p.name}">+</button></div></div>
      <span>${aed(PRICE * bag[id])}</span>`;
    list.append(li);
  }
  const has = ids.length > 0;
  $$('[data-need-items]', bagEl).forEach(el => { el.hidden = !has; });
  $('.steps', bagEl).hidden = !has;
  if (!has) setStep(1, false);
  totals();
}
function totals() {
  $('[data-sub]', bagEl).textContent = aed(subtotal());
  $('[data-ship-label]', bagEl).textContent = ship === 'courier' ? 'Courier, UAE' : 'Collect in Ajman';
  $('[data-ship]', bagEl).textContent = SHIP[ship] ? aed(SHIP[ship]) : 'Free';
  $('[data-total]', bagEl).textContent = aed(total());
  const quarter = (total() / 4).toFixed(2).replace(/\.00$/, '');
  $$('[data-split]', bagEl).forEach(s => { s.textContent = `4 payments of AED ${quarter}`; });
  nextBtn.textContent = step === 3 ? `Pay ${aed(total())}` : NEXT[step];
}
function setStep(n, focus = true) {
  step = n;
  $$('[data-step]', bagEl).forEach(s => { s.hidden = +s.dataset.step !== n; });
  $$('[data-step-dot]', bagEl).forEach(li => {
    const k = +li.dataset.stepDot;
    li.toggleAttribute('aria-current', k === n);
    if (k === n) li.setAttribute('aria-current', 'step');
    li.classList.toggle('is-done', k < n);
  });
  $('[data-step-back]', bagEl).hidden = n === 1;
  $('#bag-h').textContent = ['Your bag', 'Your details', 'Payment'][n - 1];
  $('[data-pay-status]', bagEl).textContent = '';
  if (n === 3) review();
  totals();
  if (focus) $('#bag-h').focus({ preventScroll: true });
  $('.sheet__body', bagEl).scrollTop = 0;
}
bagEl.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  if (inc) { bag[inc.dataset.inc]++; save(); counts(); renderBag(); $(`[data-inc="${inc.dataset.inc}"]`, bagEl)?.focus(); return; }
  if (dec) { const id = dec.dataset.dec; bag[id] = Math.max(0, bag[id] - 1); save(); counts(); renderBag(); ($(`[data-dec="${id}"]`, bagEl) || $('[data-close]', bagEl)).focus(); return; }
  if (e.target.closest('[data-step-back]')) { setStep(step - 1); return; }
  const edit = e.target.closest('[data-edit]');
  if (edit) setStep(+edit.dataset.edit);
});
$$('input[name="ship"]', bagEl).forEach(r => r.addEventListener('change', () => { ship = r.value; courierFields(); totals(); }));
function courierFields() {
  const c = ship === 'courier';
  $$('[data-courier-only]', bagEl).forEach(f => { f.hidden = !c; $$('input, select', f).forEach(i => { i.required = c; }); });
  $('[data-pickup-only]', bagEl).hidden = c;
}

// details: checked when a field is left, and all together on Continue, with a summary that links to each field
const form = $('#co-details');
const fields = () => $$('input, select', form).filter(i => !i.closest('[hidden]'));
function check(i) {
  if (i.id === 'co-phone') i.value = i.value.trim();
  const ok = i.checkValidity();
  const err = document.getElementById(`${i.id}-err`);
  i.toggleAttribute('aria-invalid', !ok);
  if (!ok) i.setAttribute('aria-invalid', 'true');
  err.hidden = ok;
  return ok;
}
form.addEventListener('focusout', e => { if (e.target.matches('input, select') && e.target.value) check(e.target); });
form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
form.addEventListener('submit', e => e.preventDefault());
function validDetails() {
  const bad = fields().filter(i => !check(i));
  const sum = $('[data-err-sum]', form);
  if (!bad.length) { sum.hidden = true; return true; }
  $('ul', sum).innerHTML = bad.map(i => `<li><a href="#${i.id}" data-jump="${i.id}">${document.getElementById(`${i.id}-err`).textContent}</a></li>`).join('');
  sum.hidden = false;
  sum.focus();
  return false;
}
form.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]');
  if (j) { e.preventDefault(); e.stopPropagation(); document.getElementById(j.dataset.jump).focus(); }
}, true);
function review() {
  const v = n => form.elements[n]?.value || '';
  const where = ship === 'courier' ? `${v('address')}, ${v('emirate')}` : 'Collect at the boutique, Flamingo Mall, Al Zorah, Ajman';
  const items = Object.keys(bag).filter(id => bag[id]).map(id => `${bag[id]} × ${id} ${P[id].name}`).join('<br>');
  $('[data-review]', bagEl).innerHTML = `<dl><dt>Items</dt><dd>${items}</dd><dt>For</dt><dd>${v('name')}, ${v('phone')}</dd><dt>${ship === 'courier' ? 'Deliver to' : 'Pickup'}</dt><dd>${where}</dd></dl>
    <button type="button" data-edit="2">Change details</button>`;
}
nextBtn.addEventListener('click', () => {
  if (step === 1) { courierFields(); setStep(2); return; }
  if (step === 2) { if (validDetails()) setStep(3); return; }
  // step 3: the live store hands over to the payment provider here; this page cannot take payment
  const method = $('input[name="pay"]:checked', bagEl).value;
  const name = { card: 'Stripe', tabby: 'Tabby', tamara: 'Tamara' }[method];
  $('[data-pay-status]', bagEl).textContent = `Payment opens on ${name} in the live store. Nothing has been charged.`;
});

/* ---------------------------------------------------------------- the nav marks the section in view */
const links = new Map($$('.nav__links .nav__link').map(a => [a.getAttribute('href').slice(1), a]));
const watch = [...links.keys()].map(id => document.getElementById(id)).filter(Boolean);
if (watch.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => {
    es.forEach(en => {
      const a = links.get(en.target.id);
      if (en.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'location'); }
      else if (a.getAttribute('aria-current')) a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  watch.forEach(s => io.observe(s));
}

counts();
courierFields();
if (location.hash) route();
