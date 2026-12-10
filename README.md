# Hinglaj Auto Care website

Static site for Hinglaj Auto Care, Chanakyapuri, Ahmedabad. No build step: plain HTML, CSS and JavaScript, hosted on Vercel.

## Structure

```
index.html          Page, SEO tags and JSON-LD (AutoRepair + FAQPage)
assets/css/         Styles (design tokens, mobile-first layout)
assets/js/main.js   GA4, open/closed status, service filter, estimate form -> WhatsApp
assets/fonts/       Self-hosted Barlow Condensed and Barlow (brand fonts, latin)
assets/img/         Hero photo (WebP + JPEG, faded at top), OG image, original logo
vercel.json         Clean URLs, security headers (CSP), asset caching
favicon*, apple-touch-icon.png, site.webmanifest   Icon suite
```

## Updating content

- Phone, address and hours live in `index.html` (and in the JSON-LD block in its head).
- Workshop gallery: add real photos to `assets/img/workshop/` and list them in `WORKSHOP_PHOTOS` in `assets/js/main.js`. The section stays hidden while the list is empty.
- Reviews on the page are real Google reviews; only add quotes the customer actually posted.
- If you add third-party scripts, update the Content-Security-Policy in `vercel.json`.
