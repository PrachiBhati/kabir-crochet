// ---- Settings: edit these ----
// Paste your Google Sheet "Publish to web" CSV link here (see README.md).
// While empty, the page uses the local sample-menu.csv.
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/1-8KJPEoEDWONM4dJ4J7B3I10ZW4_AOTX8pdP20Z37_4/gviz/tq?tqx=out:csv";
// WhatsApp number with country code, digits only (e.g. "919876543210"). Leave empty to hide the button.
const IG_DM = "https://ig.me/m/kabir_crochet";
const WHATSAPP_NUMBER = "";
const CURRENCY = "₹";
const GA_MEASUREMENT_ID = "G-4KGCFRNVMV";
const ANALYTICS_CONSENT_KEY = "kabirCrochetAnalyticsConsent";
// Items listed here show first, in this order; anything else follows in sheet order.
const ITEM_ORDER = [
  "Sweetheart", "Tulip Sling", "Rose Romance", "Retro Granny Sling", "Midnight Bloom",
  "Sunflower Carry", "Sunshine Handmade", "Royal Rose Pearl", "Blue Art Bag", "Floral Tote", "Lavender Daisy",
];
const ITEM_RENAMES = { "Four Styles": "Snowflake Muffler" };
// Items listed here are never shown on the page.
const HIDDEN_ITEMS = ["Valentine Heart"];
// --------------------------------

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some(v => v.trim())) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some(v => v.trim())) rows.push(row);
  return rows;
}

function toItems(rows) {
  const [head, ...body] = rows;
  const keys = head.map(h => h.trim().toLowerCase());
  return body.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] || "").trim()])))
    .filter(it => it.item);
}

function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  kids.forEach(k => e.append(k));
  return e;
}

function formatPrice(p) {
  if (!p) return "Ask for price";
  return /^[\d.,]+$/.test(p) ? CURRENCY + p : p;
}

// The Photo cell can hold a folder name from images/manifest.json (all its photos),
// or comma-separated image paths/URLs.
let MANIFEST = {};
function photosFor(value) {
  const all = (value || "").split(",").map(s => s.trim()).filter(Boolean)
    .flatMap(v => MANIFEST[v] || [v]);
  return [...new Set(all)];
}

// Full-screen viewer: arrows, keyboard, swipe, click outside to close.
let lb;
function openLightbox(photos, start, title) {
  let i = start;
  if (!lb) {
    const img = el("img", { alt: "" });
    const cap = el("div", { className: "lb-cap" });
    const btn = (cls, text, label) => el("button", { className: cls, textContent: text, ariaLabel: label });
    lb = el("div", { className: "lightbox", hidden: true },
      btn("lb-close", "×", "Close"), btn("lb-prev", "‹", "Previous"), img, btn("lb-next", "›", "Next"), cap);
    document.body.append(lb);
    lb.img = img; lb.cap = cap;
  }
  const show = () => {
    lb.img.src = photos[i];
    lb.cap.textContent = title + (photos.length > 1 ? "  ·  " + (i + 1) + "/" + photos.length : "");
    lb.classList.toggle("single", photos.length < 2);
  };
  const step = d => { i = (i + d + photos.length) % photos.length; show(); };
  const close = () => { lb.hidden = true; document.body.classList.remove("noscroll"); document.onkeydown = null; };
  lb.onclick = e => {
    if (e.target.classList.contains("lb-prev")) step(-1);
    else if (e.target.classList.contains("lb-next")) step(1);
    else if (e.target !== lb.img) close();
  };
  let x0 = null;
  lb.ontouchstart = e => { x0 = e.touches[0].clientX; };
  lb.ontouchend = e => {
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };
  document.onkeydown = e => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "ArrowRight") step(1);
  };
  show();
  lb.hidden = false;
  document.body.classList.add("noscroll");
}

function toast(text) {
  let t = document.getElementById("toast");
  if (!t) { t = el("div", { id: "toast" }); document.body.append(t); }
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toast.h);
  toast.h = setTimeout(() => t.classList.remove("show"), 3500);
}

function startAnalytics() {
  if (typeof window.gtag === "function") return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID);
  const tag = el("script", {
    async: true,
    src: "https://www.googletagmanager.com/gtag/js?id=" + GA_MEASUREMENT_ID
  });
  document.head.append(tag);
}

function setupAnalyticsConsent() {
  const banner = document.getElementById("analyticsConsent");
  const save = choice => {
    try {
      localStorage.setItem(ANALYTICS_CONSENT_KEY, choice);
    } catch (err) {
      console.error("Could not save the analytics preference.", err);
      toast("Your choice applies for this visit, but may be asked again next time.");
    }
    banner.hidden = true;
    if (choice === "accepted") startAnalytics();
  };

  let choice = null;
  try {
    choice = localStorage.getItem(ANALYTICS_CONSENT_KEY);
  } catch (err) {
    console.error("Could not read the analytics preference.", err);
  }

  if (choice === "accepted") startAnalytics();
  else if (choice !== "rejected") banner.hidden = false;

  document.getElementById("acceptAnalytics").addEventListener("click", () => save("accepted"));
  document.getElementById("rejectAnalytics").addEventListener("click", () => save("rejected"));
  document.getElementById("analyticsPreferences").addEventListener("click", () => {
    banner.hidden = false;
  });
}

function render(items) {
  const menu = document.getElementById("menu");
  const nav = document.getElementById("categories");
  menu.textContent = "";
  nav.textContent = "";
  const drawerCats = document.getElementById("drawerCats");
  drawerCats.textContent = "";

  const norm = s => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const rank = it => { const i = ITEM_ORDER.findIndex(n => norm(n) === norm(it.item)); return i < 0 ? ITEM_ORDER.length : i; };
  const hidden = HIDDEN_ITEMS.map(norm);
  items = items.map(it => ({ ...it, item: ITEM_RENAMES[it.item] || it.item }))
    .filter(it => !hidden.includes(norm(it.item)))
    .map((it, i) => ({ it, i })).sort((a, b) => rank(a.it) - rank(b.it) || a.i - b.i).map(x => x.it);

  const groups = new Map();
  const catOrder = ["baby wear", "bags"];
  const crank = it => { const i = catOrder.indexOf(norm(it.category)); return i < 0 ? catOrder.length : i; };
  items = items.map((it, i) => ({ it, i })).sort((a, b) => crank(a.it) - crank(b.it) || a.i - b.i).map(x => x.it);
  items.forEach(it => {
    const cat = it.category || "Items";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(it);
  });

  groups.forEach((list, cat) => {
    const id = "cat-" + cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    nav.append(el("a", { href: "#" + id, textContent: cat }));
    drawerCats.append(el("a", { href: "#" + id, textContent: cat }));
    const grid = el("div", { className: "grid" });
    list.forEach(it => {
      const soldOut = /^(no|n|sold|sold out|false|0)$/i.test(it.available || "");
      const card = el("article", { className: "card" + (soldOut ? " sold" : "") });
      const photos = photosFor(it.photo);
      if (photos.length) {
        const strip = el("div", { className: "strip" });
        photos.forEach((src, i) => {
          const img = el("img", { src, alt: it.item, loading: "lazy", title: "Click to enlarge" });
          img.addEventListener("click", () => openLightbox(photos, i, it.item));
          strip.append(img);
        });
        const wrap = el("div", { className: "photos" }, strip);
        if (photos.length > 1) {
          const count = el("span", { className: "count", textContent: "1/" + photos.length });
          strip.addEventListener("scroll", () => {
            count.textContent = (Math.round(strip.scrollLeft / strip.clientWidth) + 1) + "/" + photos.length;
          }, { passive: true });
          const go = d => strip.scrollBy({ left: d * strip.clientWidth, behavior: "smooth" });
          wrap.append(count,
            el("button", { className: "pnav prev", textContent: "‹", ariaLabel: "Previous photo", onclick: () => go(-1) }),
            el("button", { className: "pnav next", textContent: "›", ariaLabel: "Next photo", onclick: () => go(1) }));
        }
        card.append(wrap);
      } else card.append(el("div", { className: "ph", textContent: "🧶" }));
      const body = el("div", { className: "body" },
        el("h3", { textContent: it.item }),
        el("p", { textContent: it.description || "" }),
        el("span", { className: "price", textContent: formatPrice(it.price) })
      );
      if (soldOut) body.append(el("span", { className: "badge", textContent: "Sold out" }));
      const ask = el("a", { className: "ask", href: IG_DM, textContent: "Ask price on Instagram" });
      const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (!mobile) { ask.target = "_blank"; ask.rel = "noopener"; }
      ask.addEventListener("click", () => {
        if (typeof window.gtag === "function") {
          window.gtag("event", "ask_price_click", {
            item_name: it.item,
            item_category: cat,
            transport_type: "beacon"
          });
        }
        const link = photos.length ? new URL(photos[0], location.href).href : "";
        const msg = "Hi! I'd like to know the price of \"" + it.item + "\"." + (link ? "\n" + link : "");
        if (navigator.clipboard) navigator.clipboard.writeText(msg).catch(() => {});
        toast("Message copied - just paste it in the chat");
      });
      body.append(ask);
      card.append(body);
      grid.append(card);
    });
    menu.append(el("h2", { id, textContent: cat }), grid);
  });

  if (!items.length) menu.append(el("p", { className: "status", textContent: "No items yet." }));
}

async function load() {
  try {
    MANIFEST = await fetch("images/manifest.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const res = await fetch(SHEET_CSV_URL || "sample-menu.csv", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    render(toItems(parseCSV(await res.text())));
  } catch (err) {
    document.getElementById("menu").innerHTML = '<p class="status">Could not load the price list. Please try again later.</p>';
  }
}

// Side menu: stays open while browsing; on phones it closes after a tap so it doesn't cover the page.
(function () {
  const drawer = document.getElementById("drawer");
  const btn = document.getElementById("menuBtn");
  const setOpen = open => {
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    btn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("drawer-open", open);
    btn.textContent = open ? "×" : "☰";
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setOpen(!drawer.classList.contains("open")));
  document.getElementById("drawerClose").addEventListener("click", () => setOpen(false));
  drawer.addEventListener("click", e => {
    if (e.target.closest("a") && window.matchMedia("(max-width: 700px)").matches) setOpen(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
})();

if (WHATSAPP_NUMBER) {
  const a = document.getElementById("whatsapp");
  a.href = "https://wa.me/" + WHATSAPP_NUMBER;
  a.hidden = false;
}
setupAnalyticsConsent();
load();
