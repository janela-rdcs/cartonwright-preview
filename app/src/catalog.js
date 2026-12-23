export const BUSINESS = {
  name: "Cartonwright",
  legalName: "[Legal entity name to be confirmed]",
  place: "Albury Wodonga",
  region: "Murray, North East Victoria and the Riverina",
  abn: "[ABN to be confirmed]",
  address: "[Street address to be confirmed], Albury Wodonga NSW / VIC",
  phone: "[Phone to be confirmed]",
  email: "[Email to be confirmed]",
  hours: "[Trading hours to be confirmed]",
  demoEmail: "quotes@cartonwright.example",
};

export const BOXES = [
  {
    id: "rsc-s",
    sku: "CW-RSC-S",
    name: "Small RSC carton",
    family: "Shipping",
    image: "./images/cards/rsc.webp",
    summary: "Everyday taped cube for dry dispatch around Albury Wodonga.",
    l: 300, w: 200, h: 150,
    flute: "C-flute",
    ect: 32,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 12,
    price: 1.15,
    pallet: false,
  },
  {
    id: "rsc-m",
    sku: "CW-RSC-M",
    name: "Medium RSC carton",
    family: "Shipping",
    image: "./images/cards/fol.webp",
    summary: "Full-overlap option for stacked dry goods and general freight.",
    l: 450, w: 350, h: 300,
    flute: "C-flute",
    ect: 32,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 18,
    price: 1.85,
    pallet: false,
  },
  {
    id: "rsc-l",
    sku: "CW-RSC-L",
    name: "Large moving carton",
    family: "Storage",
    image: "./images/cards/moving.webp",
    summary: "Household and warehouse cube with optional hand holes at quote stage.",
    l: 600, w: 400, h: 400,
    flute: "C-flute",
    ect: 32,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 20,
    price: 2.65,
    pallet: false,
  },
  {
    id: "mailer",
    sku: "CW-MLR-E",
    name: "Self-locking mailer",
    family: "Postal",
    image: "./images/cards/mailer.webp",
    summary: "Die-cut ecommerce mailer that closes without tape.",
    l: 310, w: 220, h: 100,
    flute: "E-flute",
    ect: 23,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 5,
    price: 0.95,
    pallet: false,
  },
  {
    id: "apparel",
    sku: "CW-APP-E",
    name: "Apparel mailer",
    family: "Postal",
    image: "./images/cards/apparel.webp",
    summary: "Wide, low mailer for folded clothing and soft retail goods.",
    l: 400, w: 300, h: 80,
    flute: "E-flute",
    ect: 23,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: true,
    maxKg: 4,
    price: 1.05,
    pallet: false,
  },
  {
    id: "wine-6",
    sku: "CW-WIN-6",
    name: "Six-bottle shipper",
    family: "Wine",
    image: "./images/cards/wine-6.webp",
    summary: "Six-cell divider carton for cellar door and domestic freight.",
    l: 340, w: 230, h: 390,
    flute: "BC double wall",
    ect: 44,
    wall: "double",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 12,
    price: 4.4,
    pallet: false,
  },
  {
    id: "wine-12",
    sku: "CW-WIN-12",
    name: "Twelve-bottle shipper",
    family: "Wine",
    image: "./images/cards/wine-12.webp",
    summary: "Trade and export twelve-cell shipper with a heavier board.",
    l: 450, w: 340, h: 390,
    flute: "BC double wall",
    ect: 48,
    wall: "double",
    wet: "dry",
    journey: "overseas",
    gift: false,
    maxKg: 22,
    price: 6.8,
    pallet: false,
  },
  {
    id: "divider",
    sku: "CW-DIV-B",
    name: "Glassware divider carton",
    family: "Protective",
    image: "./images/cards/divider.webp",
    summary: "Corrugated cells keep jars and glass from touching in transit.",
    l: 400, w: 300, h: 200,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 12,
    price: 3.1,
    pallet: false,
  },
  {
    id: "produce",
    sku: "CW-PRD-B",
    name: "Telescope produce tray",
    family: "Horticulture",
    image: "./images/cards/produce.webp",
    summary: "Shallow ventilated tray for orchard fruit. Wet packs still need a liner.",
    l: 500, w: 300, h: 150,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "wet",
    journey: "domestic",
    gift: false,
    maxKg: 10,
    price: 1.7,
    pallet: false,
  },
  {
    id: "chilled",
    sku: "CW-CHL-BC",
    name: "Liner-ready chilled carton",
    family: "Cold chain",
    image: "./images/cards/chilled.webp",
    summary: "Double-wall carton sized for an insulated liner and coolant.",
    l: 400, w: 300, h: 250,
    flute: "BC double wall",
    ect: 44,
    wall: "double",
    wet: "wet",
    journey: "domestic",
    gift: false,
    maxKg: 15,
    price: 3.4,
    pallet: false,
  },
  {
    id: "coated",
    sku: "CW-WAX-B",
    name: "Moisture-barrier carton",
    family: "Moisture",
    image: "./images/cards/coated.webp",
    summary: "Coated board that resists brief damp. Not a waterproof pack.",
    l: 400, w: 300, h: 200,
    flute: "B-flute coated",
    ect: 29,
    wall: "single",
    wet: "wet",
    journey: "domestic",
    gift: false,
    maxKg: 12,
    price: 2.35,
    pallet: false,
  },
  {
    id: "double",
    sku: "CW-DBL-BC",
    name: "Double-wall freight carton",
    family: "Heavy",
    image: "./images/cards/double.webp",
    summary: "Two flute layers for heavier goods and longer Hume Highway runs.",
    l: 500, w: 400, h: 400,
    flute: "BC double wall",
    ect: 44,
    wall: "double",
    wet: "dry",
    journey: "overseas",
    gift: false,
    maxKg: 30,
    price: 4.9,
    pallet: false,
  },
  {
    id: "export",
    sku: "CW-EXP-BC",
    name: "Overseas export carton",
    family: "Export",
    image: "./images/cards/export.webp",
    summary: "Double-wall shipper specified for repeated handling on air and sea freight.",
    l: 600, w: 400, h: 400,
    flute: "BC double wall",
    ect: 48,
    wall: "double",
    wet: "dry",
    journey: "overseas",
    gift: false,
    maxKg: 25,
    price: 5.6,
    pallet: false,
  },
  {
    id: "triple",
    sku: "CW-TRP-AAC",
    name: "Triple-wall export crate",
    family: "Heavy",
    image: "./images/cards/triple.webp",
    summary: "Pallet-scale triple wall for dense parts and long export handling.",
    l: 800, w: 600, h: 600,
    flute: "AAC triple wall",
    ect: 67,
    wall: "triple",
    wet: "dry",
    journey: "overseas",
    gift: false,
    maxKg: 60,
    price: 14.5,
    pallet: true,
  },
  {
    id: "gift-tuck",
    sku: "CW-GFT-T",
    name: "Tuck-top gift carton",
    family: "Gift",
    image: "./images/cards/gift-tuck.webp",
    summary: "Presentation carton with a tuck lid for dry retail gifts.",
    l: 240, w: 180, h: 80,
    flute: "E-flute",
    ect: 23,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: true,
    maxKg: 3,
    price: 1.45,
    pallet: false,
  },
  {
    id: "gift-rigid",
    sku: "CW-GFT-M",
    name: "Rigid magnetic gift box",
    family: "Gift",
    image: "./images/cards/gift.webp",
    summary: "Lid-and-base gift box with tissue, ribbon and a magnetic close.",
    l: 280, w: 220, h: 120,
    flute: "Rigid board",
    ect: 0,
    wall: "rigid",
    wet: "dry",
    journey: "domestic",
    gift: true,
    maxKg: 3,
    price: 4.2,
    pallet: false,
  },
  {
    id: "hamper",
    sku: "CW-HMP-B",
    name: "Hamper gift carton",
    family: "Gift",
    image: "./images/cards/hamper.webp",
    summary: "Deeper presentation carton for preserves, cellar door and mixed dry gifts.",
    l: 360, w: 260, h: 200,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: true,
    maxKg: 8,
    price: 2.9,
    pallet: false,
  },
  {
    id: "telescopic",
    sku: "CW-TEL-B",
    name: "Telescopic lid carton",
    family: "Shipping",
    image: "./images/cards/telescopic.webp",
    summary: "Two-piece lid and base for packed heights that vary.",
    l: 400, w: 300, h: 120,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: true,
    maxKg: 12,
    price: 2.15,
    pallet: false,
  },
  {
    id: "archive",
    sku: "CW-ARC-B",
    name: "Archive storage carton",
    family: "Storage",
    image: "./images/cards/archive.webp",
    summary: "Lidded record box for documents and flat-packed office files.",
    l: 400, w: 320, h: 270,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 10,
    price: 2.4,
    pallet: false,
  },
  {
    id: "flatpack",
    sku: "CW-FLT-B",
    name: "Flat-pack folder",
    family: "Shipping",
    image: "./images/cards/folder.webp",
    summary: "Five-panel wrap for prints, frames and goods that dislike a cube.",
    l: 800, w: 500, h: 50,
    flute: "B-flute",
    ect: 29,
    wall: "single",
    wet: "dry",
    journey: "domestic",
    gift: false,
    maxKg: 10,
    price: 2.05,
    pallet: false,
  },
];

export const FILTERS = [
  { id: "all", label: "All" },
  { id: "wet", label: "Wet / Chilled" },
  { id: "dry", label: "Dry" },
  { id: "domestic", label: "Domestic" },
  { id: "overseas", label: "Overseas Export" },
  { id: "gift", label: "Gift Packaging" },
];

export function matchesFilter(box, filter) {
  if (filter === "all") return true;
  if (filter === "wet") return box.wet === "wet";
  if (filter === "dry") return box.wet === "dry";
  if (filter === "domestic") return box.journey === "domestic";
  if (filter === "overseas") return box.journey === "overseas";
  if (filter === "gift") return box.gift;
  return true;
}

export function formatSize(box, unit) {
  if (unit === "cm") {
    const n = (v) => {
      const x = Math.round(v / 10 * 10) / 10;
      return Number.isInteger(x) ? String(x) : x.toFixed(1);
    };
    return `${n(box.l)} × ${n(box.w)} × ${n(box.h)} cm`;
  }
  return `${box.l} × ${box.w} × ${box.h} mm`;
}

export const BUILDER_ITEMS = [
  { id: "wine", label: "Wine Bottles (6)", cargo: "wine", sku: "CW-WIN-6" },
  { id: "jars", label: "Honey & Jam Jars", cargo: "jars", sku: "CW-DIV-B" },
  { id: "produce", label: "Chilled Wet Produce", cargo: "produce", sku: "CW-CHL-BC" },
  { id: "glass", label: "Fragile Glassware", cargo: "glass", sku: "CW-DIV-B" },
  { id: "parts", label: "Heavy Industrial Parts", cargo: "parts", sku: "CW-TRP-AAC" },
  { id: "apparel", label: "Soft Apparel / Retail", cargo: "apparel", sku: "CW-APP-E" },
];

export const BUILDER_FINISHES = [
  { id: "wet", label: "Cold-Room / Wet Barrier" },
  { id: "export", label: "Overseas Air/Sea Export" },
  { id: "gift", label: "Gift Tissue & Ribbon" },
  { id: "print", label: "1-Colour Brand Stamp" },
];

export function recommendBuild(items, finishes) {
  const has = (id) => items.includes(id);
  const fin = (id) => finishes.includes(id);
  let sku = "CW-RSC-M";
  let flute = "C";
  let maxKg = 18;
  let wall = "single wall";
  let note = "Everyday dry dispatch.";

  if (has("apparel") && items.length === 1 && !fin("export") && !fin("wet")) {
    sku = "CW-APP-E"; flute = "E"; maxKg = 4; wall = "E-flute mailer"; note = "Self-locking postal pack.";
  }
  if (has("jars") || has("glass")) {
    sku = "CW-DIV-B"; flute = "B"; maxKg = 12; wall = "B-flute with cells"; note = "Dividers keep glass apart.";
  }
  if (has("wine")) {
    sku = "CW-WIN-6"; flute = "BC"; maxKg = 12; wall = "double wall"; note = "Six-cell bottle shipper.";
  }
  if (has("produce") || fin("wet")) {
    sku = has("produce") ? "CW-CHL-BC" : "CW-WAX-B";
    flute = has("produce") ? "BC" : "B";
    maxKg = has("produce") ? 15 : 12;
    wall = has("produce") ? "double wall + liner" : "coated moisture barrier";
    note = "Cardboard is not a fridge. Specify liner and coolant for chilled goods.";
  }
  if (has("parts") || fin("export")) {
    sku = has("parts") ? "CW-TRP-AAC" : "CW-EXP-BC";
    flute = has("parts") ? "ABC" : "BC";
    maxKg = has("parts") ? 60 : 25;
    wall = has("parts") ? "triple wall" : "double wall";
    note = "Heavier board for repeated handling and export freight.";
  }
  if (fin("gift") && !has("parts") && !fin("export") && !has("produce")) {
    sku = has("wine") ? "CW-WIN-6" : "CW-GFT-M";
    flute = has("wine") ? "BC" : "Rigid";
    maxKg = has("wine") ? 12 : 3;
    wall = has("wine") ? "double wall gift shipper" : "rigid lid and base";
    note = "Presentation pack. Add an outer shipper if it will be posted.";
  }

  const auspost = maxKg <= 22 && !has("parts");
  return {
    sku,
    flute,
    maxKg,
    wall,
    note,
    auspost: auspost ? "Australia Post parcel path possible" : "Freight / pallet path",
    exportReady: fin("export") || has("parts") || sku.includes("EXP") || sku.includes("TRP") ? "Export board specified" : "Domestic board",
    print: fin("print") ? "1-colour flexo stamp" : "Plain kraft",
  };
}

export function estimatePack({ qty, cargo, dest }) {
  const n = Math.min(2500, Math.max(25, Math.round(qty)));
  const map = {
    dry: { sku: "CW-RSC-M", flute: "C-flute RSC", price: 1.85, perLayer: 8, layers: 6 },
    wet: { sku: "CW-CHL-BC", flute: "Double-Wall BC", price: 3.4, perLayer: 6, layers: 5 },
    wine: { sku: "CW-WIN-6", flute: "BC wine shipper", price: 4.4, perLayer: 6, layers: 4 },
    gift: { sku: "CW-GFT-T", flute: "E-flute gift", price: 1.45, perLayer: 12, layers: 8 },
  };
  const spec = map[cargo] || map.dry;
  let price = spec.price;
  if (dest === "export") price *= 1.18;
  if (dest === "local") price *= 0.96;
  if (n >= 500) price *= 0.92;
  if (n >= 1200) price *= 0.88;
  const perPallet = spec.perLayer * spec.layers;
  const pallets = Math.max(1, Math.ceil(n / perPallet));
  const layersUsed = Math.min(spec.layers, Math.ceil(n / spec.perLayer));
  return {
    qty: n,
    sku: spec.sku,
    flute: spec.flute,
    price: Math.round(price * 100) / 100,
    pallets,
    perLayer: spec.perLayer,
    layers: spec.layers,
    layersUsed,
    perPallet,
    total: Math.round(price * n * 100) / 100,
    destLabel: dest === "export" ? "overseas export" : dest === "local" ? "Albury-Wodonga local" : "Australia domestic",
    cargoLabel: cargo === "wet" ? "chilled produce" : cargo === "wine" ? "wine & glass" : cargo === "gift" ? "gift retail" : "dry goods",
  };
}

const ESTIMATE_PALLET_RATES = {
  "CW-RSC-M": 48,
  "CW-CHL-BC": 30,
  "CW-WIN-6": 24,
  "CW-GFT-T": 96,
};

export function cartonsPerPallet(sku) {
  if (ESTIMATE_PALLET_RATES[sku]) return ESTIMATE_PALLET_RATES[sku];
  const box = BOXES.find((item) => item.sku === sku);
  if (!box) return 40;
  const usable = 1145;
  const perLayer = Math.max(1, Math.floor(usable / box.l) * Math.floor(usable / box.w));
  const layers = Math.max(1, Math.floor(1200 / Math.max(box.h, 40)));
  return perLayer * layers;
}

export function palletsForLines(lines) {
  if (!lines.length) return 0;
  return lines.reduce((total, line) => total + Math.max(1, Math.ceil(line.qty / cartonsPerPallet(line.sku))), 0);
}
