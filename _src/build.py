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

# Line illustrations in a scan "fan", used on explore and service cards
FAN = '<path class="fan" d="M80 6 L22 90 Q80 106 138 90 Z"/><path class="fan-arc" d="M45 60 Q80 72 115 60"/><path class="fan-arc" d="M33 76 Q80 90 127 76"/>'
ILLUS = {
    "pregnancy": '<circle class="ln" cx="70" cy="52" r="12"/><path class="ln" d="M81 57 C97 56 104 70 97 79 C90 87 76 84 73 74"/><path class="ln g" d="M64 49 q3 -3 6 0"/>',
    "fertility": '<circle class="ln" cx="66" cy="52" r="10"/><circle class="ln g" cx="90" cy="48" r="7"/><circle class="ln" cx="84" cy="68" r="5"/><circle class="ln g" cx="62" cy="72" r="4"/><circle class="ln" cx="100" cy="64" r="4"/>',
    "women": '<path class="ln" d="M60 44 C60 36 100 36 100 44 C100 57 89 65 80 74 C71 65 60 57 60 44 Z"/><path class="ln g" d="M60 42 C50 38 44 44 40 41"/><path class="ln g" d="M100 42 C110 38 116 44 120 41"/>',
    "doppler": '<path class="ln g" d="M30 70 L44 70 L50 42 L56 66 L66 68 L76 68 L82 40 L88 66 L98 68 L108 68 L114 44 L120 66 L130 68"/><path class="ln faint" d="M30 74 H130"/>',
    "highfreq": '<path class="ln" d="M64 42 C52 46 52 72 66 74 C74 74 76 62 77 56"/><path class="ln" d="M96 42 C108 46 108 72 94 74 C86 74 84 62 83 56"/><path class="ln g" d="M77 58 Q80 62 83 58"/>',
    "general": '<path class="ln" d="M68 42 C54 42 52 64 63 72 C71 78 78 70 74 62 C72 56 79 52 77 47 C76 44 72 42 68 42 Z"/><path class="ln g" d="M96 46 C106 46 110 62 102 70 C96 76 88 70 91 63 C93 58 88 54 90 50 C91 47 93 46 96 46 Z"/>',
}
BOOK_AS = {
    "fertility": "Fertility / follicular study",
    "women": "Pelvic or transvaginal scan",
    "doppler": "Doppler study",
    "highfreq": "Thyroid, neck or breast scan",
    "general": "Ultrasound abdomen",
}


def illus(key):
    return f'<svg class="illus" viewBox="0 0 160 100" aria-hidden="true" focusable="false">{FAN}{ILLUS[key]}</svg>'


def service_cards(services):
    out = []
    for s in services:
        items = "".join(f"<li>{html.escape(i)}</li>" for i in s["items"])
        if s["id"] == "obstetric":
            link = '<a class="text-link" href="#journey">Find your scan by week</a>'
        else:
            q = html.escape(BOOK_AS[s["id"]], quote=True).replace(" ", "+")
            link = f'<a class="text-link" href="book.html?scan={q}">Book this scan</a>'
        out.append(f"""        <article class="svc-card" id="svc-{s['id']}">
          <div class="svc-art">{illus(s['illus'])}</div>
          <div class="svc-body">
            <h3>{html.escape(s['title'])}</h3>
            <p>{html.escape(s['blurb'])}</p>
            <ul>{items}</ul>
            {link}
          </div>
        </article>""")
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
        "{{SERVICE_CARDS}}": service_cards(services),
    }
    for name, meta in PAGES.items():
        body = read(f"pages/{name}.html")
        for k, v in tokens.items():
            body = body.replace(k, v.rstrip("\n"))
        for key in ILLUS:
            body = body.replace(f"{{{{ILLUS:{key}}}}}", illus(key))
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
