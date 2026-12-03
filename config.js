/* Spaces site settings. Edit this file only; no other code needs to change.
   waitlistEndpoint / enquiryEndpoint: the form URL from your form service (for example a Formspree
   form URL like https://formspree.io/f/xxxxxxx). Leave empty and:
   - the waitlist shows the thank-you message but sends nothing,
   - the contact form opens WhatsApp with the enquiry written out, so it still reaches the team. */
window.SPACES_CONFIG = {
  waitlistEndpoint: '',
  enquiryEndpoint: '',
  whatsapp: '2349139400007',
  /* true = count visits with Vercel Web Analytics (no cookies). Turn it on in the Vercel project's Analytics tab too. */
  analytics: true
};
