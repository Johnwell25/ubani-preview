/* Where the UBANI Business Suite's server lives (Firebase). The website asks it for prices and stock, opens Stripe's
   payment page through it, and sends newsletter sign-ups to it. Change the second address when the Suite is live. */
window.UBANI_API = ['localhost', '127.0.0.1'].includes(location.hostname)
  ? 'http://localhost:5000/api'          // practice mode on your computer
  : 'https://suite.ubani.ae/api';

/* The business details every page shows (footer, policies, invoices). UAE consumer and e-commerce rules ask an online
   seller to show who it is and how to reach it. Fill these in once the team confirms them; an empty value shows
   "to be confirmed" on the page so nothing invented goes live. */
window.UBANI_BUSINESS = {
  legalName: '',            // the name on the trade licence, e.g. "UBANI Perfumes L.L.C."
  licenceNo: '',            // trade licence number
  licenceAuthority: '',     // who issued it, e.g. "Ajman Department of Economic Development"
  trn: '',                  // VAT tax registration number (leave empty if not VAT registered)
  address: 'Flamingo Mall, Al Zorah, Ajman, United Arab Emirates',
  email: '',                // e.g. hello@ubani.world
  phone: '',                // the number customers can call; WhatsApp comes from the Business Suite
  privacyEmail: '',         // who answers data requests; can be the same as email
  updated: '12 December 2026',

  // policy details the team decides (privacy, terms, refunds pages)
  courier: '',              // the delivery company, e.g. "Aramex"
  dataRegion: 'Doha, me-central1',   // where Firebase keeps orders (set when the project was made)
  retentionOrders: '',      // how long order records are kept, e.g. "five years"
  responseDays: '',         // reply time for data requests, e.g. "30 days"
  complaintDays: '',        // reply time for complaints, e.g. "two business days"
  refundDays: '',           // refunds sent within, e.g. "5 business days"
  creditTerms: '',          // e.g. "valid for 12 months" or "valid with no expiry"
  returnLimit: '',          // e.g. "One credit return per customer for each number"
  vatLine: '',              // e.g. "include 5% VAT"
  ingredientsWhere: '',     // e.g. "printed on the box and listed on each scent page"
  courts: ''                // e.g. "Ajman"
};

/* Optional analytics. Leave both empty and the site sets no tracking at all and shows no cookie banner.
   Fill one in and visitors are asked first; nothing loads until they accept. */
window.UBANI_TRACKING = {
  googleAnalytics: '',      // e.g. G-XXXXXXX
  metaPixel: ''             // e.g. 1234567890
};
