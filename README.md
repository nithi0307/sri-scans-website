# Sri Scans website

Website for **Sri Scans**, a fetal and women's ultrasound clinic in Kovilambakkam, Chennai.

- **Preview:** https://sriscans-preview.netlify.app (hidden from Google)
- **Planned address:** https://sriscans.in

## What's on the site

- **Pregnancy week finder:** pick your week to see which scan is due now and which comes next, with a full timeline organised by trimester.
- **Two-row header:** scan search (press `/`), dropdown menus, and a slide-in menu on phones.
- **Content sections:** services, radiologist profile, common questions, and a booking form that sends the request on WhatsApp.
- **Visit section:** location card with directions.

Plain HTML, CSS and JavaScript. No build step.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `styles.css` | Main styles and brand colours |
| `header.css` | Header, menus, search and mobile drawer |
| `app.js` | Week finder, timeline, search, menus, booking form |
| `assets/` | Logo and browser-tab icon |
| `404.html`, `robots.txt`, `sitemap.xml`, `_headers` | Hosting extras for sriscans.in |
| `DOMAIN-SETUP.md` | How to buy sriscans.in and host the site on Netlify |

## Before going live

Fill in the clinic's numbers at the top of `app.js`:

```js
const CLINIC = {
  phone: "",      // e.g. "+91 98XXX XXXXX"
  whatsapp: "",   // e.g. "9198XXXXXXXX"
};
```

## Run it locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.
