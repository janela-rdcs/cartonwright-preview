(function () {
  const script = document.currentScript;
  const base = (script && script.getAttribute("data-base")) || "./";
  const current = (script && script.getAttribute("data-current")) || "";
  const items = [
    { id: "showroom", label: "3D Showroom", href: base },
    { id: "offline", label: "OFFLINE", href: base + "offline/" },
    { id: "pop", label: "Colour-Snap", href: base + "pop/" },
    { id: "editorial", label: "Editorial", href: base + "editorial/" },
    { id: "v1", label: "v1", href: base + "v1/" },
  ];

  const root = document.createElement("div");
  root.className = "cw-switch";
  root.innerHTML =
    '<button class="cw-switch-toggle" type="button" aria-expanded="false" aria-controls="cw-switch-nav">Versions</button>' +
    '<nav class="cw-switch-nav" id="cw-switch-nav" aria-label="Cartonwright versions"></nav>';
  const nav = root.querySelector(".cw-switch-nav");
  items.forEach((item) => {
    const a = document.createElement("a");
    a.href = item.href;
    a.textContent = item.label;
    if (item.id === current) a.setAttribute("aria-current", "page");
    nav.appendChild(a);
  });
  const toggle = root.querySelector(".cw-switch-toggle");
  toggle.addEventListener("click", () => {
    const open = root.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      root.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
  document.body.appendChild(root);
})();
