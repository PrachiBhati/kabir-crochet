// ---- Settings: edit these ----
// Paste your Google Sheet "Publish to web" CSV link here (see README.md).
// While empty, the page uses the local sample-menu.csv.
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/1-8KJPEoEDWONM4dJ4J7B3I10ZW4_AOTX8pdP20Z37_4/gviz/tq?tqx=out:csv";
// WhatsApp number with country code, digits only (e.g. "919876543210"). Leave empty to hide the button.
const WHATSAPP_NUMBER = "";
const CURRENCY = "₹";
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
  return (value || "").split(",").map(s => s.trim()).filter(Boolean)
    .flatMap(v => MANIFEST[v] || [v]);
}

function render(items) {
  const menu = document.getElementById("menu");
  const nav = document.getElementById("categories");
  menu.textContent = "";
  nav.textContent = "";

  const groups = new Map();
  items.forEach(it => {
    const cat = it.category || "Items";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(it);
  });

  groups.forEach((list, cat) => {
    const id = "cat-" + cat.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    nav.append(el("a", { href: "#" + id, textContent: cat }));
    const grid = el("div", { className: "grid" });
    list.forEach(it => {
      const soldOut = /^(no|n|sold|sold out|false|0)$/i.test(it.available || "");
      const card = el("article", { className: "card" + (soldOut ? " sold" : "") });
      const photos = photosFor(it.photo);
      if (photos.length) {
        const strip = el("div", { className: "strip" });
        photos.forEach(src => strip.append(el("img", { src, alt: it.item, loading: "lazy" })));
        const wrap = el("div", { className: "gallery" }, strip);
        if (photos.length > 1) {
          const count = el("span", { className: "count", textContent: "1/" + photos.length });
          strip.addEventListener("scroll", () => {
            count.textContent = (Math.round(strip.scrollLeft / strip.clientWidth) + 1) + "/" + photos.length;
          }, { passive: true });
          wrap.append(count);
        }
        card.append(wrap);
      } else card.append(el("div", { className: "ph", textContent: "🧶" }));
      const body = el("div", { className: "body" },
        el("h3", { textContent: it.item }),
        el("p", { textContent: it.description || "" }),
        el("span", { className: "price", textContent: formatPrice(it.price) })
      );
      if (soldOut) body.append(el("span", { className: "badge", textContent: "Sold out" }));
      card.append(body);
      grid.append(card);
    });
    menu.append(el("h2", { id, textContent: cat }), grid);
  });

  if (!items.length) menu.append(el("p", { className: "status", textContent: "No items yet." }));
}

async function load() {
  try {
    MANIFEST = await fetch("images/manifest.json").then(r => r.ok ? r.json() : {}).catch(() => ({}));
    const res = await fetch(SHEET_CSV_URL || "sample-menu.csv", { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    render(toItems(parseCSV(await res.text())));
  } catch (err) {
    document.getElementById("menu").innerHTML = '<p class="status">Could not load the price list. Please try again later.</p>';
  }
}

if (WHATSAPP_NUMBER) {
  const a = document.getElementById("whatsapp");
  a.href = "https://wa.me/" + WHATSAPP_NUMBER;
  a.hidden = false;
}
load();
