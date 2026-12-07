SPACES BY LIVING LAGOS · WEBSITE

This folder is the whole site. Upload everything as it is to any static host
(Vercel, Netlify, Cloudflare Pages, or regular web hosting). index.html is the homepage.
Set 404.html as the "not found" page in the host's settings (Vercel uses 404.html automatically).

ONE FILE TO EDIT: config.js
  waitlistEndpoint  The form URL from your form service. Until it is set, the waitlist
                    shows the thank-you message but nothing is saved.
  enquiryEndpoint   Same, for the contact form. Until it is set, the contact form opens
                    WhatsApp with the enquiry written out, so it still reaches the team.
  whatsapp          The booking number, digits only.
  analytics         true = count visits with Vercel Web Analytics (no cookies). It only
                    runs on the live site, never on a local copy. On Vercel, also open the
                    project's Analytics tab and press Enable. Set to false on other hosts.

Both forms send JSON with an "email" field (plus name, phone, topic, city, dates and
message for enquiries), which works with Formspree and similar services.

WAITLIST
  Connected. Sign-ups go to the "Spaces Waitlist" Google Sheet in the livinglagosng@gmail.com
  Google account (Waitlist tab). Repeat sign-ups from the same email are skipped.
  To get an email when new people join: open the sheet, Tools > Notification settings.
  To email the list later: File > Download > CSV, then import into Brevo (free).
  The script behind it is google-sheet-script.js (for reference only, already installed).

PAGES
  index.html                     Home
  about.html                     About
  stays.html                     Explore stays (stays.html#lagos, #abuja, #london open filtered)
  experiences.html               Discover experiences
  journal.html + 3 stories       Journal
  contact.html                   Contact and enquiry form
  waitlist.html                  Standalone waitlist page, for social media bio links
  privacy.html                   Privacy policy (add the business email to its Contact section
                                 when it exists; have it checked by the company's legal adviser)
  404.html                       Page not found

Fonts: Newsreader and Hanken Grotesk (both free, Open Font License), stored in assets/fonts.
