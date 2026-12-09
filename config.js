/* Spaces site settings. Edit this file only; no other code needs to change.
   waitlistEndpoint: the "Spaces Waitlist" Google Sheet (owned by livinglagosng@gmail.com).
     Every sign-up lands in its Waitlist tab.
   enquiryEndpoint: leave empty to send contact-form enquiries straight to WhatsApp, or paste the
     same Google Sheet link to collect them in an Enquiries tab instead. */
window.SPACES_CONFIG = {
  waitlistEndpoint: 'https://script.google.com/macros/s/AKfycbxbl0JQzbs8yX2TyXKhEks0RnlWbGJ43wG5uWPt71vNw-jbBQU8tOIbK03oVVpIkjK-pQ/exec',
  enquiryEndpoint: '',
  whatsapp: '2349139400007',
  /* true = count visits with Vercel Web Analytics (no cookies). Turn it on in the Vercel project's Analytics tab too. */
  analytics: true,
  /* Prices in dollars and pounds. Naira for 1 dollar and 1 pound, at the parallel (black) market rate.
     Update these two numbers when the rate moves. The site rounds to the nearest 5 and marks them "approx."
     Set 7 Dec 2026: $1 about 1,465 naira, 1 pound about 1,875 naira. */
  rates: { USD: 1465, GBP: 1875 }
};
