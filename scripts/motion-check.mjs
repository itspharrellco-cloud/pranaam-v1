// Screenshots the home page at scroll positions to check motion and the sticky nav.
// Usage: node scripts/motion-check.mjs [baseUrl] [outDir]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "qa-output/motion";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const shot = async (name) => page.screenshot({ path: `${out}/${name}.png` });
const scrollTo = async (y) => {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(900);
};
const top = (sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY, sel);

await shot("00-top");
await scrollTo(400);
const nav = await page.evaluate(() => ({
  stuck: Math.round(document.querySelector(".nav").getBoundingClientRect().top),
  scrolled: document.querySelector(".nav").dataset.scrolled,
}));
await shot("01-nav-sticky");
for (const [i, sel] of ["#what-title", "#process-title", ".tabs__list"].entries()) {
  await scrollTo((await top(sel)) - 200);
  await shot(`0${i + 2}-section`);
}
// Tabs: switch with the keyboard
await page.locator('[role="tab"]').first().focus();
await page.keyboard.press("ArrowRight");
await page.waitForTimeout(400);
const tab = await page.evaluate(() => ({
  selected: document.querySelector('[role="tab"][aria-selected="true"]')?.textContent,
  visiblePanels: [...document.querySelectorAll('[role="tabpanel"]')].filter((p) => getComputedStyle(p).display !== "none").length,
}));
await shot("05-tab-2");
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1200);
await shot("06-footer");
const info = { nav, tab, lenis: await page.evaluate(() => document.documentElement.classList.contains("lenis")) };
console.log(JSON.stringify(info), errors.length ? "ERRORS: " + errors.join(" | ") : "no console errors");
await browser.close();
