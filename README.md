# Sri Scans website

Website for **Sri Scans**, a fetal and women's ultrasound clinic in Kovilambakkam, Chennai.

- **Preview:** https://sriscans-preview.netlify.app (hidden from Google)
- **Planned address:** https://sriscans.in

## Pages

| Page | What's on it |
|---|---|
| `index.html` (Home) | Live ultrasound "scan field" hero with the pregnancy week finder, illustrated scan cards, stats, pregnancy scan timeline, a text list of all scans over the scan field, radiologist teaser, common questions |
| `about.html` | Clinic story, accreditations, full radiologist profile |
| `book.html` | Booking steps, WhatsApp booking form (pre-filled from "Book this scan" links), address and directions, what to bring |

Across all pages: two-row header with scan search (press `/`), dropdown menus, a floating nav bar on scroll, and a slide-in menu on phones.

## How the pages are built

The three pages share one header, footer and service list, so they're assembled from pieces in `_src/`:

| In `_src/` | What it is |
|---|---|
| `pages/` | The main content of each page |
| `partials/` | Shared head, header and footer |
| `fragments/` | Sections reused across pages (week finder, timeline, FAQ, doctor, booking form) |
| `services.json` | Service groups, used for the scan list and site-wide search |
| `build.py` | Puts it all together |

After editing anything in `_src/`, rebuild:

```bash
python3 _src/build.py
```

To also make the Google-hidden preview copy used on Netlify:

```bash
python3 _src/build.py --preview ../preview-build
```

## Other files

| File | What it is |
|---|---|
| `styles.css` | Brand colours, type and core components |
| `header.css` | Header, menus, search and mobile drawer |
| `sections.css` | Page sections: hero, cards, stats, banners |
| `app.js` | Week finder, timeline, search, menus, booking, scan-field animation |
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
