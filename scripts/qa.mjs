import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const base = process.env.QA_URL || "http://127.0.0.1:8080/";
const out = resolve("qa-output");
mkdirSync(out, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];

function fail(msg) {
  throw new Error(msg);
}

async function canvasHasSubject(page) {
  return page.evaluate(() => {
    const canvas = document.getElementById("stage");
    if (!canvas || canvas.style.display === "none") return false;
    const probe = document.createElement("canvas");
    probe.width = 80;
    probe.height = 50;
    const ctx = probe.getContext("2d");
    ctx.drawImage(canvas, 0, 0, 80, 50);
    const data = ctx.getImageData(0, 0, 80, 50).data;
    let warm = 0;
    let lit = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (r > 90 && r > g && g > b && r - b > 18) warm += 1;
      if (r > 70 || g > 60 || b > 50) lit += 1;
    }
    return warm > 40 || lit > 80;
  });
}

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--ignore-gpu-blocklist"],
});

const report = [];

for (const vp of viewports) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  const errors = [];
  page.on("pageerror", (err) => errors.push(String(err)));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForFunction(() => {
    const canvas = document.getElementById("stage");
    return canvas && canvas.width > 0;
  });
  await page.waitForTimeout(1400);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (overflow) fail(`${vp.name}: horizontal overflow on load`);

  const canvas = await page.locator("#stage").count();
  if (!canvas) fail(`${vp.name}: missing 3D canvas`);
  if (!(await canvasHasSubject(page))) fail(`${vp.name}: hero canvas missing kraft carton`);
  const gaugeReadout = await page.locator("#gauge .readout").evaluate((el) => {
    const cs = getComputedStyle(el);
    return { bg: cs.backgroundColor, color: cs.color };
  });
  if (gaugeReadout.bg !== "rgba(0, 0, 0, 0)" && gaugeReadout.bg !== "transparent") {
    fail(`${vp.name}: ECT gauge readout is covered by ${gaugeReadout.bg}`);
  }
  if (gaugeReadout.color !== "rgb(24, 22, 20)") fail(`${vp.name}: ECT gauge readout contrast is ${gaugeReadout.color}`);

  await page.screenshot({ path: resolve(out, `${vp.name}-hero.png`) });

  const storyHeight = await page.evaluate(() => document.getElementById("showroom").offsetHeight);
  const vh = vp.height;
  const chapters = [
    { p: 0.2, kicker: "01 FLAT" },
    { p: 0.38, kicker: "02 FOLDED" },
    { p: 0.56, kicker: "03 PACKED" },
    { p: 0.78, kicker: "04 SEALED" },
    { p: 0.92, kicker: "05 SHIPPED" },
  ];
  for (const [i, chapter] of chapters.entries()) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round((storyHeight - vh) * chapter.p));
    await page.waitForTimeout(1100);
    const sticky = await page.evaluate(() => {
      const stage = document.getElementById("story-stage").getBoundingClientRect();
      return Math.abs(stage.top) < 2 && stage.height > window.innerHeight * 0.9;
    });
    if (!sticky) fail(`${vp.name}: story stage is not pinned during chapter ${i + 1}`);
    if (chapter.kicker !== "05 SHIPPED") {
      const kicker = await page.locator("#chapter-kicker").innerText();
      if (kicker !== chapter.kicker) fail(`${vp.name}: expected ${chapter.kicker}, got ${kicker}`);
      if (!(await page.locator("#chapter.show").count())) fail(`${vp.name}: chapter label hidden`);
    } else {
      if (!(await page.locator("#shipped.show").count())) fail(`${vp.name}: shipped wipe missing`);
      const dark = await page.evaluate(() => document.getElementById("story-stage").classList.contains("is-dark"));
      if (!dark) fail(`${vp.name}: dark freight mode missing`);
    }
    if (!(await canvasHasSubject(page))) fail(`${vp.name}: chapter ${i + 1} canvas missing carton`);
    await page.screenshot({ path: resolve(out, `${vp.name}-chapter-${i + 1}.png`) });
  }

  await page.evaluate(() => document.getElementById("rail").scrollIntoView({ block: "start" }));
  await page.waitForTimeout(300);
  const railClear = await page.evaluate(() => {
    const stage = document.getElementById("story-stage").getBoundingClientRect();
    const rail = document.getElementById("rail").getBoundingClientRect();
    return stage.bottom <= rail.top + 2 && stage.bottom <= 8;
  });
  if (!railClear) fail(`${vp.name}: dark story stage still covers the rail`);
  const gaugeHidden = await page.evaluate(() => {
    const gauge = document.getElementById("gauge");
    const r = gauge.getBoundingClientRect();
    return Number(getComputedStyle(gauge).opacity) < 0.05 || r.bottom < 0 || r.top > window.innerHeight;
  });
  if (!gaugeHidden) fail(`${vp.name}: ECT gauge still visible over the rail`);
  await page.screenshot({ path: resolve(out, `${vp.name}-rail.png`) });

  const cards = page.locator(".rail-card");
  if ((await cards.count()) < 16) fail(`${vp.name}: expected at least 16 rail boxes`);
  await cards.nth(5).hover();
  await cards.nth(5).click();
  await page.waitForTimeout(400);
  if (!(await page.locator("#focus-layer.show").count())) fail(`${vp.name}: focus layer did not open`);
  const hang = await page.locator("#hang-tag").innerText();
  if (!hang.includes("CW-")) fail(`${vp.name}: hanging spec tag missing`);
  const focusVisible = await page.locator("#focus-layer.show").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 200 && r.height > 200 && r.top < 40;
  });
  if (!focusVisible) fail(`${vp.name}: focus layer is not covering the viewport`);
  await page.screenshot({ path: resolve(out, `${vp.name}-focus.png`) });
  await page.locator("#close-focus").click();

  await page.locator('[data-view="grid"]').click();
  await page.waitForTimeout(250);
  if (!(await page.locator("#grid.show").count())) fail(`${vp.name}: grid did not show`);
  await page.locator('[data-filter="gift"]').click();
  await page.waitForTimeout(200);
  await page.locator("[data-compare]").nth(0).click();
  await page.locator("[data-compare]").nth(1).click();
  if (!(await page.locator("#compare-tray.show").count())) fail(`${vp.name}: compare tray missing`);
  await page.screenshot({ path: resolve(out, `${vp.name}-grid.png`) });

  await page.evaluate(() => document.getElementById("builder").scrollIntoView({ block: "start" }));
  await page.waitForTimeout(200);
  await page.locator('[data-item="wine"]').click();
  await page.locator('[data-finish="gift"]').click();
  await page.waitForTimeout(300);
  const readout = await page.locator("#build-readout").innerText();
  if (!readout.includes("SKU")) fail(`${vp.name}: builder readout missing SKU`);
  const builderClear = await page.evaluate(() => {
    const nav = document.querySelector(".topbar").getBoundingClientRect();
    const box = document.getElementById("iso-box").getBoundingClientRect();
    return box.top >= nav.bottom - 4 && box.height > 80;
  });
  if (!builderClear) fail(`${vp.name}: pack builder carton is covered by the top bar`);
  await page.screenshot({ path: resolve(out, `${vp.name}-builder.png`) });

  await page.evaluate(() => document.getElementById("estimator").scrollIntoView({ block: "start" }));
  await page.locator("#cargo-pill").click();
  const slider = page.locator("#wave-slider");
  const box = await slider.boundingBox();
  await page.mouse.click(box.x + box.width * 0.4, box.y + box.height / 2);
  await page.waitForTimeout(200);
  await page.locator("#pallet").scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(out, `${vp.name}-estimator.png`) });

  const estimatePallets = await page.locator("#pallet-copy").innerText();
  const palletMatch = estimatePallets.match(/(\d+)\s+pallets?/);
  if (!palletMatch) fail(`${vp.name}: estimator pallet copy missing count`);
  await page.locator("#add-estimate").click();
  await page.locator("#open-slip").click();
  await page.waitForTimeout(700);
  if (!(await page.locator("#slip.open").count())) fail(`${vp.name}: packing slip did not open`);
  const slipOnTop = await page.evaluate(() => {
    const slip = document.getElementById("slip").getBoundingClientRect();
    const x = Math.min(window.innerWidth - 12, slip.left + 24);
    const y = Math.min(window.innerHeight - 12, slip.top + 28);
    const el = document.elementFromPoint(x, y);
    return !!(el && el.closest("#slip"));
  });
  if (!slipOnTop) fail(`${vp.name}: packing slip is covered by another layer`);
  const slipText = await page.locator("#docket").innerText();
  if (!slipText.includes(palletMatch[1])) fail(`${vp.name}: packing slip pallet count ${slipText} does not match estimator ${palletMatch[1]}`);
  await page.screenshot({ path: resolve(out, `${vp.name}-slip.png`) });
  await page.locator("#close-slip").click();

  await page.goto(new URL("terms.html", base).href, { waitUntil: "networkidle" });
  await page.screenshot({ path: resolve(out, `${vp.name}-terms.png`) });
  await page.goto(new URL("privacy.html", base).href, { waitUntil: "networkidle" });
  await page.goto(new URL("guide.html", base).href, { waitUntil: "networkidle" });
  await page.goto(new URL("faq.html", base).href, { waitUntil: "networkidle" });
  await page.goto(new URL("v1/", base).href, { waitUntil: "networkidle" });

  const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  if (overflow2) fail(`${vp.name}: horizontal overflow on v1`);

  if (errors.length) fail(`${vp.name} console errors:\n${errors.join("\n")}`);
  report.push(`${vp.name}: ok`);
  await page.close();
}

await browser.close();
console.log(report.join("\n"));
console.log(`Screenshots in ${out}`);
