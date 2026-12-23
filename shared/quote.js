(function (global) {
  const KEY = "cartonwright-quote-docket";

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      const data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  function write(items) {
    localStorage.setItem(KEY, JSON.stringify(items));
    global.dispatchEvent(new CustomEvent("cw-quote-change", { detail: items }));
  }

  function count() {
    return read().reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  function add(entry) {
    const items = read();
    const existing = items.find((item) => item.sku === entry.sku && item.note === (entry.note || ""));
    if (existing) existing.qty += entry.qty || 1;
    else items.push({ ...entry, qty: entry.qty || 1, note: entry.note || "" });
    write(items);
    return items;
  }

  function clear() {
    write([]);
  }

  function brief() {
    const items = read();
    const lines = [
      "CARTONWRIGHT — ALBURY WODONGA",
      "Quote docket (placeholder preview, not an order)",
      "------------------------------------------------",
    ];
    if (!items.length) lines.push("No cartons on the docket.");
    items.forEach((item, i) => {
      lines.push(
        String(i + 1).padStart(2, "0") +
          "  " +
          item.sku +
          "  " +
          item.name +
          "  x" +
          item.qty +
          (item.price != null ? "  $" + Number(item.price).toFixed(2) : "")
      );
      if (item.note) lines.push("    " + item.note);
    });
    lines.push("------------------------------------------------");
    lines.push("Draft only. Australian Consumer Law draft terms apply.");
    return lines.join("\n");
  }

  function download() {
    const blob = new Blob([brief()], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cartonwright-quote-docket.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copy() {
    const text = brief();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // Clipboard permission can be denied; fall back to a selected textarea.
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  global.CWQuote = { read, write, count, add, clear, brief, download, copy, KEY };
})(window);
