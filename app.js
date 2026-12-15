"use strict";

/* ---------- Storage ---------- */
const STORAGE_KEY = "koelkastmaatje-v1"; // kept so existing data survives the switch to English
let state = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (s && Array.isArray(s.items)) {
      // Migrate items saved by the earlier Dutch version
      const items = s.items.map(i => ({
        uid: i.uid, ingId: i.ingId ?? null, name: i.name ?? i.naam, cat: i.cat, emoji: i.emoji,
        expires: i.expires ?? i.houdbaar, qty: i.qty ?? i.hoeveelheid ?? "", barcode: i.barcode ?? null,
        brand: i.brand ?? i.merk ?? "", added: i.added ?? i.toegevoegd
      }));
      const log = (s.log || []).map(l => ({
        type: l.type === "gegeten" ? "eaten" : l.type === "weggegooid" ? "wasted" : l.type,
        name: l.name ?? l.naam, ingId: l.ingId, date: l.date ?? l.datum
      }));
      const barcodes = Object.fromEntries(Object.entries(s.barcodes || {}).map(([k, v]) => [k, { name: v.name ?? v.naam, ingId: v.ingId, brand: v.brand ?? v.merk ?? "" }]));
      return { items, log, barcodes, notifiedOn: s.notifiedOn ?? s.meldingDatum ?? null };
    }
  } catch (e) { /* start empty */ }
  return { items: [], log: [], barcodes: {}, notifiedOn: null };
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

const ING = Object.fromEntries(INGREDIENTS.map(i => [i.id, i]));
// Refresh categories/emoji of stored items from the ingredient list (e.g. after the language change)
for (const it of state.items) {
  const ing = it.ingId && ING[it.ingId];
  if (ing) { it.cat = ing.cat; it.emoji = ing.emoji; }
}
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Dates ---------- */
function today() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }
function isoDate(d) { const z = n => String(n).padStart(2, "0"); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
function plusDays(n) { const d = today(); d.setDate(d.getDate() + n); return isoDate(d); }
function daysLeft(iso) {
  if (!iso) return Infinity;
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((new Date(y, m - 1, d) - today()) / 86400000);
}
function status(item) {
  const n = daysLeft(item.expires);
  if (n < 0) return "expired";
  if (n <= 2) return "soon";
  return "ok";
}
function daysLabel(n) {
  if (n === Infinity) return "no date";
  if (n < -1) return `${-n} days past date`;
  if (n === -1) return "expired yesterday";
  if (n === 0) return "use today";
  if (n === 1) return "use tomorrow";
  if (n < 14) return `${n} days left`;
  if (n < 60) return `${Math.round(n / 7)} weeks left`;
  return `${Math.round(n / 30)} months left`;
}
function niceDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/* ---------- Recognising product names ---------- */
function normalise(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
function recognise(text) {
  const t = normalise(text);
  if (!t) return null;
  let best = null, bestLen = 0;
  for (const ing of INGREDIENTS) {
    for (const s of ing.syn) {
      const sn = normalise(s);
      const re = new RegExp(`(^|[^a-z])${sn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`);
      // Word-start match, or inside a compound word (e.g. Dutch "ontbijtspek") for longer keywords
      const hit = re.test(t) || (sn.length >= 4 && t.includes(sn));
      if (hit && sn.length > bestLen) { best = ing; bestLen = sn.length; }
    }
  }
  return best;
}

/* ---------- Navigation ---------- */
function goTo(view) {
  $$(".view").forEach(v => v.classList.toggle("active", v.id === `view-${view}`));
  $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.view === view));
  if (view !== "add") stopScan();
  if (view === "recipes") renderRecipes();
  if (view === "impact") renderImpact();
  window.scrollTo(0, 0);
}
$$(".tab").forEach(t => t.addEventListener("click", () => goTo(t.dataset.view)));
document.addEventListener("click", e => { const g = e.target.closest("[data-goto]"); if (g) goTo(g.dataset.goto); });

/* ---------- Swipe left/right to change tab ---------- */
const VIEWS = ["fridge", "add", "recipes", "impact"];
let swipeStart = null;
document.addEventListener("touchstart", e => {
  if (e.touches.length !== 1) { swipeStart = null; return; }
  // Not while a sheet is open, while scanning, or when starting on a form field
  if (!$("#sheet").classList.contains("hidden") || scanner || e.target.closest("input, select, textarea, #reader")) { swipeStart = null; return; }
  swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
}, { passive: true });
document.addEventListener("touchend", e => {
  if (!swipeStart) return;
  const dx = e.changedTouches[0].clientX - swipeStart.x;
  const dy = e.changedTouches[0].clientY - swipeStart.y;
  const quick = Date.now() - swipeStart.t < 600;
  swipeStart = null;
  if (!quick || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const current = VIEWS.findIndex(v => $(`#view-${v}`).classList.contains("active"));
  const next = current + (dx < 0 ? 1 : -1);
  if (next < 0 || next >= VIEWS.length) return;
  goTo(VIEWS[next]);
  const el = $(`#view-${VIEWS[next]}`);
  el.classList.remove("slide-from-left", "slide-from-right");
  void el.offsetWidth; // restart the animation
  el.classList.add(dx < 0 ? "slide-from-right" : "slide-from-left");
}, { passive: true });

/* ---------- Toast with undo ---------- */
let toastTimer;
function toast(text, undo) {
  const el = $("#toast");
  el.innerHTML = `<span>${esc(text)}</span>${undo ? '<button id="undoBtn">Undo</button>' : ""}`;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  if (undo) $("#undoBtn").onclick = () => { undo(); el.classList.add("hidden"); };
  toastTimer = setTimeout(() => el.classList.add("hidden"), 4000);
}

/* ---------- Items ---------- */
function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function addItem({ ingId = null, name, expires, qty = "", barcode = null, brand = "" }) {
  const ing = ingId ? ING[ingId] : null;
  const item = {
    uid: newId(), ingId, name: name || (ing && ing.name) || "Product",
    cat: ing ? ing.cat : "Other", emoji: ing ? ing.emoji : "🛒",
    expires: expires || (ing ? plusDays(ing.days) : plusDays(7)),
    qty, barcode, brand, added: isoDate(new Date())
  };
  state.items.push(item);
  save(); renderAll();
  toast(`${item.name} added`, () => removeItem(item.uid, null, true));
  return item;
}
function removeItem(uid, reason, silent) {
  const idx = state.items.findIndex(i => i.uid === uid);
  if (idx < 0) return;
  const [item] = state.items.splice(idx, 1);
  if (reason) state.log.unshift({ type: reason, name: item.name, ingId: item.ingId, date: isoDate(new Date()) });
  save(); renderAll();
  if (!silent) {
    const text = reason === "eaten" ? `${item.name} used up 👍` : reason === "wasted" ? `${item.name} thrown away` : `${item.name} removed`;
    toast(text, () => {
      state.items.splice(idx, 0, item);
      if (reason) state.log.shift();
      save(); renderAll();
    });
  }
}

/* ---------- Render: fridge ---------- */
function renderFridge() {
  const filter = normalise($("#filterInput").value);
  const sort = $("#sortSelect").value;
  let items = state.items.filter(i => !filter || normalise(i.name + " " + i.brand).includes(filter));
  items.sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "cat") return a.cat.localeCompare(b.cat) || daysLeft(a.expires) - daysLeft(b.expires);
    return daysLeft(a.expires) - daysLeft(b.expires);
  });

  let html = "", lastCat = null;
  for (const i of items) {
    if (sort === "cat" && i.cat !== lastCat) { html += `<li class="group-title">${esc(i.cat)}</li>`; lastCat = i.cat; }
    const st = status(i), n = daysLeft(i.expires);
    html += `<li class="item ${st}" data-uid="${i.uid}">
      <div class="emoji">${i.emoji}</div>
      <div class="info">
        <div class="name">${esc(i.name)}${i.qty ? ` <span class="muted small">· ${esc(i.qty)}</span>` : ""}</div>
        <div class="sub">${esc(i.brand ? i.brand + " · " : "")}until ${niceDate(i.expires)}</div>
      </div>
      <span class="badge ${st}">${daysLabel(n)}</span>
      <div class="quick-actions">
        <button class="icon-btn" data-act="eaten" title="Used up" aria-label="Used up">✅</button>
      </div>
    </li>`;
  }
  $("#itemList").innerHTML = html;
  $("#emptyFridge").classList.toggle("hidden", state.items.length > 0);

  // Warning at the top
  const expired = state.items.filter(i => status(i) === "expired");
  const soon = state.items.filter(i => status(i) === "soon");
  let alert = "";
  if (expired.length || soon.length) {
    const parts = [];
    if (soon.length) parts.push(`<b>${soon.length}</b> ${soon.length === 1 ? "item expires" : "items expire"} within 2 days: ${soon.map(i => esc(i.name)).join(", ")}.`);
    if (expired.length) parts.push(`<b>${expired.length}</b> past the date: ${expired.map(i => esc(i.name)).join(", ")}. Look, smell and taste: "best before" food is often still fine.`);
    alert = `<div class="alert"><strong>Use these first</strong>${parts.join("<br>")}
      ${soon.length ? '<br><button class="btn primary" data-goto="recipes">What can I cook with these?</button>' : ""}</div>`;
  }
  $("#alertBox").innerHTML = alert;
  $("#topStatus").textContent = state.items.length ? `${state.items.length} in your fridge` : "";
}

$("#itemList").addEventListener("click", e => {
  const li = e.target.closest(".item");
  if (!li) return;
  const act = e.target.closest("[data-act]");
  if (act) { e.stopPropagation(); removeItem(li.dataset.uid, act.dataset.act); return; }
  openItemSheet(state.items.find(i => i.uid === li.dataset.uid));
});
$("#filterInput").addEventListener("input", renderFridge);
$("#sortSelect").addEventListener("change", renderFridge);

/* ---------- Sheets ---------- */
function openSheet(html) {
  $("#toast").classList.add("hidden");
  $("#sheet").innerHTML = `<button class="icon-btn sheet-close" aria-label="Close">✕</button>` + html;
  $("#sheet").classList.remove("hidden");
  $("#sheetBackdrop").classList.remove("hidden");
  $("#sheet .sheet-close").onclick = closeSheet;
}
function closeSheet() { $("#sheet").classList.add("hidden"); $("#sheetBackdrop").classList.add("hidden"); }
$("#sheetBackdrop").addEventListener("click", closeSheet);

function ingOptions(selected) {
  return `<option value="">— Other / not in list —</option>` +
    INGREDIENTS.slice().sort((a, b) => a.name.localeCompare(b.name))
      .map(i => `<option value="${i.id}" ${i.id === selected ? "selected" : ""}>${i.emoji} ${esc(i.name)}</option>`).join("");
}
function dateQuickPicks() {
  return `<div class="date-quick">${[["Today", 0], ["+2 d", 2], ["+4 d", 4], ["+1 wk", 7], ["+2 wk", 14], ["+1 mo", 30]]
    .map(([l, n]) => `<button type="button" class="chip" data-plus="${n}">${l}</button>`).join("")}</div>`;
}
function bindDateQuickPicks() {
  $$("#sheet [data-plus]").forEach(b => b.onclick = () => { $("#fDate").value = plusDays(+b.dataset.plus); });
}
function shelfHint(ing) {
  return `Estimated: ${ing.name.toLowerCase()} usually keeps about ${ing.days} days.`;
}

// Confirm a new (scanned or typed) product
function openAddSheet({ name = "", ingId = null, barcode = null, brand = "", qty = "", img = null, source = "" }) {
  const ing = ingId ? ING[ingId] : null;
  openSheet(`
    ${img ? `<img class="product-img" src="${esc(img)}" alt="">` : ""}
    <h2>Add product</h2>
    ${source ? `<p class="muted small">${esc(source)}</p>` : ""}
    <label class="field" for="fName">Name</label>
    <input id="fName" type="text" value="${esc(name || (ing ? ing.name : ""))}">
    <label class="field" for="fIng">Type (for recipes and shelf life)</label>
    <select id="fIng">${ingOptions(ingId)}</select>
    <label class="field" for="fDate">Use by</label>
    <input id="fDate" type="date" value="${ing ? plusDays(ing.days) : plusDays(7)}">
    ${dateQuickPicks()}
    <p class="muted small" id="dateHint">${ing ? `${shelfHint(ing)} Is there a date on the packaging? Enter that instead.` : "Enter the date from the packaging."}</p>
    <label class="field" for="fQty">Quantity (optional)</label>
    <input id="fQty" type="text" placeholder="e.g. 500 g, 1 pack, 6 pieces" value="${esc(qty)}">
    <div class="actions">
      <button class="btn" id="fCancel">Cancel</button>
      <button class="btn primary" id="fSave">Add</button>
    </div>`);
  bindDateQuickPicks();
  $("#fIng").onchange = () => {
    const g = ING[$("#fIng").value];
    if (g) {
      $("#fDate").value = plusDays(g.days);
      $("#dateHint").textContent = shelfHint(g);
      if (!$("#fName").value.trim()) $("#fName").value = g.name;
    }
  };
  $("#fCancel").onclick = closeSheet;
  $("#fSave").onclick = () => {
    const chosen = $("#fIng").value || null;
    if (barcode) state.barcodes[barcode] = { name: $("#fName").value.trim(), ingId: chosen, brand };
    addItem({ ingId: chosen, name: $("#fName").value.trim(), expires: $("#fDate").value, qty: $("#fQty").value.trim(), barcode, brand });
    closeSheet();
  };
}

// View / edit an existing product
function openItemSheet(item) {
  if (!item) return;
  const recipes = scoreRecipes().filter(r => r.uses.includes(item.ingId)).slice(0, 3);
  openSheet(`
    <h2>${item.emoji} ${esc(item.name)}</h2>
    <p class="muted small">Added ${niceDate(item.added)} · ${daysLabel(daysLeft(item.expires))}</p>
    <label class="field" for="fName">Name</label>
    <input id="fName" type="text" value="${esc(item.name)}">
    <label class="field" for="fIng">Type</label>
    <select id="fIng">${ingOptions(item.ingId)}</select>
    <label class="field" for="fDate">Use by</label>
    <input id="fDate" type="date" value="${item.expires}">
    ${dateQuickPicks()}
    <label class="field" for="fQty">Quantity</label>
    <input id="fQty" type="text" value="${esc(item.qty)}">
    ${recipes.length ? `<label class="field">Cook with this</label><div class="chips">${recipes.map(r => `<button class="chip" data-recipe="${r.id}">${esc(r.name)}</button>`).join("")}</div>` : ""}
    <div class="actions">
      <button class="btn primary" id="fSave">Save</button>
    </div>
    <div class="actions">
      <button class="btn" id="fEaten">✅ Used up</button>
      <button class="btn danger" id="fTrash">🗑️ Thrown away</button>
    </div>`);
  bindDateQuickPicks();
  $$("#sheet [data-recipe]").forEach(b => b.onclick = () => openRecipe(b.dataset.recipe));
  $("#fSave").onclick = () => {
    const ingId = $("#fIng").value || null, ing = ingId ? ING[ingId] : null;
    Object.assign(item, {
      name: $("#fName").value.trim() || item.name, ingId, expires: $("#fDate").value,
      qty: $("#fQty").value.trim(), cat: ing ? ing.cat : "Other", emoji: ing ? ing.emoji : "🛒"
    });
    save(); renderAll(); closeSheet(); toast("Saved");
  };
  $("#fEaten").onclick = () => { closeSheet(); removeItem(item.uid, "eaten"); };
  $("#fTrash").onclick = () => { closeSheet(); removeItem(item.uid, "wasted"); };
}

/* ---------- Add: search & quick buttons ---------- */
const QUICK = ["melk", "eieren", "kaas", "yoghurt", "kip", "gehakt", "zalm", "tomaat", "paprika", "komkommer", "spinazie", "broccoli", "champignons", "wortel", "ui", "sla", "banaan", "appel", "brood", "tofu"];
function chipHtml(ing) { return `<button class="chip" data-ing="${ing.id}">${ing.emoji} ${esc(ing.name)}</button>`; }
$("#quickChips").innerHTML = QUICK.map(id => chipHtml(ING[id])).join("");

function renderSuggestions() {
  const q = normalise($("#addSearch").value.trim());
  const box = $("#addSuggestions");
  if (!q) { box.innerHTML = ""; return; }
  const hits = INGREDIENTS.filter(i => normalise(i.name).includes(q) || i.syn.some(s => normalise(s).includes(q))).slice(0, 10);
  box.innerHTML = hits.map(chipHtml).join("") +
    `<button class="chip" data-free="1">➕ Add "${esc($("#addSearch").value.trim())}"</button>`;
}
$("#addSearch").addEventListener("input", renderSuggestions);
$("#addSearch").addEventListener("keydown", e => {
  if (e.key === "Enter") { const first = $("#addSuggestions .chip"); if (first) first.click(); }
});
document.addEventListener("click", e => {
  const c = e.target.closest("#addSuggestions .chip, #quickChips .chip");
  if (!c) return;
  if (c.dataset.free) {
    const name = $("#addSearch").value.trim();
    const ing = recognise(name);
    openAddSheet({ name, ingId: ing ? ing.id : null });
  } else {
    addItem({ ingId: c.dataset.ing });
  }
  $("#addSearch").value = ""; renderSuggestions();
});

/* ---------- Barcode scanning ---------- */
let scanner = null, scanning = false;
function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) return res();
    const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}
async function startScan() {
  $("#scanArea").classList.remove("hidden");
  $("#scanBtn").classList.add("hidden");
  $("#scanMsg").textContent = "Starting camera…";
  try {
    await loadScript("https://unpkg.com/html5-qrcode@2.3.8/html5-qrcode.min.js");
    const F = Html5QrcodeSupportedFormats;
    scanner = new Html5Qrcode("reader", {
      formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A, F.UPC_E, F.CODE_128],
      experimentalFeatures: { useBarCodeDetectorIfSupported: true }, verbose: false
    });
    scanning = true;
    await scanner.start({ facingMode: "environment" }, { fps: 10, qrbox: (w, h) => ({ width: Math.min(w * 0.85, 320), height: Math.min(h * 0.45, 160) }) },
      code => { if (scanning) { scanning = false; found(code); } }, () => {});
    $("#scanMsg").textContent = "Hold the barcode inside the frame";
  } catch (err) {
    $("#scanMsg").textContent = "Camera not available. Allow camera access, or type the product below.";
    console.warn(err);
  }
}
async function stopScan() {
  scanning = false;
  if (scanner) { try { await scanner.stop(); scanner.clear(); } catch (e) { /* already stopped */ } scanner = null; }
  $("#scanArea").classList.add("hidden");
  $("#scanBtn").classList.remove("hidden");
}
$("#scanBtn").addEventListener("click", startScan);
$("#stopScanBtn").addEventListener("click", stopScan);

async function found(code) {
  if (navigator.vibrate) navigator.vibrate(80);
  await stopScan();
  // Scanned before? Then we already know it.
  const known = state.barcodes[code];
  if (known) {
    openAddSheet({ ...known, barcode: code, source: "Product you scanned before" });
    return;
  }
  toast("Looking up product…");
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_en,product_name_nl,generic_name_en,generic_name,brands,quantity,categories_tags,image_front_small_url`);
    const data = await r.json();
    if (data.status === 1 && data.product) {
      const p = data.product;
      const name = p.product_name_en || p.product_name || p.product_name_nl || p.generic_name_en || p.generic_name || "";
      const ing = recognise([p.product_name_en, p.product_name, p.product_name_nl, p.generic_name_en, p.generic_name,
        (p.categories_tags || []).map(c => c.replace(/^..:/, "").replace(/-/g, " ")).join(" ")].join(" "));
      openAddSheet({
        name, ingId: ing ? ing.id : null, barcode: code, brand: (p.brands || "").split(",")[0].trim(),
        qty: p.quantity || "", img: p.image_front_small_url || null, source: "Found in Open Food Facts"
      });
      return;
    }
  } catch (e) { console.warn(e); }
  openAddSheet({ barcode: code, source: `Barcode ${code} isn't known yet. Fill it in once and the app will recognise it next time.` });
}

/* ---------- Recipes ---------- */
let recipeFilter = "now", recipeTag = null;
function stockIds() {
  const m = new Map();
  for (const i of state.items) if (i.ingId) {
    const n = daysLeft(i.expires);
    if (!m.has(i.ingId) || n < m.get(i.ingId)) m.set(i.ingId, n);
  }
  return m; // ingId -> fewest days left
}
function scoreRecipes() {
  const stock = stockIds();
  return RECIPES.map(r => {
    const haveNeeded = r.needs.filter(id => stock.has(id));
    const missing = r.needs.filter(id => !stock.has(id));
    const haveOpt = r.optional.filter(id => stock.has(id));
    const uses = [...haveNeeded, ...haveOpt];
    const urgent = uses.filter(id => stock.get(id) <= 2);
    // Score: main ingredients weigh most, then things that need using up, then extras
    const score = (haveNeeded.length / r.needs.length) * 100 + urgent.length * 15 + haveOpt.length * 4;
    return { ...r, missing, uses, urgent, score, coverage: haveNeeded.length / r.needs.length };
  }).sort((a, b) => b.score - a.score);
}
function renderRecipes() {
  let list = scoreRecipes();
  if (recipeFilter === "now") list = list.filter(r => r.missing.length === 0);
  if (recipeFilter === "almost") list = list.filter(r => r.missing.length > 0 && r.missing.length <= 2 && r.uses.length > 0);
  if (recipeTag) list = list.filter(r => r.tags.includes(recipeTag));

  const tags = [...new Set(RECIPES.flatMap(r => r.tags))];
  $("#tagFilter").innerHTML = tags.map(t => `<button class="chip ${t === recipeTag ? "active" : ""}" data-tag="${t}">${t}</button>`).join("");

  $("#recipeList").innerHTML = list.map(r => `
    <li class="recipe" data-recipe="${r.id}">
      <h3>${esc(r.name)}</h3>
      <div class="meta"><span>${r.time} min</span><span>serves ${r.serves}</span><span>${r.kcal} kcal</span><span>${r.protein} g protein pp</span></div>
      ${r.uses.length ? `<div class="uses">Uses: ${r.uses.map(id => r.urgent.includes(id) ? `<span class="urgent-txt">${esc(ING[id].name)} ⏰</span>` : esc(ING[id].name)).join(", ")}</div>` : ""}
      ${r.missing.length ? `<div class="missing">Still need: ${r.missing.map(id => esc(ING[id].name)).join(", ")}</div>` : ""}
      <div class="score-bar"><div style="width:${Math.round(r.coverage * 100)}%"></div></div>
    </li>`).join("");

  const empty = list.length === 0;
  $("#emptyRecipes").classList.toggle("hidden", !empty);
  if (empty) $("#emptyRecipesText").textContent = state.items.length
    ? (recipeFilter === "now" ? "You can't make a full recipe with what you have yet. Check 'Missing 1–2'." : "No recipes match this filter.")
    : "Add some products first, then I'll find recipes that fit.";
}
$$(".seg").forEach(b => b.addEventListener("click", () => {
  recipeFilter = b.dataset.filter;
  $$(".seg").forEach(x => x.classList.toggle("active", x === b));
  renderRecipes();
}));
$("#tagFilter").addEventListener("click", e => {
  const c = e.target.closest("[data-tag]"); if (!c) return;
  recipeTag = recipeTag === c.dataset.tag ? null : c.dataset.tag; renderRecipes();
});
$("#recipeList").addEventListener("click", e => { const li = e.target.closest("[data-recipe]"); if (li) openRecipe(li.dataset.recipe); });

function openRecipe(id) {
  const r = scoreRecipes().find(x => x.id === id);
  if (!r) return;
  const stock = stockIds();
  const chip = idg => {
    const have = stock.has(idg), urgent = have && stock.get(idg) <= 2;
    return `<span class="chip ${have ? (urgent ? "urgent" : "have") : "miss"}">${ING[idg].emoji} ${esc(ING[idg].name)}${urgent ? " ⏰" : ""}</span>`;
  };
  openSheet(`
    <h2>${esc(r.name)}</h2>
    <div class="meta muted small">${r.time} min · serves ${r.serves} · ±${r.kcal} kcal · ${r.protein} g protein per person</div>
    <label class="field">Main ingredients</label>
    <div class="chips">${r.needs.map(chip).join("")}</div>
    <label class="field">Nice to add (if you have it)</label>
    <div class="chips">${r.optional.map(chip).join("")}</div>
    <p class="muted small">Plus basics like oil, salt, pepper and dried spices.</p>
    <label class="field">Method <span class="muted small">(tap a step to tick it off)</span></label>
    <ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
    <div class="actions">
      <button class="btn primary" id="cooked" ${r.uses.length ? "" : "disabled"}>Cooked it! Update my fridge</button>
    </div>`);
  $$("#sheet .steps li").forEach(li => li.onclick = () => li.classList.toggle("done"));
  $("#cooked").onclick = () => openCookedSheet(r);
}

function openCookedSheet(r) {
  const items = state.items.filter(i => r.uses.includes(i.ingId))
    .sort((a, b) => daysLeft(a.expires) - daysLeft(b.expires));
  const seen = new Set();
  openSheet(`
    <h2>What did you use up?</h2>
    <p class="muted small">Tick what's finished. Everything else stays in your fridge.</p>
    <div class="checklist">${items.map(i => {
      const on = !seen.has(i.ingId); seen.add(i.ingId);
      return `<label><input type="checkbox" value="${i.uid}" ${on ? "checked" : ""}> ${i.emoji} ${esc(i.name)} <span class="muted small">(${daysLabel(daysLeft(i.expires))})</span></label>`;
    }).join("")}</div>
    <div class="actions"><button class="btn primary" id="confirmCooked">Update</button></div>`);
  $("#confirmCooked").onclick = () => {
    const uids = $$("#sheet .checklist input:checked").map(c => c.value);
    for (const uid of uids) {
      const idx = state.items.findIndex(i => i.uid === uid);
      if (idx >= 0) { const [it] = state.items.splice(idx, 1); state.log.unshift({ type: "eaten", name: it.name, ingId: it.ingId, date: isoDate(new Date()) }); }
    }
    save(); renderAll(); closeSheet();
    toast(`Enjoy your meal! ${uids.length} ${uids.length === 1 ? "item" : "items"} updated.`);
  };
}

/* ---------- Impact ---------- */
function renderImpact() {
  const eaten = state.log.filter(l => l.type === "eaten").length;
  const wasted = state.log.filter(l => l.type === "wasted").length;
  const pct = eaten + wasted ? Math.round(eaten / (eaten + wasted) * 100) : 0;
  $("#impactStats").innerHTML = `
    <div class="stat"><b>${eaten}</b><span>used up</span></div>
    <div class="stat"><b>${wasted}</b><span>thrown away</span></div>
    <div class="stat"><b>${eaten + wasted ? pct + "%" : "–"}</b><span>saved</span></div>`;
  $("#historyList").innerHTML = state.log.slice(0, 15).map(l =>
    `<li><span>${l.type === "eaten" ? "✅" : "🗑️"} ${esc(l.name)}</span><span class="muted">${niceDate(l.date)}</span></li>`).join("")
    || `<li class="muted">Nothing yet. Tap ✅ when you've used something up.</li>`;
  const p = "Notification" in window ? Notification.permission : "unsupported";
  $("#notifyBtn").textContent = p === "granted" ? "Notifications are on ✓" : p === "unsupported" ? "Notifications not supported in this browser" : "Turn on notifications";
  $("#notifyBtn").disabled = p !== "default";
}

/* ---------- Notifications ---------- */
$("#notifyBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) return;
  await Notification.requestPermission();
  renderImpact(); checkNotifications(true);
});
async function checkNotifications(force) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const todayIso = isoDate(new Date());
  if (!force && state.notifiedOn === todayIso) return;
  const soon = state.items.filter(i => { const n = daysLeft(i.expires); return n >= 0 && n <= 1; });
  if (!soon.length) return;
  state.notifiedOn = todayIso; save();
  const body = soon.map(i => `${i.name} (${daysLabel(daysLeft(i.expires))})`).join(", ");
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) reg.showNotification("Almost past its date", { body, icon: "icon-192.png", tag: "expiry" });
    else new Notification("Almost past its date", { body, icon: "icon-192.png" });
  } catch (e) { console.warn(e); }
}

/* ---------- Backup ---------- */
$("#exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `sustainable-bites-${isoDate(new Date())}.json`; a.click();
  URL.revokeObjectURL(a.href);
});
$("#importInput").addEventListener("change", async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const text = await f.text();
    if (!Array.isArray(JSON.parse(text).items)) throw new Error("invalid");
    localStorage.setItem(STORAGE_KEY, text);
    state = load(); save(); renderAll(); toast("Backup restored");
  } catch { toast("Couldn't read this file"); }
  e.target.value = "";
});

/* ---------- Start ---------- */
function renderAll() {
  renderFridge();
  if ($("#view-recipes").classList.contains("active")) renderRecipes();
  if ($("#view-impact").classList.contains("active")) renderImpact();
}
save();
renderAll();
// When a new version of the app takes over, reload once so the new look/code shows straight away
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(() => checkNotifications()).catch(() => checkNotifications());
document.addEventListener("visibilitychange", () => { if (!document.hidden) { renderAll(); checkNotifications(); } });
