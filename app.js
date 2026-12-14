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

/* Week finder */
const range = $("#week-range");
const weekNum = $("#week-num");
const tri = $("#finder-tri");
const dueNow = $("#due-now");
const dueNext = $("#due-next");
const timeline = $("#timeline");

function trimester(w) {
  if (w <= 13) return "First trimester";
  if (w <= 27) return "Second trimester";
  return "Third trimester";
}

function inWindow(scan, w) {
  if (scan.dots) return scan.dots.includes(w);
  return w >= Math.floor(scan.s) && w <= Math.floor(scan.e);
}

function render(w) {
  weekNum.textContent = w;
  tri.textContent = trimester(w);
  range.style.setProperty("--pct", `${((w - range.min) / (range.max - range.min)) * 100}%`);
  range.setAttribute("aria-valuetext", `${w} weeks, ${trimester(w).toLowerCase()}`);
  timeline.style.setProperty("--w", w);

  const now = SCANS.filter((s) => inWindow(s, w));
  const primary = now.find((s) => s.routine);
  const others = now.filter((s) => s !== primary);
  const next = SCANS.find((s) => s.routine && Math.floor(s.s) > w);
  const advisedLine = others.length
    ? `<p class="due-more">${primary ? "Also in this window" : "In this window"}, if advised: ${others.map((o) => o.name).join(", ")}</p>`
    : "";

  if (primary) {
    dueNow.className = "due";
    dueNow.innerHTML = `
      <p class="due-label">Due around now</p>
      <h3>${primary.name}</h3>
      <p class="due-window">${primary.win}</p>
      <p class="due-purpose">${primary.purpose}</p>
      ${advisedLine}
      <a class="btn due-book" href="#book" data-scan="${primary.book || primary.name}">Book this scan</a>`;
  } else if (next) {
    dueNow.className = "due due-empty";
    dueNow.innerHTML = `
      <p class="due-label">No routine scan due this week. Your next one:</p>
      <h3>${next.name}</h3>
      <p class="due-window">${next.win}</p>
      ${advisedLine}
      <a class="btn due-book" href="#book" data-scan="${next.book || next.name}">Book it ahead</a>`;
  } else {
    dueNow.className = "due due-empty";
    dueNow.innerHTML = `
      <p class="due-label">Your routine scans are complete</p>
      <h3>Talk to us if your doctor advises another scan.</h3>
      ${advisedLine}
      <a class="btn due-book" href="#book">Ask about a scan</a>`;
  }

  if (next && primary) {
    dueNext.hidden = false;
    dueNext.innerHTML = `<span class="next-label">Next</span><strong>${next.name}</strong><span class="win">${next.win}</span>`;
  } else {
    dueNext.hidden = true;
  }

  $$(".tl-item").forEach((li) => {
    const scan = SCANS.find((s) => s.id === li.dataset.id);
    li.classList.toggle("is-now", inWindow(scan, w));
    li.classList.toggle("is-next", !!next && scan === next && !inWindow(scan, w));
  });
}

range.addEventListener("input", () => render(Number(range.value)));
render(Number(range.value));

/* "Book this scan" pre-selects the scan in the form */
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-scan]");
  if (!link || !link.dataset.scan) return;
  const select = $("#f-scan");
  const match = [...select.options].find((o) => o.text === link.dataset.scan);
  if (match) select.value = match.value || match.text;
  const weeks = $("#f-weeks");
  if (!weeks.value) weeks.value = range.value;
});

/* Booking form: validates, then opens WhatsApp with a prefilled message */
(function bookingForm() {
  const form = $("#book-form");
  const summary = $("#error-summary");
  const status = $("#form-status");
  const date = $("#f-date");
  date.min = new Date().toISOString().slice(0, 10);

  const rules = {
    "f-name": (v) => (v.trim().length < 2 ? "Enter your name" : ""),
    "f-phone": (v) => (v.replace(/\D/g, "").replace(/^91/, "").length !== 10 ? "Enter a 10-digit mobile number, for example 98400 12345" : ""),
    "f-scan": (v) => (!v ? "Choose the scan you need, or pick “Not sure, need advice”" : ""),
  };

  function check(id) {
    const input = document.getElementById(id);
    const msg = rules[id](input.value);
    const err = document.getElementById(`${id}-err`);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    err.textContent = msg;
    err.hidden = !msg;
    return msg;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => { if (input.value) check(id); });
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") check(id); });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const errors = Object.keys(rules).map((id) => [id, check(id)]).filter(([, m]) => m);
    if (errors.length) {
      summary.hidden = false;
      $("ul", summary).innerHTML = errors.map(([id, m]) => `<li><a href="#${id}">${m}</a></li>`).join("");
      summary.focus();
      status.textContent = "";
      return;
    }
    summary.hidden = true;

    const d = Object.fromEntries(new FormData(form));
    const lines = [
      "Hello Sri Scans, I'd like to book a scan.",
      `Name: ${d.name.trim()}`,
      `Mobile: ${d.phone.trim()}`,
      `Scan: ${d.scan}`,
      d.weeks ? `Weeks pregnant: ${d.weeks}` : "",
      d.date ? `Preferred date: ${new Date(d.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}` : "",
      d.notes.trim() ? `Notes: ${d.notes.trim()}` : "",
    ].filter(Boolean);

    if (!CLINIC.whatsapp) {
      status.textContent = CLINIC.phone
        ? `Online booking opens soon. Please call us on ${CLINIC.phone} to book.`
        : "Online booking opens soon. Please visit us at the clinic to book.";
      return;
    }
    // Pop-up windows can be blocked, so hand over a real link to tap
    const url = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    status.innerHTML = 'Your request is ready. Open WhatsApp and press send to reach us.<br><a class="btn btn-whatsapp" target="_blank" rel="noopener"></a>';
    const link = $("a", status);
    link.href = url;
    link.textContent = "Open WhatsApp";
    link.focus();
  });

  summary.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    document.querySelector(a.getAttribute("href")).focus();
  });
})();

