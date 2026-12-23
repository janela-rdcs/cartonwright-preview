(function () {
  const MOODS = [
    { id: "dry", label: "DRY KRAFT", bg: "#E08B2C", dark: false, headline: "DRY<br>KRAFT", image: "../inspo-assets/pop-hero-open-box-cutout.webp", alt: "Open kraft carton" },
    { id: "chill", label: "CHILLED WET", bg: "#0D8A88", dark: true, headline: "CHILLED<br>WET", image: "../inspo-assets/pop-hero-chilled-crate-cutout.webp", alt: "Chilled produce crate" },
    { id: "wine", label: "WINE & GLASS", bg: "#7A1C32", dark: true, headline: "WINE<br>& GLASS", image: "../inspo-assets/pop-hero-wine-pack-cutout.webp", alt: "Wine shipper pack" },
    { id: "export", label: "EXPORT HEAVY", bg: "#181A1F", dark: true, headline: "EXPORT<br>HEAVY", image: "../inspo-assets/pop-hero-export-cube-cutout.webp", alt: "Export cube carton" },
    { id: "gift", label: "GIFT LUXURY", bg: "#9E2A4B", dark: true, headline: "GIFT<br>LUXURY", image: "../inspo-assets/pop-hero-gift-box-cutout.webp", alt: "Gift luxury box" },
  ];

  const ITEMS = [
    { id: "wine", label: "6 Wine Bottles", visual: "wine" },
    { id: "produce", label: "Chilled Produce", visual: "chill" },
    { id: "jars", label: "Honey & Jam Jars", visual: "dry" },
    { id: "glass", label: "Fragile Glassware", visual: "wine" },
    { id: "freight", label: "Heavy Export Freight", visual: "export" },
  ];
  const FINISHES = [
    { id: "wetlock", label: "Wet/Cool-Room Barrier", visual: "chill" },
    { id: "gift", label: "Gift Tissue & Ribbon", visual: "gift" },
    { id: "stamp", label: "1-Colour Brand Stamp", visual: null },
  ];
  const VISUALS = {
    dry: { image: "../inspo-assets/pop-hero-open-box-cutout.webp", sku: "CW-RSC-STACK", flute: "C", journey: "DOMESTIC", price: 2.4 },
    chill: { image: "../inspo-assets/pop-hero-chilled-crate-cutout.webp", sku: "CW-WAX-CHILL", flute: "C WAX", journey: "DOMESTIC", price: 5.6 },
    wine: { image: "../inspo-assets/pop-hero-wine-pack-cutout.webp", sku: "CW-WINE-6", flute: "BC", journey: "DOMESTIC", price: 4.8 },
    export: { image: "../inspo-assets/pop-hero-export-cube-cutout.webp", sku: "CW-EXP-ABC", flute: "ABC", journey: "EXPORT", price: 8.9 },
    gift: { image: "../inspo-assets/pop-hero-gift-box-cutout.webp", sku: "CW-GIFT-RIGID", flute: "RIGID", journey: "DOMESTIC", price: 6.2 },
  };

  const moodsEl = document.getElementById("moods");
  const hero = document.getElementById("hero");
  const headline = document.getElementById("headline");
  const heroBox = document.getElementById("hero-box");
  const wipe = document.getElementById("wipe");
  let mood = 0;
  let unit = "mm";
  let filter = "ALL";
  const active = new Set();

  MOODS.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = m.label;
    b.setAttribute("role", "tab");
    b.addEventListener("click", () => setMood(i));
    moodsEl.appendChild(b);
  });

  function setMood(i) {
    mood = i;
    const m = MOODS[i];
    wipe.classList.remove("run");
    void wipe.offsetWidth;
    wipe.classList.add("run");
    hero.style.background = m.bg;
    document.body.style.background = m.bg;
    hero.classList.toggle("dark", m.dark);
    headline.innerHTML = m.headline;
    heroBox.src = m.image;
    heroBox.alt = m.alt;
    heroBox.classList.remove("spin");
    void heroBox.offsetWidth;
    heroBox.classList.add("spin");
    [...moodsEl.children].forEach((el, idx) => el.classList.toggle("active", idx === i));
  }

  const track = document.getElementById("marquee-track");
  const phrase = "ALBURY WODONGA • WET & DRY CARTONS • DOMESTIC & EXPORT • CUSTOM GIFT PACKAGING • ";
  track.textContent = phrase.repeat(8);

  function renderPicks(target, list) {
    list.forEach((item) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pick";
      b.textContent = item.label;
      b.addEventListener("click", () => {
        if (active.has(item.id)) active.delete(item.id);
        else active.add(item.id);
        b.classList.toggle("active", active.has(item.id));
        updateBuild();
      });
      target.appendChild(b);
    });
  }
  renderPicks(document.getElementById("item-cards"), ITEMS);
  renderPicks(document.getElementById("finish-cards"), FINISHES);

  function currentVisual() {
    if (active.has("gift")) return VISUALS.gift;
    if (active.has("freight")) return VISUALS.export;
    if (active.has("wine") || active.has("glass")) return VISUALS.wine;
    if (active.has("produce") || active.has("wetlock")) return VISUALS.chill;
    return VISUALS.dry;
  }

  function updateBuild() {
    const vis = currentVisual();
    const img = document.getElementById("build-box");
    img.src = vis.image;
    const pops = document.getElementById("pops");
    pops.innerHTML = "";
    [...active].forEach((id, i) => {
      const item = [...ITEMS, ...FINISHES].find((x) => x.id === id);
      const span = document.createElement("span");
      span.textContent = item.label;
      span.style.left = `${8 + (i % 3) * 30}%`;
      span.style.top = `${10 + Math.floor(i / 3) * 28}%`;
      pops.appendChild(span);
    });
    const extras = (active.has("stamp") ? 0.35 : 0) + (active.has("wetlock") ? 0.8 : 0) + (active.has("gift") ? 0.6 : 0);
    const price = vis.price + extras;
    document.getElementById("build-readout").textContent = active.size ? `${vis.sku} · packed` : "Open kraft · choose cargo";
    document.getElementById("build-meta").textContent =
      `SKU ${vis.sku} · FLUTE ${vis.flute} · ${vis.journey} · UNIT $${price.toFixed(2)}`;
    updateBuild.price = price;
    updateBuild.vis = vis;
  }

  document.getElementById("add-pack").addEventListener("click", () => {
    const vis = updateBuild.vis || VISUALS.dry;
    CWQuote.add({
      sku: vis.sku,
      name: "Custom pack",
      qty: 1,
      price: updateBuild.price || vis.price,
      note: [...active].join(", ") || "open kraft",
    });
    refreshQuote();
    openDrawer();
  });

  const filtersEl = document.getElementById("filters");
  ["ALL", "WET/CHILLED", "DRY", "DOMESTIC", "EXPORT", "GIFT"].forEach((name) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    if (name === "ALL") b.classList.add("active");
    b.addEventListener("click", () => {
      filter = name;
      [...filtersEl.children].forEach((el) => el.classList.toggle("active", el === b));
      renderCatalog();
    });
    filtersEl.appendChild(b);
  });

  function dim(box) {
    const vals = unit === "cm" ? [box.l / 10, box.w / 10, box.h / 10] : [box.l, box.w, box.h];
    return `${vals[0]} × ${vals[1]} × ${vals[2]} ${unit}`;
  }
  function matches(box) {
    if (filter === "ALL") return true;
    if (filter === "WET/CHILLED") return box.wet === "wet";
    if (filter === "DRY") return box.wet === "dry";
    if (filter === "DOMESTIC") return box.journey === "domestic";
    if (filter === "EXPORT") return box.journey === "export";
    if (filter === "GIFT") return box.gift;
    return true;
  }
  function renderCatalog() {
    const cards = document.getElementById("cards");
    cards.innerHTML = "";
    CW_CATALOG.filter(matches).forEach((box) => {
      const el = document.createElement("article");
      el.className = "card";
      el.innerHTML = `<img src="${box.image}" alt="${box.name}" /><h3>${box.name}</h3><p>${box.sku} · ${dim(box)} · ${box.flute} · ${box.wet} · ${box.journey}</p>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "ADD TO QUOTE";
      btn.addEventListener("click", () => {
        CWQuote.add({ sku: box.sku, name: box.name, qty: 1, price: box.price, note: dim(box) });
        refreshQuote();
      });
      el.appendChild(btn);
      cards.appendChild(el);
    });
  }

  document.querySelectorAll(".units button").forEach((btn) => {
    btn.addEventListener("click", () => {
      unit = btn.dataset.unit;
      document.querySelectorAll(".units button").forEach((el) => el.classList.toggle("active", el === btn));
      renderCatalog();
    });
  });

  function refreshQuote() {
    document.getElementById("quote-count").textContent = String(CWQuote.count());
    const lines = document.getElementById("drawer-lines");
    const items = CWQuote.read();
    lines.innerHTML = items.length
      ? items.map((item) => `<div class="drawer-line">${item.sku} · ${item.name} × ${item.qty}<br>${item.note || ""}</div>`).join("")
      : `<p>No cartons yet.</p>`;
  }
  function openDrawer() {
    refreshQuote();
    document.getElementById("drawer").hidden = false;
    document.getElementById("drawer-back").hidden = false;
  }
  function closeDrawer() {
    document.getElementById("drawer").hidden = true;
    document.getElementById("drawer-back").hidden = true;
  }
  document.getElementById("open-quote").addEventListener("click", openDrawer);
  document.getElementById("close-quote").addEventListener("click", closeDrawer);
  document.getElementById("drawer-back").addEventListener("click", closeDrawer);
  document.getElementById("copy-brief").addEventListener("click", () => CWQuote.copy());
  document.getElementById("download-brief").addEventListener("click", () => CWQuote.download());

  window.addEventListener("pointermove", (e) => {
    const cx = (e.clientX / window.innerWidth - 0.5) * 2;
    const cy = (e.clientY / window.innerHeight - 0.5) * 2;
    document.querySelectorAll(".tag").forEach((tag) => {
      const d = Number(tag.dataset.depth) * 80;
      tag.style.transform = `translate(${cx * d}px, ${cy * d}px)`;
    });
  });

  const syncHeroChrome = () => {
    document.body.classList.toggle("is-past-hero", window.scrollY > hero.offsetHeight * 0.28);
  };
  window.addEventListener("scroll", syncHeroChrome, { passive: true });
  syncHeroChrome();

  setMood(0);
  updateBuild();
  renderCatalog();
  refreshQuote();
})();
