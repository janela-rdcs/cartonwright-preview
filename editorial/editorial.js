(function () {
  const ROOMS = [
    {
      name: "Dispatch & Dry Cartons",
      image: "../inspo-assets/editorial-room-dispatch.webp",
      alt: "Sunlit dispatch room with stacked dry cartons",
      meta: "186 m² · 42 pallet capacity · RSC and mailer staging",
      specs: "Recommended: CW-RSC-STACK and CW-MLR-E. C-flute and E-flute, dry board, domestic Hume dispatch.",
    },
    {
      name: "Cool-Chain & Wet Barrier Bay",
      image: "../inspo-assets/editorial-room-coolchain.webp",
      alt: "Cool-chain bay with waxed produce cartons on pallets",
      meta: "94 m² · 18 pallet capacity · waxed wet-lock staging",
      specs: "Recommended: CW-WAX-CHILL and CW-CHILL. Moisture barrier board for chilled produce and cool-room dwell.",
    },
    {
      name: "Gift & Print Atelier",
      image: "../inspo-assets/editorial-room-gift-atelier.webp",
      alt: "Gift atelier table with rigid boxes, tissue and board samples",
      meta: "62 m² · sample benches · one-colour print proofs",
      specs: "Recommended: CW-GIFT-RIGID and CW-GIFT-BOW. Tissue, ribbon and quiet unboxing for cellar door and retail.",
    },
    {
      name: "Export & Pallet Dock",
      image: "../inspo-assets/editorial-hero-flute-macro.webp",
      alt: "Macro corrugated flute used for export board specification",
      meta: "140 m² · AU Standard 1165 × 1165 mm pallet bay · overseas rating",
      specs: "Recommended: CW-EXP-ABC. Triple-wall ABC flute, 71 ECT, strapped for export dwell and container freight.",
    },
  ];

  let room = 0;
  let unit = "mm";
  let filter = "ALL";

  function setRoom(i) {
    room = (i + ROOMS.length) % ROOMS.length;
    const data = ROOMS[room];
    const photo = document.getElementById("room-photo");
    photo.style.opacity = "0";
    setTimeout(() => {
      photo.src = data.image;
      photo.alt = data.alt;
      photo.style.opacity = "1";
    }, 180);
    document.getElementById("room-index").textContent = String(room + 1).padStart(2, "0");
    document.getElementById("room-name").textContent = data.name;
    document.getElementById("room-meta").textContent = data.meta;
    document.getElementById("room-specs").textContent = data.specs;
    document.querySelectorAll(".zone").forEach((zone) => {
      zone.classList.toggle("active", Number(zone.dataset.room) === room);
    });
  }

  document.querySelectorAll(".zone").forEach((zone) => {
    const go = () => setRoom(Number(zone.dataset.room));
    zone.addEventListener("click", go);
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
  });
  document.getElementById("prev-room").addEventListener("click", () => setRoom(room - 1));
  document.getElementById("next-room").addEventListener("click", () => setRoom(room + 1));

  const filtersEl = document.getElementById("filters");
  ["ALL", "DRY", "WET/CHILLED", "DOMESTIC", "OVERSEAS EXPORT", "GIFT"].forEach((name) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    if (name === "ALL") b.classList.add("active");
    b.addEventListener("click", () => {
      filter = name;
      [...filtersEl.children].forEach((el) => el.classList.toggle("active", el === b));
      renderArchive();
    });
    filtersEl.appendChild(b);
  });

  function dim(box) {
    const vals = unit === "cm" ? [box.l / 10, box.w / 10, box.h / 10] : [box.l, box.w, box.h];
    return `${vals[0]} × ${vals[1]} × ${vals[2]} ${unit}`;
  }
  function matches(box) {
    if (filter === "ALL") return true;
    if (filter === "DRY") return box.wet === "dry";
    if (filter === "WET/CHILLED") return box.wet === "wet";
    if (filter === "DOMESTIC") return box.journey === "domestic";
    if (filter === "OVERSEAS EXPORT") return box.journey === "export";
    if (filter === "GIFT") return box.gift;
    return true;
  }
  function renderArchive() {
    const grid = document.getElementById("archive-grid");
    grid.innerHTML = "";
    CW_CATALOG.filter(matches).forEach((box) => {
      const el = document.createElement("article");
      el.className = "piece";
      el.innerHTML = `<img src="${box.image}" alt="${box.name}" /><h3>${box.name}</h3><p>${box.summary} ${dim(box)} · ${box.flute}.</p>`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Add to quote";
      btn.addEventListener("click", () => {
        CWQuote.add({ sku: box.sku, name: box.name, qty: 1, price: box.price, note: dim(box) });
        refreshQuote();
      });
      el.appendChild(btn);
      grid.appendChild(el);
    });
  }

  document.querySelectorAll(".units button").forEach((btn) => {
    btn.addEventListener("click", () => {
      unit = btn.dataset.unit;
      document.querySelectorAll(".units button").forEach((el) => el.classList.toggle("active", el === btn));
      renderArchive();
    });
  });

  function refreshQuote() {
    const items = CWQuote.read();
    document.getElementById("drawer-lines").innerHTML = items.length
      ? items.map((item) => `<div class="drawer-line">${item.name} · ${item.sku} × ${item.qty}<br>${item.note || ""}</div>`).join("")
      : "<p>The docket is empty.</p>";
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

  const hero = document.getElementById("hero");
  const syncNav = () => {
    document.body.classList.toggle("is-scrolled", window.scrollY > hero.offsetHeight * 0.62);
  };
  window.addEventListener("scroll", syncNav, { passive: true });
  syncNav();

  setRoom(0);
  renderArchive();
})();
