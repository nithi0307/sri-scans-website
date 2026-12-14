# Putting the Sri Scans website on sriscans.in

About 30 minutes of work and roughly ₹800–1,500 a year (the domain only). Hosting is free. The website files already point to `https://sriscans.in`.

## 1. Buy sriscans.in

1. Go to a registrar that sells `.in` names: GoDaddy India, Hostinger, BigRock or Namecheap.
2. Search for **sriscans.in**.
   - **If it's available:** buy it for 1–3 years.
   - **If it's taken:** stop and tell Claude which name you picked instead, so the website files can be updated to match.
3. At checkout:
   - Buy **only the domain**. Untick hosting, email, website builder and SSL add-ons. Netlify gives you free hosting and the padlock.
   - Turn **auto-renew on**, so the clinic never loses the name.
   - Privacy protection is optional. It hides your contact details from public domain lookups.

## 2. Put the site online (free, with Netlify)

1. Go to **netlify.com** and sign up for a free account.
2. Click **Add new site → Deploy manually**.
3. Drag the **`sri-scans-website` folder** onto the page. Drag the folder itself, not the files inside it.
4. In a few seconds you get a working link like `sri-scans-1234.netlify.app`. Open it to check the site.
5. Optional: **Site configuration → Change site name** → `sriscans`, so the temporary link becomes `sriscans.netlify.app`.

## 3. Connect sriscans.in

1. In Netlify, open the site → **Domain management → Add a domain** → type `sriscans.in` → **Verify** → **Add domain**.
   - Netlify asks whether to also add `www.sriscans.in`: say yes. Visitors who type `www` will land on `sriscans.in`.
2. Log in to the registrar from step 1 → your domain → **DNS / Manage DNS**. Add these two records:

| Type | Name / Host | Value | TTL |
|---|---|---|---|
| A | `@` | `75.2.60.5` | default |
| CNAME | `www` | `sriscans.netlify.app` (your Netlify site name) | default |

   - If Netlify's screen shows different values, use Netlify's.
   - Delete any existing **A record on `@`** or **CNAME on `www`** that points elsewhere, such as the registrar's "parked" or "coming soon" page.
3. Wait. `sriscans.in` usually starts working within an hour, and occasionally takes up to 24 hours.
4. Netlify then issues the free **HTTPS certificate** (the padlock) by itself. Check **Domain management → HTTPS**. If it says "waiting on DNS", give it a little longer.

## 4. Tell Google

- **Google Business Profile** (business.google.com): set the website to `https://sriscans.in`.
- **Google Search Console** (search.google.com/search-console):
  1. Add property → **Domain** → `sriscans.in`.
  2. Google gives you a **TXT record**. Add it in the same DNS settings as step 3, with Name `@`.
  3. Once verified, open **Sitemaps** and submit `https://sriscans.in/sitemap.xml`.

## Before uploading: phone and WhatsApp

Open `app.js` and fill in the two lines at the top:

```js
const CLINIC = {
  phone: "+91 98XXX XXXXX",   // shown on the site, used for Call buttons
  whatsapp: "9198XXXXXXXX",   // country code + number, digits only
};
```

Until these are filled in, the Call and WhatsApp buttons take visitors to the booking form instead.

## Updating the site later

Netlify → your site → **Deploys** → drag the updated `sri-scans-website` folder onto the page. The new version replaces the old one in seconds, at the same address.
