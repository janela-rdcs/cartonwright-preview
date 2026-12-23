const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const look = document.body.dataset.look;
const phone = window.matchMedia("(max-width: 860px)");

const studioLines = {
  diagonal: ["Packing", "Cartons for posting, freight and cellar-door dispatch."],
  0: ["Blank", "A flat carton, ready to fold."],
  1: ["Formed", "Walls up, flaps still open."],
  2: ["Open", "The carton stands open for packing."],
  3: ["Filled", "Goods packed with void fill."],
  4: ["Closed", "Flaps closed on the seam."],
  5: ["Taped", "Paper tape across the seam."],
  overhead: ["Range", "Mailers, a tube and blanks for smaller goods."],
  shipper: ["Shipper", "Six bottles, held apart by dividers."],
};

function show(nodes, beat) {
  nodes.forEach((node) => {
    const active = node.dataset.beat === String(beat);
    node.classList.toggle("is-active", active);
    if (node.tagName === "IMG") node.alt = active ? node.dataset.alt || node.alt : "";
  });
}

function swap(nodes, beat, done) {
  const outgoing = nodes.filter((node) => node.classList.contains("is-active") && node.dataset.beat !== String(beat));
  outgoing.forEach((node) => node.classList.remove("is-active"));
  window.setTimeout(() => {
    show(nodes, beat);
    done?.();
  }, reduced ? 0 : 280);
}

function rememberAlts(shots) {
  shots.forEach((shot) => {
    if (shot.alt) shot.dataset.alt = shot.alt;
  });
}

function startStudio() {
  const stage = document.querySelector(".stage");
  const shots = [...document.querySelectorAll(".shot")];
  const caption = document.querySelector(".caption");
  rememberAlts(shots);
  const paint = (beat) => {
    show(shots, beat);
    const line = studioLines[beat];
    caption.innerHTML = `<span>${line[0]}</span> ${line[1]}`;
  };
  if (reduced) {
    paint("diagonal");
    return;
  }
  const beats = ["diagonal", "0", "1", "2", "3", "4", "5", "overhead", "shipper"];
  let index = 0;
  let bridging = false;
  paint("diagonal");
  window.setInterval(() => {
    if (bridging) return;
    const next = beats[(index + 1) % beats.length];
    bridging = true;
    if (beats[index] === "0" && next === "1") stage.classList.add("is-bridging");
    swap(shots, next, () => {
      index = (index + 1) % beats.length;
      const line = studioLines[next];
      caption.innerHTML = `<span>${line[0]}</span> ${line[1]}`;
      stage.classList.remove("is-bridging");
      bridging = false;
    });
  }, 2200);
}

function startInk() {
  const root = document.querySelector(".ink");
  const shots = [...document.querySelectorAll(".shot")];
  const caption = document.querySelector(".caption");
  const lines = {
    family: "Cartons ready to pack",
    "family-alt": "The same cartons, ready for a quote",
    mailer: "Die-cut mailer for smaller goods",
    shipper: "Six bottles, held apart by dividers",
    gift: "Gift box with tissue and ribbon",
  };
  rememberAlts(shots);
  const beats = () => (phone.matches
    ? ["family", "mailer", "shipper", "gift"]
    : ["family", "family-alt", "mailer", "shipper", "gift"]);
  if (reduced) {
    show(shots, "family");
    caption.textContent = lines.family;
    return;
  }
  let index = 0;
  show(shots, "family");
  window.setInterval(() => {
    const order = beats();
    const next = order[(index + 1) % order.length];
    const advance = () => {
      swap(shots, next, () => {
        index = (index + 1) % order.length;
        caption.textContent = lines[next];
        root.classList.remove("is-sweep");
        void root.offsetWidth;
        root.classList.add("is-sweep");
      });
    };
    if (order[index] === "family" || order[index] === "family-alt") {
      root.classList.add("is-dipping");
      window.setTimeout(() => {
        advance();
        root.classList.remove("is-dipping");
      }, 280);
      return;
    }
    advance();
  }, 2400);
}

function startRegion() {
  const slides = [...document.querySelectorAll(".slide")];
  const beats = [...document.querySelectorAll(".beats li")];
  if (reduced) return;
  let index = 0;
  let swapping = false;
  window.setInterval(() => {
    if (swapping) return;
    swapping = true;
    slides[index].classList.remove("is-active");
    window.setTimeout(() => {
      slides.forEach((slide) => slide.classList.remove("is-leaving"));
      index = (index + 1) % slides.length;
      slides[index].classList.add("is-active");
      beats.forEach((beat, beatIndex) => beat.classList.toggle("is-active", beatIndex === index));
      swapping = false;
    }, 280);
  }, 3200);
}

if (look === "studio") startStudio();
if (look === "ink") startInk();
if (look === "region") startRegion();
