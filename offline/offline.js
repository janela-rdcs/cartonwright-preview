(function () {
  const LOOKS = [
    { id: "01", name: "RSC STACK", sku: "CW-RSC-STACK", image: "../inspo-assets/offline-01-rsc-stack-cutout.webp", l: 400, w: 300, h: 280, flute: "C-FLUTE", ect: "32 ECT", wet: "DRY", journey: "DOMESTIC", gift: false, price: 2.4, spots: [{ x: 62, y: 28, label: "C-FLUTE · 32 ECT · SINGLE WALL" }, { x: 70, y: 48, label: "BARCODE LABEL · DISPATCH ID" }, { x: 48, y: 78, label: "400 × 300 × 280 MM · 18 KG" }] },
    { id: "02", name: "WINE SHIPPER", sku: "CW-WINE-6", image: "../inspo-assets/offline-02-wine-shipper-cutout.webp", l: 340, w: 250, h: 330, flute: "BC-FLUTE", ect: "44 ECT", wet: "DRY", journey: "DOMESTIC", gift: false, price: 4.8, spots: [{ x: 38, y: 30, label: "HONEYCOMB SLEEVE · FRAGILE" }, { x: 58, y: 52, label: "6-CELL PULP DIVIDER" }, { x: 50, y: 78, label: "340 × 250 × 330 MM · BC 44 ECT" }] },
    { id: "03", name: "COOL-CHAIN WAX", sku: "CW-WAX-CHILL", image: "../inspo-assets/offline-03-coolchain-wax-cutout.webp", l: 400, w: 300, h: 280, flute: "C-FLUTE WAX", ect: "44 ECT", wet: "WET/CHILLED", journey: "DOMESTIC", gift: false, price: 5.6, spots: [{ x: 36, y: 42, label: "VENT PORT · COOL ROOM AIR" }, { x: 62, y: 38, label: "WAX WET-LOCK BARRIER" }, { x: 50, y: 74, label: "400 × 300 × 280 MM · CHILLED" }] },
    { id: "04", name: "EXPORT TRIPLE", sku: "CW-EXP-ABC", image: "../inspo-assets/offline-04-export-triple-cutout.webp", l: 600, w: 400, h: 400, flute: "ABC-FLUTE", ect: "71 ECT", wet: "DRY", journey: "EXPORT", gift: false, price: 8.9, spots: [{ x: 50, y: 36, label: "STRAP LINE · EXPORT RATING" }, { x: 72, y: 58, label: "TRIPLE WALL ABC · 71 ECT" }, { x: 48, y: 82, label: "AU PALLET 1165 × 1165 MM" }] },
    { id: "05", name: "RIGID GIFT", sku: "CW-GIFT-RIGID", image: "../inspo-assets/offline-05-gift-rigid-cutout.webp", l: 280, w: 220, h: 90, flute: "RIGID BOARD", ect: "GIFT", wet: "DRY", journey: "DOMESTIC", gift: true, price: 6.2, spots: [{ x: 50, y: 32, label: "RIGID LID · BLACK WRAP" }, { x: 48, y: 58, label: "TISSUE BED · GIFT READY" }, { x: 62, y: 74, label: "280 × 220 × 90 MM" }] },
    { id: "06", name: "E-FLUTE MAILER", sku: "CW-MLR-E", image: "../inspo-assets/offline-06-mailer-flat-cutout.webp", l: 310, w: 220, h: 70, flute: "E-FLUTE", ect: "23 ECT", wet: "DRY", journey: "DOMESTIC", gift: false, price: 1.35, spots: [{ x: 50, y: 28, label: "LOCKING LID · NO TAPE" }, { x: 30, y: 62, label: "E-FLUTE · 23 ECT" }, { x: 58, y: 78, label: "310 × 220 × 70 MM · POSTAL" }] },
    { id: "07", name: "PRODUCE CRATE", sku: "CW-PROD", image: "../inspo-assets/offline-07-produce-crate-cutout.webp", l: 400, w: 300, h: 180, flute: "B-FLUTE", ect: "32 ECT", wet: "WET/CHILLED", journey: "DOMESTIC", gift: false, price: 2.9, spots: [{ x: 28, y: 58, label: "HAND HOLE · ORCHARD LIFT" }, { x: 52, y: 40, label: "VENTILATED PRODUCE PACK" }, { x: 70, y: 70, label: "400 × 300 × 180 MM" }] },
    { id: "08", name: "RSC CUBE", sku: "CW-RSC-S", image: "../inspo-assets/offline-08-rsc-cube-cutout.webp", l: 300, w: 200, h: 150, flute: "C-FLUTE", ect: "32 ECT", wet: "DRY", journey: "DOMESTIC", gift: false, price: 1.15, spots: [{ x: 50, y: 32, label: "RSC FLAPS · TAPE SEAL" }, { x: 68, y: 55, label: "C-FLUTE · 32 ECT" }, { x: 42, y: 74, label: "300 × 200 × 150 MM · 12 KG" }] },
    { id: "09", name: "CHILLED LINER", sku: "CW-CHILL", image: "../inspo-assets/offline-09-chilled-liner-cutout.webp", l: 380, w: 280, h: 240, flute: "C-FLUTE", ect: "44 ECT", wet: "WET/CHILLED", journey: "DOMESTIC", gift: false, price: 4.1, spots: [{ x: 36, y: 40, label: "FOIL LINER · COLD HOLD" }, { x: 60, y: 48, label: "GEL PACK BAY" }, { x: 50, y: 76, label: "380 × 280 × 240 MM · WET" }] },
  ];

  const cluster = document.getElementById("cluster");
  const thumbs = document.getElementById("thumbs");
  const indexList = document.getElementById("index-list");
  const grid = document.getElementById("grid");
  const filtersEl = document.getElementById("filters");
  let focus = 0;
  let unit = "mm";
  let filter = "ALL";
  let qty = 1;
  let hot = -1;
  let wheelLock = 0;
  let touchX = null;

  LOOKS.forEach((look, i) => {
    const fig = document.createElement("figure");
    fig.className = "look";
    fig.dataset.index = String(i);
    fig.innerHTML = `<img src="${look.image}" alt="${look.name}" /><figcaption>${look.id} ${look.name}</figcaption>`;
    fig.addEventListener("click", () => {
      if (document.body.classList.contains("is-grid")) return;
      if (i === focus) openReceipt();
      else setFocus(i);
    });
    cluster.appendChild(fig);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", look.name);
    dot.addEventListener("click", () => setFocus(i));
    thumbs.appendChild(dot);

    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = `${look.id}. ${look.name}`;
    btn.addEventListener("click", () => {
      setFocus(i);
      closeIndex();
      closeGrid();
    });
    li.appendChild(btn);
    indexList.appendChild(li);
  });

  ["ALL", "WET/CHILLED", "DRY", "DOMESTIC", "EXPORT", "GIFT"].forEach((name) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    if (name === "ALL") b.classList.add("active");
    b.addEventListener("click", () => {
      filter = name;
      [...filtersEl.children].forEach((el) => el.classList.toggle("active", el.textContent === name));
      renderGrid();
    });
    filtersEl.appendChild(b);
  });

  function dim(look) {
    const vals = unit === "cm" ? [look.l / 10, look.w / 10, look.h / 10] : [look.l, look.w, look.h];
    return `${vals[0]} × ${vals[1]} × ${vals[2]} ${unit}`;
  }

  function matches(look) {
    if (filter === "ALL") return true;
    if (filter === "WET/CHILLED") return look.wet !== "DRY";
    if (filter === "DRY") return look.wet === "DRY";
    if (filter === "DOMESTIC") return look.journey === "DOMESTIC";
    if (filter === "EXPORT") return look.journey === "EXPORT";
    if (filter === "GIFT") return look.gift;
    return true;
  }

  function renderGrid() {
    grid.innerHTML = "";
    LOOKS.forEach((look, i) => {
      if (!matches(look)) return;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "card";
      card.innerHTML = `<img src="${look.image}" alt="${look.name}" /><h3>${look.id}. ${look.name}</h3><p>${look.sku} · ${dim(look)} · ${look.wet} · ${look.journey}</p>`;
      card.addEventListener("click", () => {
        closeGrid();
        setFocus(i);
      });
      grid.appendChild(card);
    });
  }

  function setFocus(i) {
    focus = (i + LOOKS.length) % LOOKS.length;
    hot = -1;
    document.getElementById("tooltip").hidden = true;
    layout();
    updateChrome();
    placeHotspots();
    window.setTimeout(placeHotspots, 560);
  }

  function layout() {
    const figures = [...cluster.children];
    const n = LOOKS.length;
    figures.forEach((fig, i) => {
      let delta = i - focus;
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;
      const abs = Math.abs(delta);
      const dir = Math.sign(delta) || 0;
      const x = dir * (abs === 0 ? 0 : 14 + abs * 8);
      const y = abs === 0 ? 0 : (i % 2 === 0 ? -12 : 14) * Math.min(abs, 2);
      const scale = abs === 0 ? 1.04 : Math.max(0.38, 0.7 - abs * 0.1);
      const blur = abs === 0 ? 0 : Math.min(16, 4 + abs * 3.4);
      const opacity = abs > 4 ? 0.28 : 1;
      fig.style.transform = `translate(-50%, -50%) translate3d(${x}vw, ${y}vh, 0) scale(${scale})`;
      fig.style.setProperty("--blur", `${blur}px`);
      fig.style.opacity = String(opacity);
      fig.style.zIndex = String(20 - abs);
      fig.classList.toggle("is-focus", abs === 0);
    });
  }

  function updateChrome() {
    const look = LOOKS[focus];
    document.getElementById("look-kicker").textContent = `${look.id} / 09`;
    document.getElementById("look-title").textContent = `${look.id}. ${look.name}`;
    document.getElementById("dock-name").textContent = look.name;
    document.getElementById("dock-sku").textContent = look.sku;
    document.getElementById("dock-count").textContent = `${look.id} / 09`;
    [...thumbs.children].forEach((el, i) => el.classList.toggle("active", i === focus));
    document.getElementById("slip-count").textContent = String(CWQuote.count()).padStart(2, "0");
  }

  function placeHotspots() {
    const wrap = document.getElementById("hotspots");
    const fig = cluster.children[focus];
    if (!fig || document.body.classList.contains("is-grid") || document.body.classList.contains("receipt-open")) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    const rect = fig.getBoundingClientRect();
    const look = LOOKS[focus];
    [...wrap.children].forEach((btn, i) => {
      const spot = look.spots[i];
      btn.style.left = `${rect.left + (rect.width * spot.x) / 100 - 14}px`;
      btn.style.top = `${rect.top + (rect.height * spot.y) / 100 - 14}px`;
      btn.classList.toggle("active", hot === i);
    });
  }

  cluster.addEventListener("transitionend", (e) => {
    if (e.target.classList && e.target.classList.contains("look")) placeHotspots();
  });

  function showTip(i, persist) {
    hot = i;
    const look = LOOKS[focus];
    const tip = document.getElementById("tooltip");
    const btn = document.querySelector(`.hotspot[data-hot="${i}"]`);
    tip.hidden = false;
    tip.textContent = `${look.spots[i].label} · ${look.flute} · ${look.wet} · ${look.journey}`;
    const r = btn.getBoundingClientRect();
    tip.style.left = `${Math.min(window.innerWidth - 250, r.right + 8)}px`;
    tip.style.top = `${r.top}px`;
    placeHotspots();
    if (persist) highlightReceipt(i);
  }

  function hideTip() {
    if (hot < 0) document.getElementById("tooltip").hidden = true;
  }

  function drawBarcode(seed) {
    const svg = document.getElementById("barcode");
    let x = 0;
    let bars = "";
    for (let i = 0; i < 48; i++) {
      const w = 1 + ((seed + i * 7) % 3);
      if (i % 2 === 0) bars += `<rect x="${x}" y="0" width="${w}" height="42" fill="#111"/>`;
      x += w + 1;
    }
    svg.innerHTML = bars;
  }

  function highlightReceipt(i) {
    document.querySelectorAll(".receipt-line").forEach((el, idx) => el.classList.toggle("hl", idx === i + 1));
  }

  function fillReceipt() {
    const look = LOOKS[focus];
    document.getElementById("receipt-drop").textContent = `LOOK ${look.id} · ${look.sku} · ALBURY WODONGA`;
    document.getElementById("receipt-lines").innerHTML = `
      <div class="receipt-line"><span>01</span><span>${look.flute}<br />BOARD GRADE</span><span>${look.ect}</span></div>
      <div class="receipt-line"><span>02</span><span>MOISTURE BARRIER<br />${look.wet}</span><span>${look.wet === "DRY" ? "DRY" : "WET-LOCK"}</span></div>
      <div class="receipt-line"><span>03</span><span>DIMENSIONS<br />${dim(look)}</span><span>${look.journey}</span></div>
      <div class="badges"><span>${look.wet}</span><span>${look.journey}</span><span>${look.gift ? "GIFT" : "NON-GIFT"}</span></div>
    `;
    document.getElementById("qty-val").textContent = String(qty);
    document.getElementById("receipt-total").textContent = `$${(look.price * qty).toFixed(2)}`;
    drawBarcode(focus + 11);
  }

  function openReceipt() {
    fillReceipt();
    document.getElementById("receipt").hidden = false;
    document.getElementById("receipt-backdrop").hidden = false;
    document.body.classList.add("receipt-open");
    document.getElementById("hotspots").hidden = true;
  }

  function closeReceipt() {
    document.getElementById("receipt").hidden = true;
    document.getElementById("receipt-backdrop").hidden = true;
    document.body.classList.remove("receipt-open");
    placeHotspots();
  }

  function openIndex() {
    document.getElementById("index-panel").hidden = false;
    document.getElementById("open-index").classList.add("active");
  }
  function closeIndex() {
    document.getElementById("index-panel").hidden = true;
    document.getElementById("open-index").classList.remove("active");
  }
  function openGrid() {
    document.body.classList.add("is-grid");
    document.getElementById("grid-view").hidden = false;
    document.getElementById("open-grid").classList.add("active");
    document.getElementById("open-grid").textContent = "GRID";
    renderGrid();
    closeIndex();
  }
  function closeGrid() {
    document.body.classList.remove("is-grid");
    document.getElementById("grid-view").hidden = true;
    document.getElementById("open-grid").classList.remove("active");
    layout();
    placeHotspots();
  }

  document.getElementById("open-index").addEventListener("click", () => {
    const panel = document.getElementById("index-panel");
    if (panel.hidden) openIndex();
    else closeIndex();
  });
  document.getElementById("open-grid").addEventListener("click", () => {
    if (document.body.classList.contains("is-grid")) closeGrid();
    else openGrid();
  });
  document.getElementById("close-grid").addEventListener("click", closeGrid);
  document.getElementById("inspect").addEventListener("click", openReceipt);
  document.getElementById("open-slip").addEventListener("click", openReceipt);
  document.getElementById("close-receipt").addEventListener("click", closeReceipt);
  document.getElementById("receipt-backdrop").addEventListener("click", closeReceipt);
  document.getElementById("prev-look").addEventListener("click", () => setFocus(focus - 1));
  document.getElementById("next-look").addEventListener("click", () => setFocus(focus + 1));
  document.getElementById("qty-minus").addEventListener("click", () => { qty = Math.max(1, qty - 1); fillReceipt(); });
  document.getElementById("qty-plus").addEventListener("click", () => { qty += 1; fillReceipt(); });
  document.getElementById("add-slip").addEventListener("click", () => {
    const look = LOOKS[focus];
    CWQuote.add({ sku: look.sku, name: look.name, qty, price: look.price, note: `${dim(look)} · ${look.flute} · ${look.wet} · ${look.journey}` });
    updateChrome();
  });
  document.getElementById("copy-brief").addEventListener("click", () => CWQuote.copy());
  document.getElementById("download-brief").addEventListener("click", () => CWQuote.download());

  document.querySelectorAll(".hotspot").forEach((btn) => {
    const i = Number(btn.dataset.hot);
    btn.addEventListener("mouseenter", () => showTip(i, true));
    btn.addEventListener("focus", () => showTip(i, true));
    btn.addEventListener("click", (e) => { e.stopPropagation(); showTip(i, true); });
    btn.addEventListener("mouseleave", hideTip);
  });

  document.querySelectorAll(".unit-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      unit = btn.dataset.unit;
      document.querySelectorAll(".unit-toggle button").forEach((el) => el.classList.toggle("active", el === btn));
      renderGrid();
      if (!document.getElementById("receipt").hidden) fillReceipt();
    });
  });

  window.addEventListener("wheel", (e) => {
    if (document.body.classList.contains("is-grid") || document.body.classList.contains("receipt-open")) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelLock < 420) return;
    wheelLock = now;
    setFocus(focus + (e.deltaY > 0 || e.deltaX > 0 ? 1 : -1));
  }, { passive: false });

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") setFocus(focus + 1);
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") setFocus(focus - 1);
    if (e.key === "Escape") { closeReceipt(); closeIndex(); }
  });

  window.addEventListener("touchstart", (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  window.addEventListener("touchend", (e) => {
    if (touchX == null || document.body.classList.contains("is-grid")) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) setFocus(focus + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  window.addEventListener("resize", () => { layout(); placeHotspots(); });
  window.addEventListener("cw-quote-change", updateChrome);

  setFocus(0);
  requestAnimationFrame(placeHotspots);
  window.addEventListener("load", placeHotspots);
})();
