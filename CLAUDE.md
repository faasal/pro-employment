# Pro Employment Agency website

Static website for Pro Employment Agency Private Limited, a recruitment agency in the
Maldives. Live at https://proemployment.com.mv (also `www.` and `pro-employment.pages.dev`).

## How it is published

- Cloudflare Pages (free plan) publishes the `site` folder whenever `main` changes.
  Build command `exit 0`, output directory `site`. There is no build step or framework.
- Work on a branch and open a pull request. Merging to `main` changes the live site.
- Files outside `site` (such as this one) are not part of the website.

## Structure

- `site/*.html`: nine hand-written pages. The header, footer, WhatsApp button and `<head>`
  tags are repeated in every page, so a change to one of them must be made in all nine.
- `404.html` uses root-relative links (`/css/...`); the other pages use relative links.
- `site/css/style.css` and `site/js/main.js` are shared by all pages. Fonts are self-hosted.
- Brand colours: yellow `#ffd917`, logo yellow `#ffbf00`, black, dark grey `#404040`.
- Every page except the 404 has a title, a description and `og:` link preview tags. When
  changing a title or description, change its `og:` copy as well.

## Forms

- Forms post to `/api/contact`, handled by `site/_worker.js`, which emails
  info@proemployment.com.mv through Resend. `_routes.json` limits the worker to `/api/*`.
- The worker needs `RESEND_API_KEY`, stored as a secret in Cloudflare. Never put a key in
  this repository. Optional settings: `CONTACT_FROM` and `CONTACT_TO`.
- It only accepts requests from the same address the page was loaded from, and has a
  hidden field that catches bots. Keep both.

## Facts to keep consistent

- Name: always "Pro Employment Agency", never "ProEmployment" or "PrimeForce".
- WhatsApp and phone: +960 723 6294. The chat button is the WhatsApp logo and opens
  `https://wa.me/9607236294`.
- Address: Corel Ville C9-GF-D, Ground Floor, Chanbeylee Magu, Hulhumale' Phase 1, Maldives.
- Employment Agency License Number EAA-2025-0021. Company Registration Number C18552025.
- The footer year is 2027. There is no login link.
- Team members are shown with `images/avatar.svg`, not photos.
- If the site starts collecting or sharing data in a new way, update
  `english-privacy-policy.html`.

## Waiting for the owner's answer (ask, don't guess)

- Opening hours: the site says Monday to Friday, Saturday, closed Sunday.
- Which ministry is named on the license certificate.
- Whether the home page testimonials are real.
- Whether "Her dedication" in Mohamed Shizwin's bio is correct.
- Whether to reword "Transparent fees", "100% compliant" and "certified representatives".
- Whether to add the address to "Visit Us" on the Contact page.
