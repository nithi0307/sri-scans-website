/* ------------------------------------------------------------------
   Sri Scans — site settings
   Fill in the clinic's real numbers here; every call / WhatsApp link
   on the page updates from these two values.
   ------------------------------------------------------------------ */
const CLINIC = {
  phone: "",      // e.g. "+91 98XXX XXXXX"  (shown on the page and used for tel: links)
  whatsapp: "",   // e.g. "9198XXXXXXXX"     (country code + number, digits only)
};

/* Pregnancy scan windows, from the Sri Scans scan indication chart.
   s / e = start and end week. routine = recommended for all mothers. */
const SCANS = [
  { id: "dating", tags: "early pregnancy viability first scan", name: "Dating scan", s: 6, e: 8, win: "6 to 8 weeks", routine: true,
    purpose: "Confirms where the pregnancy is, dates it and checks that it is viable." },
  { id: "nipt", tags: "nipt cell free dna blood test", name: "NIPT (blood test)", s: 10, e: 20, open: true, win: "From 10 to 11 weeks onwards", routine: false,
    purpose: "For an intermediate-risk screening result, or an unossified nasal bone seen in the second trimester." },
  { id: "nt", tags: "nt nuchal translucency double marker first trimester screening fts down syndrome trisomy", name: "NT scan with double marker", s: 11, e: 13.86, win: "11 weeks to 13 weeks 6 days", routine: true, book: "NT scan with double marker",
    purpose: "The first trimester combined screening test. Screens for markers of chromosomal conditions such as trisomies." },
  { id: "early", tags: "early anomaly 16 weeks", name: "Early anomaly scan", s: 16, e: 18, win: "16 to 18 weeks", routine: false,
    purpose: "For higher-risk mothers: diabetes, an anomaly in a previous pregnancy, intermediate-risk screening or increased NT." },
  { id: "quad", tags: "quadruple quad marker blood test triple", name: "Quadruple screening with scan", s: 16, e: 18, win: "16 to 18 weeks", routine: false,
    purpose: "Offered to women who missed the first trimester combined screening test." },
  { id: "tiffa", tags: "tiffa anomaly level 2 targeted fetal anatomy 20 weeks", name: "TIFFA / anomaly scan", s: 18, e: 20, win: "18 to 20 weeks", routine: true,
    purpose: "A detailed check of your baby's anatomy, recommended for all pregnant women." },
  { id: "echo", tags: "fetal echo heart echocardiography", name: "Fetal echocardiography", s: 20, e: 24, win: "20 to 24 weeks", routine: false,
    purpose: "A detailed heart scan for higher-risk mothers, such as those with diabetes or a heart anomaly in a previous baby." },
  { id: "growth", tags: "growth third trimester 3d 4d", name: "Growth scan", s: 28, e: 32, win: "28 to 32 weeks", routine: true,
    purpose: "Checks how your baby is growing between scans." },
  { id: "doppler", tags: "doppler growth blood flow", name: "Growth scan with Doppler", s: 28, e: 36, dots: [28, 32, 36], win: "At 28, 32 and 36 weeks", routine: false,
    purpose: "Tracks growth for mothers with diabetes, Rh-negative blood type, high blood pressure or kidney disease." },
  { id: "bpp", tags: "bpp biophysical profile 36 weeks well being", name: "Growth scan with biophysical profile", s: 36, e: 40, win: "At the end of 36 weeks", routine: true,
    purpose: "Checks your baby's growth and well-being before delivery." },
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* Contact links. Until the numbers are filled in, call and WhatsApp
   buttons lead to the booking form instead of dialling a blank number. */
(function applyContact() {
  const digits = CLINIC.phone.replace(/[^\d+]/g, "");
  $$(".js-phone-link").forEach((a) => {
    if (digits) a.href = `tel:${digits}`;
    else { a.href = "#book"; a.removeAttribute("target"); }
  });
  $$(".js-phone-text").forEach((el) => {
    if (CLINIC.phone) el.textContent = CLINIC.phone;
  });
  $$(".js-wa-link").forEach((a) => {
    if (CLINIC.whatsapp) a.href = `https://wa.me/${CLINIC.whatsapp}`;
    else { a.href = "#book"; a.removeAttribute("target"); }
  });
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();

/* Timeline */
const list = $("#tl-list");
SCANS.forEach((scan) => {
  const li = document.createElement("li");
  li.className = "tl-item";
  li.dataset.id = scan.id;
  li.id = `scan-${scan.id}`;
  const tag = scan.routine
    ? '<span class="tl-tag">For all mothers</span>'
    : '<span class="tl-tag advised">If advised</span>';
  const marks = scan.dots
    ? scan.dots.map((d) => `<span class="tl-dot" style="--s:${d}"></span>`).join("")
    : `<span class="tl-bar${scan.routine ? "" : " advised"}${scan.open ? " open" : ""}" style="--s:${scan.s};--e:${scan.e}"></span>`;
  li.innerHTML = `
    <div class="tl-info">
      <div class="tl-name">${scan.name} ${tag}</div>
      <div class="tl-win">${scan.win}</div>
      <p class="tl-purpose">${scan.purpose}</p>
    </div>
    <div class="tl-track" aria-hidden="true">${marks}</div>`;
  list.appendChild(li);
});

