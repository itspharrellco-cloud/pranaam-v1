// Checks cross-page anchors, quick start hand-off and the page wipe.
// Usage: node scripts/flow-check.mjs [baseUrl] [outDir]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "qa-output/flow";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const results = [];
const check = (name, ok, detail = "") => results.push(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  (" + detail + ")" : ""}`);

for (const [label, vp] of [["desktop", { width: 1280, height: 800 }], ["mobile", { width: 375, height: 812 }]]) {
  const page = await browser.newPage({ viewport: vp });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));

  // 1. Quick start -> /services#consult with values, via sessionStorage
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.getByLabel("Pickup city").first().fill("Calgary");
  await page.getByLabel("Delivery city").first().fill("Red Deer");
  await page.getByLabel("Service").first().selectOption("Cross-dock");
  await page.getByRole("button", { name: "Book a freight consult" }).first().click();
  await page.waitForURL("**/services#consult");
  await page.waitForTimeout(1200);
  const url = page.url();
  check(`${label}: quick start URL carries no values`, !/Calgary|Red|Cross/.test(url), url);
  const form = await page.evaluate(() => {
    const f = document.querySelector("#consult form");
    const get = (n) => f?.querySelector(`[name="${n}"]`)?.value;
    return { pickup: get("pickupCity"), delivery: get("deliveryCity"), service: get("service") };
  });
  check(`${label}: consult form prefilled`, form.pickup === "Calgary" && form.delivery === "Red Deer" && form.service === "Cross-dock", JSON.stringify(form));
  const land = await page.evaluate(() => {
    const t = document.getElementById("consult").getBoundingClientRect().top;
    const nav = document.querySelector(".nav__bar").getBoundingClientRect().bottom;
    return { top: Math.round(t), navBottom: Math.round(nav) };
  });
  check(`${label}: #consult lands below the fixed nav`, land.top >= land.navBottom - 2 && land.top < land.navBottom + 160, JSON.stringify(land));
  await page.screenshot({ path: `${out}/${label}-consult-landing.png` });

  // 2. Cross-page anchor from another page
  await page.goto(base + "/company", { waitUntil: "networkidle" });
  await page.locator('a[href="/services#consult"]').last().click();
  await page.waitForURL("**/services#consult");
  await page.waitForTimeout(1200);
  const land2 = await page.evaluate(() => Math.round(document.getElementById("consult").getBoundingClientRect().top));
  check(`${label}: /company -> /services#consult lands on the form`, land2 > 0 && land2 < 260, `top=${land2}`);

  // 3. Direct load with hash
  await page.goto(base + "/company#careers", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  const land3 = await page.evaluate(() => Math.round(document.getElementById("careers").getBoundingClientRect().top));
  check(`${label}: direct /company#careers`, land3 > 0 && land3 < 260, `top=${land3}`);

  // 4. Same-page jump link on /services
  await page.goto(base + "/services", { waitUntil: "networkidle" });
  await page.locator('nav[aria-label="On this page"] a[href="#local"]').click();
  await page.waitForTimeout(1600);
  const land4 = await page.evaluate(() => ({ top: Math.round(document.getElementById("local").getBoundingClientRect().top), hash: location.hash }));
  check(`${label}: jump link #local`, land4.top > 0 && land4.top < 300 && land4.hash === "#local", JSON.stringify(land4));

  // 5. Page wipe never blocks: navigate and click straight away
  await page.goto(base + "/", { waitUntil: "networkidle" });
  const t0 = Date.now();
  if (label === "desktop") await page.locator('.nav a[href="/company"]').first().click();
  else {
    await page.getByRole("button", { name: "Menu" }).click();
    await page.locator('#mobile-menu a[href="/company"]').click();
  }
  await page.waitForURL("**/company");
  await page.getByRole("heading", { level: 1 }).waitFor();
  check(`${label}: navigation to /company`, true, `${Date.now() - t0}ms`);
  const wipeBlocks = await page.evaluate(() => getComputedStyle(document.querySelector(".page-wipe")).pointerEvents);
  check(`${label}: page wipe ignores pointer`, wipeBlocks === "none");
  check(`${label}: no page errors`, errors.length === 0, errors.join(" | "));
  await page.close();
}
console.log(results.join("\n"));
await browser.close();
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
