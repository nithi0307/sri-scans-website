#!/usr/bin/env python3
"""Build the Sri Scans pages from shared pieces.

    python3 _src/build.py                     # writes index.html, about.html, book.html
    python3 _src/build.py --preview ../preview-build   # also writes a Google-hidden preview copy

Edit the files in _src/ (pages, partials, fragments, services.json), then run this.
"""
import hashlib
import html
import json
import shutil
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent

PAGES = {
    "index": {
        "path": "",
        "title": "Sri Scans | Fetal & women's ultrasound in Kovilambakkam, Chennai",
        "description": "Doctor-led ultrasound clinic in Kovilambakkam, Chennai. NT scan, TIFFA anomaly scan, fetal echocardiography, growth and Doppler scans, 3D/4D and fertility imaging by an FMF (UK) certified radiologist.",
    },
    "about": {
        "path": "about.html",
        "title": "About us | Sri Scans, Kovilambakkam",
        "description": "Sri Scans was founded in 2016 by Dr. T.A. Arivumani and Dr. T. Sripriya. Meet our FMF (UK) certified radiologist and see our accreditations.",
    },
    "privacy": {
        "path": "privacy.html",
        "title": "Privacy policy | Sri Scans",
        "description": "How Sri Scans handles the details you share through its website: what the booking form collects, where it goes, and your rights.",
    },
    "terms": {
        "path": "terms.html",
        "title": "Terms of use | Sri Scans",
        "description": "Terms for using the Sri Scans website, including our medical information disclaimer and PC&PNDT Act notice.",
    },
    "404": {
        "path": "404.html",
        "title": "Page not found | Sri Scans",
        "description": "This page doesn't exist. Go to the Sri Scans home page or book a scan.",
        "noindex": True,
        "base": True,
    },
    "book": {
        "path": "book.html",
        "title": "Book a scan | Sri Scans, Kovilambakkam",
        "description": "Book an ultrasound scan at Sri Scans, Kovilambakkam. Send your request on WhatsApp and we'll confirm a time. Address and directions.",
    },
}

BOOK_AS = {
    "fertility": "Fertility / follicular study",
    "women": "Pelvic or transvaginal scan",
    "doppler": "Doppler study",
    "highfreq": "Thyroid, neck or breast scan",
    "general": "Ultrasound abdomen",
}


def service_list(services):
    out = []
    for s in services:
        items = "".join(f"<li>{html.escape(i)}</li>" for i in s["items"])
        if s["id"] == "obstetric":
            link = '<a class="text-link-light" href="#journey">Find your scan by week</a>'
        else:
            q = html.escape(BOOK_AS[s["id"]], quote=True).replace(" ", "+")
            link = f'<a class="text-link-light" href="book.html?scan={q}">Book this scan</a>'
        out.append(f"""          <div class="svc-row" id="svc-{s['id']}">
            <h3>{html.escape(s['title'])}</h3>
            <ul>{items}</ul>
            {link}
          </div>""")
    return "\n".join(out)


CTA_BAND = """    <section class="cta-band" aria-labelledby="cta-title">
      <div class="wrap cta-inner">
        <div>
          <h2 id="cta-title">Book on WhatsApp</h2>
          <p>Fill in a short form, send it, and we'll reply with a time.</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-light btn-lg" href="book.html">Book a scan</a>
          <a class="btn btn-outline-light btn-lg js-phone-link" href="book.html"><span class="js-phone-text">Call us</span></a>
        </div>
      </div>
    </section>"""


def read(p):
    return (SRC / p).read_text()


def build(out_dir: Path, preview: bool):
    services = json.loads(read("services.json"))
    header, footer, head = read("partials/header.html"), read("partials/footer.html"), read("partials/head.html")
    site_data = f'  <script type="application/json" id="site-services">{json.dumps(services, ensure_ascii=False)}</script>\n'
    tokens = {
        "{{FINDER}}": read("fragments/finder.html"),
        "{{JOURNEY}}": read("fragments/journey.html"),
        "{{FAQ}}": read("fragments/faq.html"),
        "{{CREDS}}": read("fragments/creds.html"),
        "{{DOCTOR}}": read("fragments/doctor.html"),
        "{{BOOK}}": read("fragments/book.html"),
        "{{CTA_BAND}}": CTA_BAND,
        "{{SERVICE_LIST}}": service_list(services),
    }
    for name, meta in PAGES.items():
        body = read(f"pages/{name}.html")
        for k, v in tokens.items():
            body = body.replace(k, v.rstrip("\n"))
        page = head + header + body + "\n" + footer.replace("  <script src=\"app.js\"", site_data + "  <script src=\"app.js\"")
        current = {"home": name == "index", "about": name == "about", "book": name == "book", "visit": False,
                   "privacy": name == "privacy", "terms": name == "terms"}
        for k, on in current.items():
            page = page.replace(f"{{{{AC_{k}}}}}", ' aria-current="page"' if on else "")
        page = (page.replace("{{TITLE}}", html.escape(meta["title"]))
                    .replace("{{DESCRIPTION}}", html.escape(meta["description"]))
                    .replace("{{PATH}}", meta["path"])
                    .replace("{{PAGE}}", name)
                    .replace("{{ROBOTS}}", '  <meta name="robots" content="noindex, nofollow">\n' if preview or meta.get("noindex") else "")
                    # the 404 page can be served at any path, so its relative links need a fixed base
                    .replace("{{BASE}}", '  <base href="/">\n' if meta.get("base") else ""))
        if preview:
            page = page.replace(f'  <link rel="canonical" href="https://sriscans.in/{meta["path"]}">\n', "")
        assert "{{" not in page, f"unfilled token in {name}: {page[page.index('{{'):page.index('{{') + 40]}"
        # stamp styles and script so browsers never mix old and new versions
        for f in ("styles.css", "header.css", "sections.css", "app.js"):
            page = page.replace(f'"{f}"', f'"{f}?v={hashlib.sha1((ROOT / f).read_bytes()).hexdigest()[:8]}"')
        (out_dir / f"{name}.html").write_text(page)
    print(f"built {', '.join(f'{n}.html' for n in PAGES)} -> {out_dir}")


def build_preview(dest: Path):
    if dest.exists():
        shutil.rmtree(dest)
    keep = ["app.js", "styles.css", "header.css", "sections.css", "_headers", "assets"]
    dest.mkdir(parents=True)
    for k in keep:
        src = ROOT / k
        (shutil.copytree if src.is_dir() else shutil.copy2)(src, dest / k)
    (dest / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    build(dest, preview=True)


if __name__ == "__main__":
    build(ROOT, preview=False)
    if "--preview" in sys.argv:
        build_preview((Path.cwd() / sys.argv[sys.argv.index("--preview") + 1]).resolve())
