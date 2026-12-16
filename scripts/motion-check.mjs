// Screenshots the viewport at scroll positions to check scroll-driven motion.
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
await shot("00-top");

// Scroll with the wheel so Lenis drives it like a real visitor.
const processTop = await page.evaluate(() => {
  const el = document.querySelector(".process");
  return el ? el.getBoundingClientRect().top + window.scrollY : 0;
});
const scrollTo = async (y) => {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await page.waitForTimeout(900);
};
await scrollTo(120);
await shot("01-nav-compact");
await scrollTo(processTop - 500);
await shot("02-statement");
for (const [i, f] of [0.05, 0.45, 0.8, 1.3].entries()) {
  await scrollTo(processTop + f * 800);
  await shot(`03-process-${i}`);
}
const info = await page.evaluate(() => ({
  staged: document.querySelector(".process")?.classList.contains("is-staged"),
  pinSpacer: !!document.querySelector(".pin-spacer"),
  lenis: document.documentElement.classList.contains("lenis"),
}));
const marquee = await page.evaluate(() => document.querySelector(".marquee__band")?.getBoundingClientRect().top + window.scrollY);
await scrollTo(marquee - 300);
await shot("04-marquee");
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.waitForTimeout(1200);
await shot("05-footer");
console.log(JSON.stringify(info), errors.length ? "ERRORS: " + errors.join(" | ") : "no console errors");
await browser.close();
