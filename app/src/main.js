import "./styles.css";
import {
  BOXES,
  BUILDER_FINISHES,
  BUILDER_ITEMS,
  BUSINESS,
  FILTERS,
  estimatePack,
  formatSize,
  matchesFilter,
  palletsForLines,
  recommendBuild,
} from "./catalog.js";
import { createShowroom, webglAvailable } from "./scene.js";

const SLIP_KEY = "cartonwright-packing-slip";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const state = {
  unit: "mm",
  filter: "all",
  view: "rail",
  query: "",
  hoverId: BOXES[0].id,
  focusId: null,
  compare: [],
  qty: 50,
  print: false,
  items: [],
  finishes: [],
  estimate: { qty: 120, cargo: "wet", dest: "export" },
};

function $(id) {
  return document.getElementById(id);
}

function loadSlip() {
  try {
    return JSON.parse(localStorage.getItem(SLIP_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveSlip(lines) {
  localStorage.setItem(SLIP_KEY, JSON.stringify(lines));
  renderSlip();
}

function slipCount() {
  return loadSlip().reduce((n, line) => n + line.qty, 0);
}

function flashSlip() {
  const pill = $("open-slip");
  pill.classList.remove("flash");
  void pill.offsetWidth;
  pill.classList.add("flash");
}

function addLine(line) {
  const lines = loadSlip();
  const existing = lines.find((l) => l.sku === line.sku && l.print === line.print && l.note === line.note);
  if (existing) existing.qty += line.qty;
  else lines.push(line);
  saveSlip(lines);
  flashSlip();
}

function money(n) {
  return `$${n.toFixed(2)}`;
}

function visibleBoxes() {
  const q = state.query.trim().toLowerCase();
  return BOXES.filter((box) => {
    if (!matchesFilter(box, state.filter)) return false;
    if (!q) return true;
    return `${box.sku} ${box.name} ${box.family} ${box.flute}`.toLowerCase().includes(q);
  });
}

function boxById(id) {
  return BOXES.find((b) => b.id === id);
}

function renderFilters() {
  $("filters").innerHTML = FILTERS.map(
    (f) => `<button type="button" data-filter="${f.id}" class="${state.filter === f.id ? "active" : ""}">${f.label}</button>`,
  ).join("");
}

function renderRail() {
  const boxes = visibleBoxes();
  $("rail-track").innerHTML = boxes
    .map(
      (box) => `
      <article class="rail-card ${state.focusId === box.id ? "is-active" : ""}" data-id="${box.id}">
        <img src="${box.image}" alt="${box.name}" />
        <h3>${box.name}</h3>
        <p>${box.sku} · ${formatSize(box, state.unit)}</p>
      </article>`,
    )
    .join("");
  $("rail-track").classList.toggle("is-focus", Boolean(state.focusId));
  $("rail-wrap").classList.toggle("is-focusing", Boolean(state.focusId) && state.view === "rail");
  updateReadout(boxById(state.hoverId) || boxes[0]);
}

function updateReadout(box) {
  if (!box) {
    $("rail-readout").textContent = "No cartons match these filters.";
    return;
  }
  $("rail-readout").innerHTML = `
    <span>${box.sku}</span>
    <span>${formatSize(box, state.unit)}</span>
    <span>${box.flute}</span>
    <span>${box.wet === "wet" ? "Wet / chilled" : "Dry"}</span>
    <span>${box.journey === "overseas" ? "Overseas export" : "Domestic"}</span>
    <span>${box.gift ? "Gift" : "Standard"}</span>
    <span>${money(box.price)} indicative</span>`;
}

function renderGrid() {
  const boxes = visibleBoxes();
  $("grid").innerHTML = boxes
    .map(
      (box) => `
      <article class="grid-card" data-id="${box.id}">
        <img src="${box.image}" alt="${box.name}" />
        <div class="pad">
          <h3>${box.name}</h3>
          <p class="meta">${box.sku}<br />${formatSize(box, state.unit)}<br />${box.flute} · ${box.wet === "wet" ? "Wet/chilled" : "Dry"} · ${box.journey === "overseas" ? "Export" : "Domestic"} · ${box.gift ? "Gift" : "Standard"} · ${money(box.price)}</p>
          <button type="button" class="chip" data-compare="${box.id}">Compare</button>
        </div>
      </article>`,
    )
    .join("");
  $("grid").classList.toggle("show", state.view === "grid");
  $("rail-wrap").style.display = state.view === "rail" ? "" : "none";
  $("focus-layer").classList.toggle("show", state.view === "rail" && Boolean(state.focusId));
  renderCompare();
}

function renderCompare() {
  const tray = $("compare-tray");
  if (!state.compare.length) {
    tray.classList.remove("show");
    tray.innerHTML = "";
    return;
  }
  const rows = state.compare.map(boxById).filter(Boolean);
  tray.classList.add("show");
  tray.innerHTML = `<strong>Compare ${rows.length}/3</strong>` + rows.map((b) => `${b.sku} ${formatSize(b, state.unit)} ${b.flute}`).join(" · ") + `<button type="button" class="btn ghost" id="clear-compare">Clear</button>`;
}

function openFocus(id) {
  const box = boxById(id);
  if (!box) return;
  state.focusId = id;
  $("focus-image").src = box.image;
  $("focus-image").alt = box.name;
  $("focus-sku").textContent = box.sku;
  $("focus-name").textContent = box.name;
  $("focus-summary").textContent = box.summary;
  $("focus-size").textContent = `${formatSize(box, state.unit)} · ${box.flute} · max ${box.maxKg} kg · ${money(box.price)} indicative`;
  $("hang-tag").innerHTML = `${box.sku}<br />${box.ect ? `${box.ect} ECT` : "Rigid"}<br />${box.flute}<br />${money(box.price)}`;
  $("size-pills").innerHTML = ["Stock size", "Made to measure"].map((label, i) => `<button type="button" class="chip ${i === 0 ? "active" : ""}">${label}</button>`).join("");
  $("qty-pills").innerHTML = [25, 50, 100, 250].map((n) => `<button type="button" class="chip ${state.qty === n ? "active" : ""}" data-qty="${n}">${n}</button>`).join("");
  document.body.classList.add("focus-open");
  renderRail();
  renderGrid();
}

function closeFocus() {
  state.focusId = null;
  document.body.classList.remove("focus-open");
  renderRail();
  renderGrid();
}

function renderBuilder() {
  $("item-cards").innerHTML = BUILDER_ITEMS.map(
    (item) => `<button type="button" class="pick ${state.items.includes(item.id) ? "active" : ""}" data-item="${item.id}">${item.label}</button>`,
  ).join("");
  $("finish-cards").innerHTML = BUILDER_FINISHES.map(
    (item) => `<button type="button" class="pick ${state.finishes.includes(item.id) ? "active" : ""}" data-finish="${item.id}">${item.label}</button>`,
  ).join("");

  const iso = $("iso-box");
  iso.classList.toggle("thick", state.items.includes("parts") || state.finishes.includes("export"));
  iso.classList.toggle("wet", state.finishes.includes("wet") || state.items.includes("produce"));
  iso.classList.toggle("gift", state.finishes.includes("gift"));
  iso.classList.toggle("stamped", state.finishes.includes("print"));
  iso.classList.toggle("packed", state.items.length > 0);
  iso.classList.toggle("cells", state.items.some((id) => id === "wine" || id === "jars" || id === "glass"));
  $("pack-badge").textContent = state.items.length
    ? `${state.items.length} cargo ${state.items.length === 1 ? "choice" : "choices"} · ${state.finishes.length} finish${state.finishes.length === 1 ? "" : "es"}`
    : "Open carton";
  const cargo = $("iso-cargo");
  cargo.innerHTML = "";
  state.items.forEach((id) => {
    const count = id === "wine" ? 6 : id === "apparel" ? 2 : 3;
    for (let i = 0; i < count; i += 1) {
      const piece = document.createElement("div");
      piece.className = `iso-item ${id}`;
      piece.style.setProperty("--i", String(cargo.children.length));
      cargo.appendChild(piece);
    }
  });

  const rec = recommendBuild(state.items, state.finishes);
  $("build-readout").innerHTML = state.items.length
    ? `SKU ${rec.sku} · flute ${rec.flute} · ${rec.wall} · max ${rec.maxKg} kg<br />${rec.auspost} · ${rec.exportReady} · ${rec.print}<br />${rec.note}`
    : "Select cargo to recommend a SKU.";
}

function wavePath() {
  let d = "M 0 45";
  for (let x = 0; x <= 1000; x += 8) {
    const y = 45 + Math.sin(x / 38) * 16 + Math.sin(x / 17) * 6;
    d += ` L ${x} ${y}`;
  }
  $("wave-path").setAttribute("d", d);
}

function renderEstimator() {
  const est = estimatePack(state.estimate);
  $("sentence").innerHTML = `Packing <button type="button" id="qty-pill">${est.qty}</button> <button type="button" id="cargo-pill">${est.cargoLabel}</button> cartons for <button type="button" id="dest-pill">${est.destLabel}</button>, you'll need <button type="button" class="result">${est.flute} · ${est.pallets} AU Pallet${est.pallets === 1 ? "" : "s"} · ~${money(est.price)}/box.</button>`;
  $("qty-label").textContent = `${est.qty} cartons · indicative ${money(est.total)} GST-incl. placeholder`;
  const pct = (est.qty - 25) / (2500 - 25);
  $("wave-thumb").style.left = `${pct * 100}%`;
  const cells = est.perLayer * est.layers;
  const on = Math.min(cells, est.layersUsed * est.perLayer);
  const cell = window.innerWidth < 640 ? 26 : 34;
  $("pallet").style.gridTemplateColumns = `repeat(${est.perLayer}, ${cell}px)`;
  $("pallet").innerHTML = Array.from({ length: cells }, (_, i) => `<i class="${i < on ? "on" : ""}"></i>`).join("");
  $("pallet-copy").textContent = `Australian Standard 1165 × 1165 mm · ${est.perLayer} cartons per layer · ${est.layersUsed} of ${est.layers} layers filled · ${est.pallets} pallet${est.pallets === 1 ? "" : "s"}.`;
}

function cycle(list, current) {
  return list[(list.indexOf(current) + 1) % list.length];
}

function briefText() {
  const lines = loadSlip();
  const totalQty = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const pallets = palletsForLines(lines);
  const rows = [
    "CARTONWRIGHT PACKING SLIP",
    "Demonstration docket. Not a binding quote.",
    `Business: ${BUSINESS.name} (placeholder)`,
    `ABN: ${BUSINESS.abn}`,
    "",
    ...lines.map((l) => `${l.qty}  ${l.sku}  ${l.name}  ${l.print ? "1-COL PRINT" : "PLAIN"}  ${money(l.price)}  ${l.note || ""}`),
    "",
    `Total cartons: ${totalQty}`,
    `AU pallets (guide): ${pallets}`,
    `Indicative total: ${money(total)}`,
  ];
  return rows.join("\n");
}

function renderSlip() {
  const lines = loadSlip();
  $("slip-count").textContent = String(slipCount());
  const totalQty = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.qty * l.price, 0);
  const pallets = palletsForLines(lines);
  $("docket").innerHTML = `
    <h3>CW / ALBURY WODONGA</h3>
    <div>PACKING SLIP · DRAFT QUOTE</div>
    <div class="barcode" aria-hidden="true"></div>
    ${
      lines.length
        ? lines
            .map(
              (l, i) => `<div class="line"><span>${l.sku}<br />${l.name}<br />${l.print ? "PRINT" : "PLAIN"} ${l.note || ""}</span><span><input data-line="${i}" type="number" min="1" value="${l.qty}" /> × ${money(l.price)}</span></div>`,
            )
            .join("")
        : "<p>No cartons on this slip yet.</p>"
    }
    <div class="line"><span>Total cartons</span><span>${totalQty}</span></div>
    <div class="line"><span>AU pallets</span><span>${pallets}</span></div>
    <div class="line"><span>Indicative total</span><span>${money(total)}</span></div>
    <p>Placeholder prices. Not a tax invoice.</p>`;
}

function openSlip(open) {
  $("slip").classList.toggle("open", open);
  $("slip").setAttribute("aria-hidden", open ? "false" : "true");
  $("backdrop").classList.toggle("show", open);
  document.body.classList.toggle("slip-open", open);
}

async function setupStory() {
  const canvas = $("stage");
  const fallback = $("fallback");
  if (!webglAvailable()) {
    canvas.style.display = "none";
    fallback.classList.add("show");
    return null;
  }
  if (document.fonts?.ready) await document.fonts.ready;
  const showroom = createShowroom(canvas, { reducedMotion });
  const stage = $("story-stage");
  const story = $("showroom");
  const chapters = [
    { k: "00 HERO", t: "Drag to spin" },
    { k: "01 FLAT", t: "Die-cut blank" },
    { k: "02 FOLDED", t: "RSC carton" },
    { k: "03 PACKED", t: "Cargo settles" },
    { k: "04 SEALED", t: "Kraft tape seam" },
    { k: "05 SHIPPED", t: "Night freight" },
  ];

  function onScroll() {
    const rect = story.getBoundingClientRect();
    const total = story.offsetHeight - window.innerHeight;
    const p = Math.min(1, Math.max(0, -rect.top / Math.max(1, total)));
    showroom.setProgress(p);
    const ch = showroom.chapter();
    $("hero-copy").style.opacity = ch === 0 ? "1" : "0";
    $("chapter").classList.toggle("show", ch > 0 && ch < 5);
    $("chapter-kicker").textContent = chapters[ch].k;
    $("chapter-title").textContent = chapters[ch].t;
    $("tickers").classList.toggle("show", ch === 2);
    $("shipped").classList.toggle("show", ch === 5);
    stage.classList.toggle("is-dark", ch === 5);
    const pinned = rect.top <= 2 && rect.bottom >= window.innerHeight - 2;
    $("gauge").style.opacity = pinned ? "1" : "0";
    $("gauge").style.pointerEvents = "none";
    const needle = $("gauge-needle");
    const angle = -70 + p * 140;
    needle.setAttribute("transform", `rotate(${angle} 60 60)`);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  return showroom;
}

function bind() {
  renderFilters();
  renderRail();
  renderGrid();
  renderBuilder();
  wavePath();
  renderEstimator();
  renderSlip();

  document.querySelector(".pill-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    state.view = btn.dataset.view;
    document.querySelectorAll(".pill-switch button").forEach((b) => b.classList.toggle("active", b === btn));
    closeFocus();
    renderGrid();
  });
  $("filters").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    state.filter = btn.dataset.filter;
    renderFilters();
    renderRail();
    renderGrid();
  });
  document.querySelector(".unit-toggle").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    state.unit = btn.dataset.unit;
    document.querySelectorAll(".unit-toggle button").forEach((b) => b.classList.toggle("active", b === btn));
    renderRail();
    renderGrid();
    if (state.focusId) openFocus(state.focusId);
  });
  $("search").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderRail();
    renderGrid();
  });
  $("rail-track").addEventListener("pointerover", (e) => {
    const card = e.target.closest(".rail-card");
    if (!card) return;
    state.hoverId = card.dataset.id;
    updateReadout(boxById(state.hoverId));
  });
  $("rail-track").addEventListener("click", (e) => {
    const card = e.target.closest(".rail-card");
    if (card) openFocus(card.dataset.id);
  });
  $("grid").addEventListener("click", (e) => {
    const cmp = e.target.closest("[data-compare]");
    if (cmp) {
      const id = cmp.dataset.compare;
      if (state.compare.includes(id)) state.compare = state.compare.filter((x) => x !== id);
      else state.compare = [...state.compare, id].slice(-3);
      renderCompare();
      return;
    }
    const card = e.target.closest(".grid-card");
    if (card) {
      state.view = "rail";
      document.querySelectorAll(".pill-switch button").forEach((b) => b.classList.toggle("active", b.dataset.view === "rail"));
      openFocus(card.dataset.id);
    }
  });
  $("compare-tray").addEventListener("click", (e) => {
    if (e.target.id === "clear-compare") {
      state.compare = [];
      renderCompare();
    }
  });
  $("close-focus").addEventListener("click", closeFocus);
  $("focus-layer").addEventListener("click", (e) => {
    if (e.target === $("focus-layer")) closeFocus();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.focusId) closeFocus();
  });
  $("qty-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty]");
    if (!btn) return;
    state.qty = Number(btn.dataset.qty);
    openFocus(state.focusId);
  });
  $("add-focus").addEventListener("click", () => {
    const box = boxById(state.focusId);
    if (!box) return;
    addLine({
      sku: box.sku,
      name: box.name,
      qty: state.qty,
      price: box.price,
      print: $("custom-print").checked,
      note: formatSize(box, state.unit),
    });
  });
  $("focus-visual").addEventListener("pointermove", (e) => {
    const img = $("focus-image");
    const r = img.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    img.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg)`;
  });
  $("item-cards").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-item]");
    if (!btn) return;
    const id = btn.dataset.item;
    state.items = state.items.includes(id) ? state.items.filter((x) => x !== id) : [...state.items, id];
    renderBuilder();
  });
  $("finish-cards").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-finish]");
    if (!btn) return;
    const id = btn.dataset.finish;
    state.finishes = state.finishes.includes(id) ? state.finishes.filter((x) => x !== id) : [...state.finishes, id];
    renderBuilder();
  });
  $("add-build").addEventListener("click", () => {
    const rec = recommendBuild(state.items, state.finishes);
    const box = BOXES.find((b) => b.sku === rec.sku) || BOXES[1];
    addLine({
      sku: rec.sku,
      name: box.name,
      qty: 25,
      price: box.price,
      print: state.finishes.includes("print"),
      note: rec.wall,
    });
  });

  $("sentence").addEventListener("click", (e) => {
    if (e.target.id === "qty-pill") {
      state.estimate.qty = cycle([25, 80, 120, 240, 500, 1200, 2500], [25, 80, 120, 240, 500, 1200, 2500].includes(state.estimate.qty) ? state.estimate.qty : 120);
      renderEstimator();
    }
    if (e.target.id === "cargo-pill") {
      state.estimate.cargo = cycle(["dry", "wet", "wine", "gift"], state.estimate.cargo);
      renderEstimator();
    }
    if (e.target.id === "dest-pill") {
      state.estimate.dest = cycle(["local", "domestic", "export"], state.estimate.dest);
      renderEstimator();
    }
  });

  const slider = $("wave-slider");
  function setQtyFromEvent(e) {
    const r = slider.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    state.estimate.qty = Math.round(25 + pct * (2500 - 25));
    renderEstimator();
  }
  slider.addEventListener("pointerdown", (e) => {
    slider.setPointerCapture(e.pointerId);
    setQtyFromEvent(e);
  });
  slider.addEventListener("pointermove", (e) => {
    if (e.buttons) setQtyFromEvent(e);
  });

  $("add-estimate").addEventListener("click", () => {
    const est = estimatePack(state.estimate);
    const box = BOXES.find((b) => b.sku === est.sku) || BOXES[0];
    addLine({
      sku: est.sku,
      name: box.name,
      qty: est.qty,
      price: est.price,
      print: false,
      note: `${est.destLabel} · ${est.pallets} pallets`,
    });
  });

  $("open-slip").addEventListener("click", () => openSlip(true));
  $("close-slip").addEventListener("click", () => openSlip(false));
  $("backdrop").addEventListener("click", () => openSlip(false));
  $("docket").addEventListener("change", (e) => {
    const input = e.target.closest("[data-line]");
    if (!input) return;
    const lines = loadSlip();
    lines[Number(input.dataset.line)].qty = Math.max(1, Number(input.value) || 1);
    saveSlip(lines);
  });
  $("copy-brief").addEventListener("click", async () => {
    await navigator.clipboard.writeText(briefText());
  });
  $("download-slip").addEventListener("click", () => {
    const blob = new Blob([briefText()], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cartonwright-packing-slip.txt";
    a.click();
  });
  $("draft-email").addEventListener("click", () => {
    const body = encodeURIComponent(briefText());
    location.href = `mailto:${BUSINESS.demoEmail}?subject=${encodeURIComponent("Cartonwright draft quote")}&body=${body}`;
  });
}

setupStory();
bind();
