// Visual + structural QA against a running server.
// Usage: node scripts/qa.mjs [baseUrl] [outDir] [--reduced]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "qa-output";
const reduced = process.argv.includes("--reduced");
const pages = ["/", "/company", "/services", "/privacy", "/missing-page"];
const widths = [375, 768, 1280, 1920];

await mkdir(out, { recursive: true });
const browser = await chromium.launch();
let problems = 0;

for (const w of widths) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: w < 768 ? 812 : w < 1280 ? 1024 : w < 1920 ? 800 : 1080 },
    reducedMotion: reduced ? "reduce" : "no-preference",
  });
  for (const path of pages) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      if (path === "/missing-page" && m.text().includes("404")) return; // the expected 404 document
      errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(base + path, { waitUntil: "networkidle" });
    // Scroll through so lazy images and scroll-driven states settle.
    await page.evaluate(async () => {
      const step = window.innerHeight * 0.6;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 400));
    });
    const info = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      h1: document.querySelectorAll("h1").length,
      wide: Array.from(document.querySelectorAll("body *"))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          return r.right > window.innerWidth + 1 && getComputedStyle(el).position !== "fixed" && !el.closest(".marquee__band, [data-allow-overflow]");
        })
        .slice(0, 5)
        .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`),
    }));
    const name = `${w}_${path === "/" ? "home" : path.slice(1).replace(/\//g, "_")}`;
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    const flags = [];
    if (info.overflow > 0) flags.push(`sideways scroll ${info.overflow}px`);
    if (info.h1 !== 1) flags.push(`${info.h1} h1`);
    if (errors.length) flags.push(`console: ${errors.join(" | ").slice(0, 300)}`);
    if (flags.length) problems++;
    console.log(`${String(w).padEnd(5)} ${path.padEnd(14)} ${flags.length ? "FAIL " + flags.join("; ") : "ok"}${info.wide.length && info.overflow > 0 ? "  wide: " + info.wide.join(", ") : ""}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(problems ? `\n${problems} page(s) with problems` : "\nNo problems found");
process.exit(problems ? 1 : 0);
