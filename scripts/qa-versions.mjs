import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const base = process.env.QA_URL || "http://127.0.0.1:8080/";
const out = resolve(process.env.QA_OUT || "/opt/cursor/artifacts");
mkdirSync(out, { recursive: true });

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

function fail(msg) {
  throw new Error(msg);
}

async function auditPage(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  if (overflow) fail(`${label}: horizontal overflow`);
  const broken = await page.evaluate(() =>
    [...document.images]
      .filter((img) => img.offsetParent !== null || img.closest(".hero, .cluster, .gallery, .hero-stage, .build-center"))
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src)
  );
  if (broken.length) fail(`${label}: broken images ${broken.join(", ")}`);
}

async function allImagesOk(page, label) {
  const broken = await page.evaluate(async () => {
    const imgs = [...document.images];
    await Promise.all(
      imgs.map(
        (img) =>
          img.complete ||
          new Promise((res) => {
            img.addEventListener("load", res, { once: true });
            img.addEventListener("error", res, { once: true });
          })
      )
    );
    return imgs.filter((img) => img.naturalWidth === 0).map((img) => img.getAttribute("src"));
  });
  if (broken.length) fail(`${label}: naturalWidth 0 for ${broken.join(", ")}`);
}

const browser = await chromium.launch();
const report = [];

for (const vp of viewports) {
  for (const version of ["offline", "pop", "editorial"]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on("pageerror", (err) => errors.push(String(err)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const url = new URL(`${version}/`, base).href;
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    await page.waitForTimeout(700);
    await allImagesOk(page, `${vp.name} ${version}`);
    await auditPage(page, `${vp.name} ${version} load`);
    await page.screenshot({ path: resolve(out, `${version}_${vp.name}_hero.png`), fullPage: false });

    if (version === "offline") {
      await page.mouse.wheel(0, 800);
      await page.waitForTimeout(500);
      const title = await page.locator("#look-title").textContent();
      if (!title.includes("WINE")) fail(`${vp.name} offline: wheel did not advance look (${title})`);
      await page.waitForTimeout(650);
      await page.locator(".hotspot[data-hot='0']").click({ force: true });
      await page.waitForTimeout(200);
      const tip = await page.locator("#tooltip").textContent();
      if (!tip) fail(`${vp.name} offline: hotspot tooltip empty`);
      await page.locator("#inspect").click();
      await page.waitForTimeout(250);
      if (await page.locator("#receipt").isHidden()) fail(`${vp.name} offline: receipt did not open`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_receipt.png`) });
      await page.locator("#add-slip").click();
      const slip = await page.locator("#slip-count").textContent();
      if (slip === "00") fail(`${vp.name} offline: slip count did not update`);
      await page.locator("#close-receipt").click();
      await page.locator("#open-index").click();
      if (await page.locator("#index-panel").isHidden()) fail(`${vp.name} offline: index did not open`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_index.png`) });
      await page.locator("#index-list button").nth(2).click();
      await page.locator("#open-grid").click();
      await page.waitForTimeout(250);
      if (await page.locator("#grid-view").isHidden()) fail(`${vp.name} offline: grid did not open`);
      await page.locator("#filters button", { hasText: "GIFT" }).click();
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_grid.png`) });
      await page.locator(".card").first().click();
      await page.waitForTimeout(400);
      if (await page.evaluate(() => document.body.classList.contains("is-grid"))) {
        fail(`${vp.name} offline: card click did not return to spatial focus`);
      }
    }

    if (version === "pop") {
      await page.locator("#moods button", { hasText: "CHILLED WET" }).click();
      await page.waitForTimeout(600);
      const bg = await page.locator("#hero").evaluate((el) => getComputedStyle(el).backgroundColor);
      if (!bg.includes("13, 138, 136") && !bg.includes("13,138,136")) {
        fail(`${vp.name} pop: colour-snap did not switch to teal (${bg})`);
      }
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_chilled.png`) });
      await page.locator("#moods button", { hasText: "WINE" }).click();
      await page.waitForTimeout(500);
      await page.locator("#builder").scrollIntoViewIfNeeded();
      await page.locator(".pick", { hasText: "6 Wine Bottles" }).click();
      await page.waitForTimeout(250);
      const src = await page.locator("#build-box").getAttribute("src");
      if (!src.includes("wine-pack")) fail(`${vp.name} pop: builder did not swap to wine pack (${src})`);
      const pops = await page.locator("#pops span").count();
      if (!pops) fail(`${vp.name} pop: item badge did not pop into box`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_builder.png`) });
      await page.locator("#add-pack").click();
      await page.waitForTimeout(200);
      if (await page.locator("#drawer").isHidden()) fail(`${vp.name} pop: quote drawer did not open`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_drawer.png`) });
    }

    if (version === "editorial") {
      const waves = await page.locator(".wave").count();
      if (waves < 3) fail(`${vp.name} editorial: missing layered waves`);
      await page.locator("#floor").scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await page.locator(".zone[data-room='1']").click();
      await page.waitForTimeout(350);
      const room = await page.locator("#room-name").textContent();
      if (!room.includes("Cool-Chain")) fail(`${vp.name} editorial: floor plan did not sync (${room})`);
      const active = await page.locator(".zone.active").getAttribute("data-room");
      if (active !== "1") fail(`${vp.name} editorial: terracotta highlight missing`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_floor.png`) });
      await page.locator("#open-quote").click();
      if (await page.locator("#drawer").isHidden()) fail(`${vp.name} editorial: quote drawer did not open`);
      await page.screenshot({ path: resolve(out, `${version}_${vp.name}_drawer.png`) });
    }

    await auditPage(page, `${vp.name} ${version} after interactions`);
    if (errors.length) fail(`${vp.name} ${version}: console errors: ${errors.join(" | ")}`);
    report.push(`${vp.name} ${version}: ok`);
    await page.close();
  }
}

await browser.close();
console.log(report.join("\n"));
console.log("QA versions passed");
