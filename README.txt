SPACES BY LIVING LAGOS · WEBSITE

This folder is the whole site. Upload everything as it is to any static host
(Netlify, Vercel, Cloudflare Pages, or regular web hosting). index.html is the homepage.
Set 404.html as the "not found" page in the host's settings.

ONE FILE TO EDIT: config.js
  waitlistEndpoint  The form URL from your form service. Until it is set, the waitlist
                    shows the thank-you message but nothing is saved.
  enquiryEndpoint   Same, for the contact form. Until it is set, the contact form opens
                    WhatsApp with the enquiry written out, so it still reaches the team.
  whatsapp          The booking number, digits only.

Both forms send JSON with an "email" field (plus name, phone, topic, city, dates and
message for enquiries), which works with Formspree and similar services.

PAGES
  index.html                     Home
  about.html                     About
  stays.html                     Explore stays (stays.html#lagos, #abuja, #london open filtered)
  experiences.html               Discover experiences
  journal.html + 3 stories       Journal
  contact.html                   Contact and enquiry form
  waitlist.html                  Standalone waitlist page, for social media bio links
  404.html                       Page not found

Fonts: Noto Serif Display and Hanken Grotesk (both free, Open Font License), stored in assets/fonts.
