// Cookie and tracking consent, and the business details on every page.
// The site itself only keeps two things in the browser: the bag and this choice. Analytics (Google Analytics, the Meta
// pixel) load only when an ID is set in store-config.js AND the visitor has accepted. "Essential only" is as easy as
// "Accept", the choice can be changed any time from "Cookie settings", and it is asked again if the list of tools changes.
(() => {
  const KEY = 'ubani-consent';
  const T = window.UBANI_TRACKING || {};
  const tools = [T.googleAnalytics && 'ga', T.metaPixel && 'meta'].filter(Boolean);
  const sig = tools.join(',');
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.sig === sig ? c : null; } catch { return null; } };
  const write = analytics => { try { localStorage.setItem(KEY, JSON.stringify({ analytics, sig, at: new Date().toISOString() })); } catch { /* private mode */ } };

  let loaded = false;
  function load() {
    if (loaded || !tools.length) return;
    loaded = true;
    if (T.googleAnalytics) {
      const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(T.googleAnalytics)}`; document.head.append(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', T.googleAnalytics, { anonymize_ip: true });
    }
    if (T.metaPixel) {
      /* the standard Meta pixel loader */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', T.metaPixel); fbq('track', 'PageView');
    }
  }

  let box = null;
  function banner(opener) {
    if (box) { box.querySelector('button').focus(); return; }
    box = document.createElement('section');
    box.className = 'consent';
    box.setAttribute('aria-labelledby', 'consent-h');
    const asks = tools.length > 0;
    box.innerHTML = asks
      ? `<h2 id="consent-h">Cookies on this site</h2>
         <p>We keep your bag in your browser so it is there when you come back; that is always on. With your permission we would also use ${tools.map(t => t === 'ga' ? 'Google Analytics' : 'the Meta pixel').join(' and ')} to see which pages help people choose. <a href="cookies.html">Cookie policy</a></p>
         <div class="consent__btns"><button type="button" class="btn btn--secondary" data-c="no">Essential only</button><button type="button" class="btn btn--secondary" data-c="yes">Accept analytics</button></div>`
      : `<h2 id="consent-h">Cookies on this site</h2>
         <p>This site uses no tracking or advertising cookies. It only keeps your bag in your browser so it is there when you come back. <a href="cookies.html">Cookie policy</a></p>
         <div class="consent__btns"><button type="button" class="btn btn--secondary" data-c="ok">Close</button></div>`;
    document.body.append(box);
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      if (b.dataset.c === 'yes') { write(true); load(); }
      if (b.dataset.c === 'no') { const was = read()?.analytics; write(false); if (was && loaded) location.reload(); }   // reload so nothing keeps running
      box.remove(); box = null;
      (opener && opener.isConnected ? opener : document.body).focus?.({ preventScroll: true });
    });
    addEventListener('keydown', function esc(e) { if (e.key === 'Escape' && box && !asks) { box.remove(); box = null; removeEventListener('keydown', esc); } });
    if (opener) box.querySelector('button').focus();
  }

  const choice = read();
  if (choice?.analytics) load();
  const start = () => {
    if (tools.length && !choice) banner(null);
    document.addEventListener('click', e => { const b = e.target.closest('[data-cookie-settings]'); if (b) { e.preventDefault(); banner(b); } });

    // business details: one place to edit (store-config.js), shown wherever data-biz appears
    const B = window.UBANI_BUSINESS || {};
    document.querySelectorAll('[data-biz]').forEach(el => {
      const v = B[el.dataset.biz];
      if (v) { el.textContent = v; el.classList.remove('tbc');
        if (el.tagName === 'A' && el.dataset.biz.toLowerCase().includes('email')) el.href = `mailto:${v}`;
        if (el.tagName === 'A' && el.dataset.biz === 'phone') el.href = `tel:${v.replace(/[^\d+]/g, '')}`; }
      else { el.classList.add('tbc'); el.textContent = el.dataset.tbc || 'to be confirmed'; if (el.tagName === 'A') el.removeAttribute('href'); }
    });
    document.querySelectorAll('[data-biz-if]').forEach(el => { el.hidden = !B[el.dataset.bizIf] && el.dataset.hideEmpty === 'yes'; });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  window.UBANI_CONSENT = { analytics: () => !!read()?.analytics, open: () => banner(document.activeElement) };
})();
