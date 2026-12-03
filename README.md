# UBANI website prototype

A static prototype of the UBANI store: three eaux de parfum (001, 054, 249), the "Find your number" finder, a bag that hands off to Shopify's checkout, WhatsApp contact, and shipping and returns terms. Open `index.html` to view it. All files sit at the top level so GitHub Pages can serve it as is.

## Before going live: three settings

All three are at the top of `journey.js`.

| Setting | What to put | Where to find it |
|---|---|---|
| `WHATSAPP` | The boutique's WhatsApp number, digits only, starting 971 (no +, no leading 0) | The client's WhatsApp Business account |
| `SHOPIFY.domain` | The store's domain, for example `ubani.ae` or `ubani.myshopify.com` | Shopify admin > Settings > Domains |
| `SHOPIFY.variants` | The variant ID for 001, 054 and 249 | Shopify admin > Products > open the bottle > open its variant; the ID is the number at the end of the page address |

Until these are set, the WhatsApp buttons open WhatsApp without a number, and Check out shows "Checkout opens on Shopify once the store is connected". Nothing is charged.

## Setting up the Shopify store

1. **Products.** Create three products, one per number, each with one variant at AED 154. Suggested handles: `001-the-origin`, `054-the-essence`, `249-the-legacy`. Use the same names, families and notes as the site (the product data is in `P` in `journey.js`).
2. **Delivery.** Settings > Shipping and delivery: a UAE courier rate of AED 25, and local pickup at Flamingo Mall, Al Zorah, Ajman.
3. **Payments.** Settings > Payments: Shopify Payments (cards and Apple Pay), then install the Tabby and Tamara apps for pay in 4.
4. **Policies.** Settings > Policies: paste the Shipping and Refund text from the "Shipping and returns" sheet in `index.html` (search for `id="terms"`), once the client confirms it. Add a Privacy policy with Shopify's generator.
5. **Gift orders.** Nothing to install. A gift order arrives with `Gift: Yes` under Additional details and the message in the order note.
6. **Newsletter.** The footer form posts to Shopify's customer list with the tag `newsletter` once the site runs on Shopify. Check it under Customers.
7. **Reviews.** Add a reviews app (for example Judge.me) at launch so reviews collect from the first orders.

## Moving the design into a Shopify theme

The bag already works inside a theme: when `window.Shopify` is present it adds the items to the store cart, saves the gift note, and opens `/checkout`. To turn the prototype into a theme:

- Put each `<section>` of `index.html` into its own file in the theme's `sections/` folder, with the text as section settings so it can be edited in the theme editor.
- Copy the CSS, JS, fonts and images into the theme's `assets/` folder and load them with `{{ 'base.css' | asset_url }}`.
- Swap the hard-coded price for `{{ product.price | money }}` and the Add to bag buttons for the product's variant ID.
- Shopify themes write their own product structured data, so remove the `application/ld+json` block in the `<head>` once the theme is live.

## For the client to confirm

- The scent notes (top, heart, base) are drawn from the scent descriptions already on the site. Ask the perfumer to confirm or correct them.
- The returns process ("bring it to the boutique, or message us on WhatsApp") and "We include your message with the bottle" for gift orders.
- That Apple Pay, Tabby and Tamara are all switched on in the store.
