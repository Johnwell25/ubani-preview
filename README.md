# UBANI website

The public UBANI site, as flat files: every file at the top level, so it works on GitHub Pages as is.

It talks to the UBANI dashboard (a separate project) for three things only:
- live prices and stock (Sold out)
- the WhatsApp number
- opening Stripe's payment page for the bag

That address is set in one place, `store-config.js`. Change it when the dashboard is live, for example to `https://admin.ubani.ae/api`.

Pages: `index.html` (the store) and `order.html`, where customers land after paying.

If the dashboard is not reachable, the site still shows, with the prices printed in the page. Only checkout waits for the dashboard.

Practice on your computer: start the dashboard project in practice mode (see its README), then run `python3 -m http.server 8800` in this folder and open http://localhost:8800.

## Policies and consent
- privacy.html, terms.html, refunds.html, cookies.html are drafts built from one template; a lawyer should review them before launch.
- Business details (licence, email, phone, refund days and so on) live in **store-config.js** under `UBANI_BUSINESS`. Anything left empty shows "to be confirmed" on the site.
- No tracking is installed. To add Google Analytics or the Meta pixel, put the ID in `UBANI_TRACKING`; consent.js then asks visitors first and loads nothing until they accept.
- Checkout needs the terms box ticked, and the dashboard refuses a checkout without it and stores the agreed version on the order.
- The newsletter needs its consent box ticked.
