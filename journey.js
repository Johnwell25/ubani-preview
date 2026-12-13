// The shopping journey: scent details, the finder, the bag and a Shopify cart, a toast after each add,
// and the nav marking where the reader is. Every sheet has its own #name, so a link can open it, the browser's
// back button closes it, and a shared link lands on it (#bag, #finder, #scent-001).
/* ---- The UBANI Business Suite's server (separate project): live prices and stock come from the Suite,
   payment happens on Stripe's page. Prices here are only the fallback until the catalogue loads. */
const API = window.UBANI_API || '/api';   // set in store-config.js
let WHATSAPP = '';   // set in the Business Suite (Settings); arrives with the catalogue
const P = {
  '001': { name: 'The Origin', price: 29900, available: true, low: false, family: 'Aromatic fougère', img: 'p-card-001.webp', sm: 'p-card-001-sm.webp',
    alt: 'A hand setting the 001 bottle on an open book among white flowers',
    number: 'The first composition finished in our lab, and the reference every later one was measured against.',
    scent: 'Sharp freshness over dry, mineral warmth, settling into a peppered amber base.',
    notes: ['Sharp, fresh accord', 'Dry mineral warmth', 'Peppered amber'],
    wear: 'Crisp, and noticed without force. A good first UBANI for daytime and the heat.' },
  '054': { name: 'The Essence', price: 29900, available: true, low: false, family: 'Amber floral over cedar', img: 'p-card-054.webp', sm: 'p-card-054-sm.webp',
    alt: 'The 054 bottle beside its white and red box in low sunlight',
    number: 'The 54 sovereign African states recognised by the United Nations: one figure holding a continent.',
    scent: 'Bright citrus opens to soft florals, then warm amber and dry cedar.',
    notes: ['Bright citrus', 'Soft florals', 'Warm amber, dry cedar'],
    wear: 'Open and unhurried. Easy to wear every day.' },
  '249': { name: 'The Legacy', price: 29900, available: true, low: false, family: 'Leather', img: 'p-card-249.webp', sm: 'p-card-249-sm.webp',
    alt: 'The 249 bottle beside its white and red box on a woven mat',
    number: 'The international dialling code for Sudan: a point on the map, and the lineage this house begins from.',
    scent: 'Smoked patchouli and truffled depth under dark leather.',
    notes: ['Smoked patchouli', 'Truffled depth', 'Dark leather'],
    wear: 'Dense and slow to move. Made for evenings and cool, conditioned rooms.' },
};
const aed = fils => `AED ${(fils / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;   // money is kept in fils
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------------------------------------------------------------- WhatsApp: each link opens a chat with a first line already written */
const WA_ICON = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.85 9.85 0 0 0 12.04 2Zm5.8 14.1c-.24.68-1.42 1.32-1.97 1.37-.5.05-1.13.07-1.82-.11a16.5 16.5 0 0 1-1.65-.61c-2.9-1.25-4.79-4.17-4.94-4.36-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36l.56.01c.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.58.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.2.72-.84.92-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.21.55.33.07.12.07.7-.17 1.38Z"/></svg>';
function waLink(where, id) {
  const text = {
    float: 'Hello UBANI, I have a question.',
    boutique: 'Hello UBANI, I would like to visit the boutique.',
    bag: 'Hello UBANI, I have a question before I order.',
    scent: `Hello UBANI, I have a question about ${id} ${P[id]?.name || ''}.`,
  }[where] || 'Hello UBANI.';
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });

/* ---------------------------------------------------------------- state */
let bag = {};
try { bag = JSON.parse(localStorage.getItem('ubani-bag') || '{}') || {}; } catch { bag = {}; }
const save = () => { try { localStorage.setItem('ubani-bag', JSON.stringify(bag)); } catch { /* private mode */ } };
const count = () => Object.values(bag).reduce((a, b) => a + b, 0);
const subtotal = () => Object.keys(bag).reduce((a, id) => a + (P[id] ? P[id].price * bag[id] : 0), 0);
let courierFee = 2500;

/* ---------------------------------------------------------------- sheets and the hash */
const sheets = { bag: $('#bag'), finder: $('#finder'), scent: $('#scent'), terms: $('#terms') };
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
  else if (h === 'terms') openSheet('terms');
  else if (current) closeSheet();
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const h = a.getAttribute('href').slice(1);
  if (h === 'bag' || h === 'finder' || h === 'terms' || h.startsWith('scent-')) { opener = a; pushed = true; }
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

// ---------------------------------------------------------------- phone sheets: pull down to close
// While the finger is down the sheet IS the finger (1:1, a little resistance upwards); on release it closes if it
// travelled past a quarter of its height or was flicked, and otherwise springs back quickly. It only starts when
// the sheet's content is scrolled to the top, so scrolling inside a sheet still scrolls. The backdrop fades with it.
const phoneSheet = matchMedia('(max-width: 639px)');
Object.values(sheets).forEach(d => {
  let y0 = 0, x0 = 0, dy = 0, live = false, off = false, lastY = 0, lastT = 0, v = 0, h = 0;
  const reset = () => { d.style.transition = ''; d.style.transform = ''; d.style.removeProperty('--pull'); };
  d.addEventListener('close', reset);
  d.addEventListener('touchstart', e => {
    off = !phoneSheet.matches || reduce.matches || e.touches.length > 1 || !!e.target.closest('input, select, textarea, [data-no-drag]');
    const body = e.target.closest('.sheet__body');
    if (body && body.scrollTop > 0) off = true;
    if (off) return;
    const t = e.touches[0];
    y0 = lastY = t.clientY; x0 = t.clientX; lastT = e.timeStamp; dy = 0; v = 0; live = false; h = d.offsetHeight;
  }, { passive: true });
  d.addEventListener('touchmove', e => {
    if (off) return;
    const t = e.touches[0], ddy = t.clientY - y0;
    if (!live) {
      if (Math.abs(t.clientX - x0) > Math.abs(ddy) || ddy < -6) { off = true; return; }   // sideways or up: let it scroll
      if (ddy < 6) return;
      live = true; y0 = t.clientY; d.style.transition = 'none';
    }
    e.preventDefault();
    dy = t.clientY - y0;
    const shown = dy >= 0 ? dy : -Math.sqrt(-dy) * 2;                     // rubber band upwards
    d.style.transform = `translateY(${shown}px)`;
    d.style.setProperty('--pull', String(Math.min(1, Math.max(0, dy / h))));
    const dt = e.timeStamp - lastT;
    if (dt > 0) { v = 0.8 * ((t.clientY - lastY) / dt) + 0.2 * v; lastY = t.clientY; lastT = e.timeStamp; }
  }, { passive: false });
  const end = () => {
    if (off || !live) return;
    live = false;
    if (dy > h * 0.25 || (v > 0.55 && dy > 24)) {
      // leave at the speed the finger was moving: the faster the flick, the shorter the exit
      const ms = Math.round(Math.min(320, Math.max(160, (h - dy) / Math.max(v, 1.2))));
      d.style.transition = `transform ${ms}ms cubic-bezier(.2,.7,.3,1)`;
      d.style.transform = 'translateY(100%)';
      d.style.setProperty('--pull', '1');
      leave();
    } else {
      d.style.transition = 'transform 300ms var(--ease-drawer)';
      d.style.transform = '';
      d.style.removeProperty('--pull');
      setTimeout(() => { if (!live) d.style.transition = ''; }, 320);
    }
  };
  d.addEventListener('touchend', end);
  d.addEventListener('touchcancel', end);
});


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
  if (P[id] && !P[id].available) { if (btn) { btn.textContent = 'Sold out'; } return; }
  bag[id] = (bag[id] || 0) + 1;
  save(); counts(); bump();
  if (btn) {
    btn.classList.add('is-added');
    btn.textContent = 'Added to bag';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.classList.remove('is-added'); btn.textContent = btn.dataset.label || 'Add to bag'; }, 1800);
  }
  if (current === sheets.bag) renderBag();
  else if (current && btn?.parentElement.matches('.btn-pair')) {
    // inside a sheet the toast would sit under it: the button beside it becomes the way to the bag
    const b2 = btn.nextElementSibling;
    b2.href = '#bag'; b2.textContent = `View bag (${count()})`;
  } else if (current && btn && !btn.nextElementSibling?.matches('[data-view-bag]')) {
    // inside a sheet the toast would sit under it: the way to the bag appears beside the button instead
    const a = document.createElement('a');
    a.className = 'btn btn--secondary'; a.href = '#bag'; a.dataset.viewBag = ''; a.textContent = `View bag (${count()})`;
    btn.after(a);
  } else if (current && btn) btn.nextElementSibling.textContent = `View bag (${count()})`;
  // no pop-up: the button says "Added to bag" and the bag count in the menu goes up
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
          <li><span class="rows__name">Price</span><span class="rows__value">${aed(p.price)}</span></li>
        </ul>
        <p><b>The number.</b> ${p.number}</p>
        <div class="notes" aria-label="Notes">
          ${['Top', 'Heart', 'Base'].map((k, i) => `<div class="notes__step"><span>${k}</span><b>${p.notes[i]}</b></div>`).join('')}
        </div>
        <p><b>The scent.</b> ${p.scent}</p>
        <p><b>How it wears.</b> ${p.wear}</p>
        <div class="btn-pair"><button class="btn btn--primary" type="button" data-add="${id}">Add to bag</button><a class="btn btn--secondary" href="#finder">Compare</a></div>
        <details class="care"><summary>Ingredients and care</summary><p>100 ml eau de parfum, made in the UAE. The full ingredient list is ${window.UBANI_BUSINESS?.ingredientsWhere || 'printed on the box'}. For external use only. Keep away from eyes, flames and children, and stop use if your skin reacts. Store away from direct sun.</p></details>
        <p class="t-small muted">Not for you? Bring it back while it is above the line for full store credit. <a href="refunds.html">Returns</a></p>
        <a class="wa-link" href="${waLink('scent', id)}" target="_blank" rel="noopener">${WA_ICON}Ask about ${id} on WhatsApp</a>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------- the finder: two questions, one number */
let picks = [], picking = false;
const F = sheets.finder;
const fBody = $('.sheet__body', F);
function showQ(n) {
  $$('[data-q]', F).forEach(q => { q.hidden = +q.dataset.q !== n; });
  $$('[data-pick]', F).forEach(b => { b.classList.remove('is-picked'); b.setAttribute('aria-pressed', 'false'); });
  $('[data-q-count-wrap]', F).hidden = false;
  $('[data-q-count]', F).textContent = `Question ${n} of 2`;
  $('[data-bar-fill]', F).style.transform = `scaleX(${n / 2})`;
  $('[data-result]', F).hidden = true;
  fBody.scrollTop = 0;
}
function resetFinder() { picks = []; picking = false; showQ(1); }
F.addEventListener('click', e => {
  const b = e.target.closest('[data-pick]');
  if (b && !picking) {
    // the answer lights up first, so the choice is seen, then the next step follows
    picking = true;
    b.classList.add('is-picked');
    b.setAttribute('aria-pressed', 'true');
    picks.push(b.dataset.pick);
    setTimeout(() => {
      picking = false;
      if (picks.length < 2) { showQ(2); $('[data-q="2"] button', F).focus({ preventScroll: true }); }
      else showResult();
    }, reduce.matches ? 120 : 320);
    return;
  }
  if (e.target.closest('[data-restart]')) { resetFinder(); $('[data-q="1"] button', F).focus({ preventScroll: true }); }
});
function showResult() {
  // the second answer (how it sits) wins a split; agreement says so
  const id = picks[1];
  const agree = picks[0] === picks[1];
  const p = P[id];
  const r = $('[data-result]', F);
  $$('[data-q]', F).forEach(q => { q.hidden = true; });
  $('[data-q-count-wrap]', F).hidden = true;
  r.innerHTML = `
    <p class="result__eyebrow">${agree ? 'Both answers point to one number' : 'Your answers lean to'}</p>
    <img src="${p.sm}" alt="${p.alt}" width="360" height="270">
    <p class="result__num">${id} <span>${p.name}</span></p>
    <p>${p.scent} ${p.wear}</p>
    ${agree ? '' : `<p class="t-small result__alt">Your first answer matched <a href="#scent-${picks[0]}">${picks[0]} ${P[picks[0]].name}</a>, so it may suit you too.</p>`}
    <div class="btn-pair"><button class="btn btn--primary" type="button" data-add="${id}" data-label="Add to bag">Add to bag</button><a class="btn btn--secondary" href="#scent-${id}">Details</a></div>
    <button class="text-btn" type="button" data-restart>Start again</button>`;
  r.hidden = false;
  r.classList.remove('is-in'); void r.offsetWidth; r.classList.add('is-in');
  fBody.scrollTop = 0;
  $('.result__num', r).setAttribute('tabindex', '-1');
  $('.result__num', r).focus({ preventScroll: true });
}

/* ---------------------------------------------------------------- the bag: a Shopify cart */
const bagEl = sheets.bag;
function renderBag() {
  const list = $('[data-bag-list]', bagEl);
  const ids = Object.keys(bag).filter(id => bag[id] > 0);
  list.innerHTML = ids.length ? '' : `<li class="bag__empty"><p>Your bag is empty.</p><div class="btn-pair"><a class="btn btn--primary" href="#collection">See the three</a><a class="btn btn--secondary" href="#finder">Find yours</a></div></li>`;
  for (const id of ids) {
    const p = P[id];
    const li = document.createElement('li');
    li.className = 'bag__item';
    li.innerHTML = `<img src="${p.sm}" alt="" width="72" height="72"><div><div><b>${id}</b> ${p.name}</div><div class="t-small muted">100 ml eau de parfum</div>
      <div class="bag__qty"><button type="button" data-dec="${id}" aria-label="One fewer ${id} ${p.name}">−</button><span aria-label="Quantity">${bag[id]}</span><button type="button" data-inc="${id}" aria-label="One more ${id} ${p.name}">+</button></div></div>
      <span>${aed(p.price * bag[id])}</span>`;
    list.append(li);
  }
  $$('[data-need-items]', bagEl).forEach(el => { el.hidden = !ids.length; });
  const ship = deliveryChoice() === 'pickup' ? 0 : courierFee;
  $('[data-sub]', bagEl).textContent = aed(subtotal());
  $('[data-ship]', bagEl).textContent = ship ? aed(ship) : 'Free';
  $('[data-total]', bagEl).textContent = aed(subtotal() + ship);
  $('[data-courier-fee]', bagEl).textContent = aed(courierFee);
  $('[data-pay-status]', bagEl).textContent = '';
}
bagEl.addEventListener('click', e => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  if (inc) { bag[inc.dataset.inc]++; save(); counts(); renderBag(); $(`[data-inc="${inc.dataset.inc}"]`, bagEl)?.focus(); return; }
  if (dec) { const id = dec.dataset.dec; bag[id] = Math.max(0, bag[id] - 1); save(); counts(); renderBag(); ($(`[data-dec="${id}"]`, bagEl) || $('[data-close]', bagEl)).focus(); }
});
const giftBox = $('[data-gift]', bagEl), giftNote = $('[data-gift-note]', bagEl), giftMsg = $('[data-gift-msg]', bagEl);
giftBox.addEventListener('change', () => { giftNote.hidden = !giftBox.checked; if (giftBox.checked) giftMsg.focus({ preventScroll: true }); });
const deliveryChoice = () => $('input[name="delivery"]:checked', bagEl)?.value || 'courier';
bagEl.addEventListener('change', e => { if (e.target.name === 'delivery') renderBag(); });
$('[data-checkout]', bagEl).addEventListener('click', async e => {
  const btn = e.currentTarget, status = $('[data-pay-status]', bagEl);
  const items = Object.keys(bag).filter(id => bag[id] > 0).map(id => ({ id, qty: bag[id] }));
  if (!items.length) return;
  const ok = $('[data-terms-ok]', bagEl);
  if (!ok.checked) { status.textContent = 'Tick the box to agree to the terms before paying.'; ok.focus(); return; }
  btn.disabled = true; btn.textContent = 'Opening secure payment';
  status.textContent = '';
  try {
    const r = await fetch(`${API}/checkout`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, delivery: deliveryChoice(), gift: { is: giftBox.checked, message: giftMsg.value.trim() }, terms: { accepted: true, version: window.UBANI_BUSINESS?.updated || '' } }),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok || !out.url) {
      status.textContent = out.message || 'The checkout did not open. Try again in a moment.';
      if (out.error === 'stock') loadCatalog();
      throw new Error(out.error || 'checkout');
    }
    location.href = out.url;   // Stripe's payment page; card details never touch this site
  } catch {
    btn.disabled = false; btn.textContent = 'Continue to secure payment';
    if (!status.textContent) status.textContent = 'The checkout did not open. Check your connection and try again.';
  }
});

/* ---------------------------------------------------------------- live catalogue: prices, sold out, WhatsApp number */
function paintCatalog() {
  for (const id of Object.keys(P)) {
    const p = P[id];
    $$(`[data-price="${id}"]`).forEach(el => { el.textContent = aed(p.price); });
    $$(`[data-add="${id}"]`).forEach(b => {
      b.disabled = !p.available;
      b.classList.toggle('is-soldout', !p.available);
      if (!p.available) b.textContent = 'Sold out';
      else if (b.textContent === 'Sold out') b.textContent = b.dataset.label || 'Add to bag';
    });
    $$(`[data-stock-note="${id}"]`).forEach(el => { el.textContent = !p.available ? 'Sold out' : p.low ? 'Only a few left' : ''; el.hidden = !el.textContent; });
  }
  const prices = Object.values(P).map(p => p.price);
  const lowest = Math.min(...prices);
  $$('[data-price-from]').forEach(el => { el.textContent = aed(lowest); });
  $$('[data-price-quarter]').forEach(el => { el.textContent = aed(Math.ceil(lowest / 4)); });
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(a.dataset.wa); });
  if (current === sheets.bag) renderBag();
}
async function loadCatalog() {
  try {
    const r = await fetch(`${API}/catalog`);
    if (!r.ok) return;
    const out = await r.json();
    for (const p of out.products || []) if (P[p.id]) Object.assign(P[p.id], { price: p.price, available: p.available, low: p.low });
    if (out.delivery?.courierFee !== undefined) courierFee = out.delivery.courierFee;
    if (out.whatsapp) WHATSAPP = out.whatsapp;
    paintCatalog();
  } catch { /* offline or no server yet: the page keeps its printed prices */ }
}
loadCatalog();

/* ---------------------------------------------------------------- the newsletter: the Business Suite keeps who agreed, and when */
const news = $('[data-news]');
news?.addEventListener('submit', async e => {
  e.preventDefault();
  const s = $('[data-news-status]', news), email = $('input[type="email"]', news), okBox = $('[data-news-ok]', news), btn = $('button[type="submit"]', news);
  if (!email.checkValidity()) { s.textContent = 'Write an email address with an @, like name@mail.com.'; email.focus(); return; }
  if (!okBox.checked) { s.textContent = 'Tick the box to say yes to the emails.'; okBox.focus(); return; }
  btn.disabled = true; s.textContent = '';
  try {
    const r = await fetch(`${API}/subscribe`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value.trim(), consent: true, source: 'website newsletter' }) });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(out.message || '');
    s.textContent = 'You are on the list. The next number comes to your inbox first.';
    email.value = ''; okBox.checked = false;
  } catch (err) {
    s.textContent = err.message || 'That did not go through. Check your connection and try again.';
  } finally { btn.disabled = false; }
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

/* ---------------------------------------------------------------- the WhatsApp button steps aside over the footer */
const waFloat = $('.wa'), footEl = $('.foot');
if (waFloat && footEl && 'IntersectionObserver' in window) {
  new IntersectionObserver(([en]) => waFloat.classList.toggle('is-away', en.isIntersecting)).observe(footEl);
}

counts();
if (location.hash) route();
