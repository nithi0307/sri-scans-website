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

/* Service groups, written into every page by the build (from _src/services.json) */
const SERVICES = (() => { try { return JSON.parse($("#site-services").textContent); } catch { return []; } })();

/* Contact links. Until the numbers are filled in, call and WhatsApp
   buttons lead to the booking form instead of dialling a blank number. */
(function applyContact() {
  const digits = CLINIC.phone.replace(/[^\d+]/g, "");
  // Links point to the booking page in the HTML; real numbers are switched in here.
  $$(".js-phone-link").forEach((a) => {
    if (digits) a.href = `tel:${digits}`;
  });
  $$(".js-phone-text").forEach((el) => {
    if (CLINIC.phone) el.textContent = CLINIC.phone;
  });
  $$(".js-wa-link").forEach((a) => {
    if (!CLINIC.whatsapp) return;
    a.href = `https://wa.me/${CLINIC.whatsapp}`;
    a.target = "_blank";
    a.rel = "noopener";
  });
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();

/* Which page are we on? Each feature below runs only where its section exists. */
const PAGE = document.body.dataset.page || "index";

/* Scan chart (home): one row per scan */
const list = $("#tl-list");
if (list) list.innerHTML = SCANS.map((scan) => `
  <tr class="tl-item" id="scan-${scan.id}" data-id="${scan.id}">
    <td><span class="tl-name">${scan.name}</span><span class="tl-tag">${scan.routine ? "For all mothers" : "If your doctor advises"}</span></td>
    <td>${scan.win}</td>
    <td>${scan.purpose}</td>
  </tr>`).join("");

/* Week finder */
const range = $("#week-range");
const weekNum = $("#week-num");
const dueNow = $("#due-now");
const dueNext = $("#due-next");
const ruler = $("#ruler");

/* Draw the ruler: a tick per week, and the five scans for all mothers */
if (ruler) {
  const LABELS = { dating: "Dating", nt: "NT", tiffa: "TIFFA", growth: "Growth", bpp: "Biophysical" };
  const ticks = Array.from({ length: 36 }, (_, i) => i + 5).map((t) =>
    `<span class="ruler-tick${t % 5 === 0 ? " big" : ""}" style="--t:${t}">${t % 5 === 0 ? `<b>${t}</b>` : ""}</span>`);
  const wins = SCANS.filter((s) => LABELS[s.id]).map((s) =>
    `<span class="ruler-win${s.id === "bpp" ? " last" : ""}" data-id="${s.id}" style="--s:${s.s};--e:${s.e}"><span>${LABELS[s.id]}</span></span>`);
  $("#ruler-scale").innerHTML = wins.join("") + ticks.join("");
}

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
  if (!range) return;
  weekNum.textContent = w;
  range.setAttribute("aria-valuetext", `${w} weeks, ${trimester(w).toLowerCase()}`);
  ruler.style.setProperty("--w", w);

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
      <p class="due-label">Due around week ${w}</p>
      <h3>${primary.name}</h3>
      <p class="due-window">${primary.win}</p>
      <p class="due-purpose">${primary.purpose}</p>
      ${advisedLine}
      <a class="btn btn-white" href="${bookUrl(primary, w)}">Book this scan</a>`;
  } else if (next) {
    dueNow.className = "due due-empty";
    dueNow.innerHTML = `
      <p class="due-label">Nothing due in week ${w}. Your next scan is the</p>
      <h3>${next.name}</h3>
      <p class="due-window">${next.win}</p>
      ${advisedLine}
      <a class="btn btn-white" href="${bookUrl(next, w)}">Book it ahead</a>`;
  } else {
    dueNow.className = "due due-empty";
    dueNow.innerHTML = `
      <p class="due-label">No more routine scans</p>
      <h3>Talk to us if your doctor advises another scan.</h3>
      ${advisedLine}
      <a class="btn btn-white" href="book.html?scan=Not+sure%2C+need+advice&weeks=${w}">Ask about a scan</a>`;
  }

  if (next && primary) {
    dueNext.hidden = false;
    dueNext.innerHTML = `<span class="next-label">After that</span><strong>${next.name}</strong><span class="win">${next.win}</span>`;
  } else {
    dueNext.hidden = true;
  }

  $$(".tl-item").forEach((li) => {
    const scan = SCANS.find((s) => s.id === li.dataset.id);
    li.classList.toggle("is-now", inWindow(scan, w));
    $(".tl-tag", li).dataset.week = w;
  });
  $$(".ruler-win").forEach((el) => el.classList.toggle("is-on", inWindow(SCANS.find((s) => s.id === el.dataset.id), w)));
}

function bookUrl(scan, w) {
  const name = scan.book || (scan.id === "nipt" ? "NIPT" : scan.name);
  return `book.html?${new URLSearchParams({ scan: name, weeks: w })}`;
}

if (range) {
  range.addEventListener("input", () => render(Number(range.value)));
  render(Number(range.value));
}

/* Booking page: fill in the scan and week passed from "Book this scan" links */
(function prefillBooking() {
  const select = $("#f-scan");
  if (!select) return;
  const params = new URLSearchParams(location.search);
  const scan = params.get("scan");
  const weeks = params.get("weeks");
  if (scan) {
    const match = [...select.options].find((o) => o.text === scan);
    if (match) select.value = match.value || match.text;
  }
  if (weeks && /^\d{1,2}$/.test(weeks)) $("#f-weeks").value = weeks;
})();

/* Booking form: validates, then opens WhatsApp with a prefilled message */
(function bookingForm() {
  const form = $("#book-form");
  if (!form) return;
  const summary = $("#error-summary");
  const status = $("#form-status");
  const date = $("#f-date");
  const today = new Date();
  date.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const rules = {
    "f-name": (v) => (v.trim().length < 2 ? "Enter your name" : ""),
    "f-phone": (v) => (v.replace(/\D/g, "").replace(/^91/, "").length !== 10 ? "Enter a 10-digit mobile number, for example 98400 12345" : ""),
    "f-scan": (v) => (!v ? "Choose the scan you need, or pick “Not sure, need advice”" : ""),
    // optional, but if given it must be a sensible whole number of weeks
    "f-weeks": (v) => (v && !(/^\d{1,2}$/.test(v.trim()) && +v >= 4 && +v <= 42) ? "Enter weeks as a number from 4 to 42, or leave it empty" : ""),
    // optional, but not in the past
    "f-date": (v) => (v && v < date.min ? "Choose today or a later date" : ""),
    "f-consent": (v) => (!v ? "Tick this box so we can contact you about your booking" : ""),
  };

  function check(id) {
    const input = document.getElementById(id);
    const msg = rules[id](input.type === "checkbox" ? (input.checked ? "yes" : "") : input.value);
    const err = document.getElementById(`${id}-err`);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    err.textContent = msg;
    err.hidden = !msg;
    return msg;
  }

  Object.keys(rules).forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("blur", () => { if (input.value && input.type !== "checkbox") check(id); });
    input.addEventListener(input.type === "checkbox" ? "change" : "input", () => { if (input.getAttribute("aria-invalid") === "true") check(id); });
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

    if (!CLINIC.whatsapp) {
      status.textContent = CLINIC.phone
        ? `Online booking opens soon. Please call us on ${CLINIC.phone} to book.`
        : "Online booking opens soon. Please visit us at the clinic to book.";
      return;
    }

    const { message, ref } = bookingMessage(Object.fromEntries(new FormData(form)));
    const url = `https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(message)}`;

    // Open WhatsApp straight from the tap. If the browser blocks it,
    // the button below does the same thing.
    const win = window.open(url, "_blank");
    if (win) win.opener = null;

    status.innerHTML = win
      ? `WhatsApp opened with your request (ref <strong></strong>). Press <b>Send</b> there to reach us.<br><a class="btn btn-ghost" target="_blank" rel="noopener">Didn't open? Open WhatsApp</a>`
      : `Your request is ready (ref <strong></strong>). Open WhatsApp and press <b>Send</b> to reach us.<br><a class="btn btn-whatsapp" target="_blank" rel="noopener">Open WhatsApp</a>`;
    $("strong", status).textContent = ref;
    const link = $("a", status);
    link.href = url;
    if (!win) link.focus();
  });

  /* The WhatsApp message the clinic receives. *text* is bold in WhatsApp. */
  function bookingMessage(d) {
    const now = new Date();
    const ref = `SS-${String(now.getDate()).padStart(2, "0")}${String(now.getMonth() + 1).padStart(2, "0")}-${Math.floor(100 + Math.random() * 900)}`;
    const scan = SCANS.find((s) => s.name === d.scan || s.book === d.scan || s.name.startsWith(`${d.scan} `));
    let date = "";
    if (d.date) {
      const [y, m, day] = d.date.split("-").map(Number); // parse as a local date, not UTC
      date = new Date(y, m - 1, day).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
    }
    // null = optional field left empty (dropped); "" = intentional blank line
    const lines = [
      "Hello Sri Scans, I'd like to book a scan.",
      "",
      `*Scan:* ${d.scan}`,
      scan ? `*Usual window:* ${scan.win}` : null,
      `*Name:* ${d.name.trim()}`,
      `*Mobile:* ${d.phone.trim()}`,
      d.weeks ? `*Weeks pregnant:* ${d.weeks}` : null,
      date ? `*Preferred date:* ${date}` : null,
      d.notes.trim() ? `*Notes:* ${d.notes.trim().slice(0, 500)}` : null,
      "",
      `Ref: ${ref}`,
    ].filter((line) => line !== null);
    return { message: lines.join("\n"), ref };
  }

  summary.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    e.preventDefault();
    document.querySelector(a.getAttribute("href")).focus();
  });
})();

/* ------------------------------------------------------------------
   Header: dropdowns, scan search, scroll-spy, drawer
   ------------------------------------------------------------------ */
const desktop = window.matchMedia("(min-width: 961px)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Fill scan lists in the mega menu and mobile drawer from SCANS */
(function fillScanMenus() {
  const shortWin = (s) => s.dots ? "28, 32, 36 wk" : s.id === "bpp" ? "36 wk" : s.open ? `${s.s}+ wk` : `${s.s}–${Math.floor(s.e) === 13 ? "13+6" : s.e} wk`;
  $$(".drop-scans").forEach((ul) => {
    const routine = ul.dataset.routine === "true";
    ul.innerHTML = SCANS.filter((s) => s.routine === routine)
      .map((s) => `<li><a href="index.html#scan-${s.id}" data-goto-scan="${s.id}">${s.name}<span class="wk">${shortWin(s)}</span></a></li>`).join("");
  });
  $(".drawer-scans").innerHTML = SCANS
    .map((s) => `<li><a href="index.html#scan-${s.id}" data-goto-scan="${s.id}">${s.name}<span class="wk">${shortWin(s)}</span></a></li>`).join("");
})();

/* Jump to a scan: move the week finder to it, scroll to its timeline row, flash it */
function flash(el) {
  if (!el) return;
  el.classList.remove("is-flash"); void el.offsetWidth; el.classList.add("is-flash");
  setTimeout(() => el.classList.remove("is-flash"), 1500);
}
function goToScan(id) {
  const scan = SCANS.find((s) => s.id === id);
  if (!scan) return;
  if (!range || !list) { location.href = `index.html#scan-${id}`; return; }  // timeline lives on the home page
  range.value = Math.min(40, Math.max(5, Math.ceil(scan.dots ? scan.dots[0] : scan.s)));
  render(Number(range.value));
  const row = document.getElementById(`scan-${id}`);
  row.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  history.replaceState(null, "", `#scan-${id}`);
  flash(row);
}
/* Go to "page.html#section": scroll if it's on this page, otherwise open that page */
function goToTarget(target) {
  const [file, frag = ""] = target.split("#");
  const onThisPage = !file || file === `${PAGE}.html`;
  const el = frag && onThisPage ? document.getElementById(frag) : null;
  if (!el) { location.href = target; return; }
  const smooth = reducedMotion.matches ? "auto" : "smooth";
  el.scrollIntoView({ behavior: smooth, block: "start" });
  if (el.matches(".svc")) flash(el);
  history.replaceState(null, "", `#${frag}`);
}

/* Dropdowns: hover on desktop pointers, click/tap and keyboard everywhere */
(function dropdowns() {
  const items = $$(".has-drop");
  const closeAll = (except) => items.forEach((li) => {
    if (li === except) return;
    li.classList.remove("is-open");
    $(".menu-link", li).setAttribute("aria-expanded", "false");
  });
  const open = (li) => { closeAll(li); li.classList.add("is-open"); $(".menu-link", li).setAttribute("aria-expanded", "true"); };

  items.forEach((li) => {
    const btn = $(".menu-link", li);
    let timer;
    btn.addEventListener("click", () => (li.classList.contains("is-open") ? closeAll() : open(li)));
    li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { clearTimeout(timer); open(li); } });
    li.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") timer = setTimeout(() => closeAll(), 180); });
    li.addEventListener("focusout", (e) => { if (!li.contains(e.relatedTarget)) closeAll(); });
    li.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && li.classList.contains("is-open")) { closeAll(); btn.focus(); }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!li.classList.contains("is-open")) open(li);
        const links = $$(".drop a", li); const i = links.indexOf(document.activeElement);
        (links[i + 1] || links[0]).focus();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const links = $$(".drop a", li); const i = links.indexOf(document.activeElement);
        (i > 0 ? links[i - 1] : btn).focus();
      }
    });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".has-drop")) closeAll(); });
  $$(".drop a").forEach((a) => a.addEventListener("click", () => closeAll()));
})();

/* Menu and drawer links to scans and service groups */
document.addEventListener("click", (e) => {
  const scanLink = e.target.closest("[data-goto-scan]");
  if (scanLink && list) { e.preventDefault(); closeDrawer(); goToScan(scanLink.dataset.gotoScan); return; }
  const svcLink = e.target.closest('a[href*="#svc-"]');
  if (svcLink && $("#services")) { e.preventDefault(); closeDrawer(); goToTarget(`#${svcLink.getAttribute("href").split("#")[1]}`); }
});

/* Search: scans, services and pages, with keyboard support */
(function search() {
  const wrap = $("#search");
  const input = $("#search-input");
  const list = $("#search-results");
  const toggle = $(".search-toggle");

  const index = [
    ...SCANS.map((s) => ({ name: s.name, kind: s.routine ? "Pregnancy scan, for all mothers" : "Pregnancy scan, if advised", meta: s.dots ? "28, 32, 36 wk" : s.win.replace(/ weeks?/g, " wk").replace("11 wk to 13 wk 6 days", "11–13+6 wk").replace(/(\d+) to (\d+)/, "$1–$2").replace(/^At (the end of )?/, "").replace("From 10 to 11 wk onwards", "10+ wk"), terms: `${s.name} ${s.tags}`, run: () => goToScan(s.id) })),
    ...SERVICES.flatMap((svc) => {
      const go = () => goToTarget(`index.html#svc-${svc.id}`);
      return [
        { name: svc.title, kind: "Service group", terms: `${svc.title} ${svc.blurb}`, run: go },
        ...svc.items.map((item) => ({ name: item, kind: svc.title, terms: `${item} ${svc.title}`, run: go })),
      ];
    }),
    { name: "Dr. Sripriya T, our radiologist", kind: "About us", terms: "doctor radiologist sripriya fmf qualifications", run: () => goToTarget("about.html#doctor") },
    { name: "About Sri Scans", kind: "About us", terms: "about story founders clinic history", run: () => goToTarget("about.html") },
    { name: "Book a scan", kind: "Appointments", terms: "book appointment slot booking", run: () => goToTarget("book.html") },
    { name: "Address and directions", kind: "Visit us", terms: "address location map directions kovilambakkam madipakkam medavakkam", run: () => goToTarget("book.html#visit") },
    { name: "Common questions", kind: "Help", terms: "faq questions help", run: () => goToTarget("index.html#questions") },
  ];

  let results = [];
  let active = -1;
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const highlight = (name, q) => {
    const i = name.toLowerCase().indexOf(q);
    return i < 0 ? esc(name) : `${esc(name.slice(0, i))}<mark>${esc(name.slice(i, i + q.length))}</mark>${esc(name.slice(i + q.length))}`;
  };

  function score(item, q) {
    const n = item.name.toLowerCase();
    const t = item.terms.toLowerCase();
    if (n.startsWith(q)) return 3;
    if (n.split(/[\s/(]+/).some((w) => w.startsWith(q))) return 2;
    if (t.includes(q)) return 1;
    return 0;
  }

  function show() {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      results = SCANS.filter((s) => s.routine).map((s) => index.find((i) => i.name === s.name));
    } else {
      const seen = new Set();
      results = index.map((item) => [item, score(item, q)]).filter(([, sc]) => sc > 0)
        .sort((a, b) => b[1] - a[1]).map(([item]) => item)
        .filter((item) => !seen.has(item.name) && seen.add(item.name)).slice(0, 8);
    }
    active = -1;
    input.removeAttribute("aria-activedescendant");
    list.innerHTML = results.length
      ? results.map((r, i) => `<li role="option" id="res-${i}" aria-selected="false"><span><span class="res-name">${highlight(r.name, q)}</span><span class="res-kind">${esc(r.kind)}</span></span>${r.meta ? `<span class="res-meta">${esc(r.meta)}</span>` : ""}</li>`).join("")
      : `<li class="search-empty" role="presentation">No scan matches “${esc(input.value.trim())}”. <a href="book.html" data-close-search>Ask us on the booking form</a> and we'll guide you.</li>`;
    if (!q) list.insertAdjacentHTML("afterbegin", '<li class="search-empty" role="presentation">Routine pregnancy scans</li>');
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  function hide() { list.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); }
  function setActive(i) {
    const opts = $$('[role="option"]', list);
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach((o, j) => o.setAttribute("aria-selected", String(j === active)));
    input.setAttribute("aria-activedescendant", opts[active].id);
    opts[active].scrollIntoView({ block: "nearest" });
  }
  function choose(i) {
    const r = results[i];
    if (!r) return;
    hide(); input.value = ""; input.blur();
    wrap.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false");
    r.run();
  }

  input.addEventListener("focus", show);
  input.addEventListener("input", show);
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) show(); setActive(active + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (e.key === "Enter") { e.preventDefault(); choose(active >= 0 ? active : 0); }
    else if (e.key === "Escape") { if (input.value) { input.value = ""; show(); } else { hide(); input.blur(); } }
  });
  list.addEventListener("pointerdown", (e) => {
    const opt = e.target.closest('[role="option"]');
    if (opt) { e.preventDefault(); choose(Number(opt.id.split("-")[1])); }
    if (e.target.closest("[data-close-search]")) { e.preventDefault(); hide(); goToTarget("book.html"); }
  });
  input.addEventListener("blur", () => setTimeout(hide, 120));

  /* "/" focuses search, like many reference sites */
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.target.closest("input, textarea, select") && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      if (!desktop.matches) { wrap.classList.add("is-open"); toggle.setAttribute("aria-expanded", "true"); }
      input.focus();
    }
  });

  toggle.addEventListener("click", () => {
    const open = wrap.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus(); else hide();
  });
})();

/* Mobile drawer */
const drawer = $("#drawer");
const navToggle = $(".nav-toggle");
function openDrawer() {
  drawer.hidden = false;
  navToggle.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  $("[data-close].icon-btn", drawer).focus();
}
function closeDrawer() {
  if (drawer.hidden) return;
  drawer.hidden = true;
  navToggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
  navToggle.focus({ preventScroll: true });
}
navToggle.addEventListener("click", openDrawer);
drawer.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) closeDrawer();
  else if (e.target.closest("a")) closeDrawer();
});
drawer.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDrawer();
  if (e.key === "Tab") {  // keep focus inside the open drawer
    const f = $$("a, button, summary", drawer).filter((el) => el.offsetParent !== null);
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
desktop.addEventListener("change", (e) => { if (e.matches) closeDrawer(); });

/* Scroll-spy (home): highlight Pregnancy scans / Services while their sections are in view */
(function scrollSpy() {
  const links = $$(".menu-link[data-spy]");
  const sections = ["journey", "services"].map((id) => document.getElementById(id)).filter(Boolean);
  if (!links.length || !sections.length) return;
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.dataset.spy === en.target.id));
      else links.forEach((l) => { if (l.dataset.spy === en.target.id) l.classList.remove("is-active"); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));
})();

/* Arriving from another page at index.html#scan-… or #svc-… */
(function arrive() {
  const id = location.hash.slice(1);
  if (!id) return;
  if (id.startsWith("scan-") && list) requestAnimationFrame(() => goToScan(id.slice(5)));
  else if (id.startsWith("svc-") && $("#services")) setTimeout(() => goToTarget(`#${id}`), 150);
})();
