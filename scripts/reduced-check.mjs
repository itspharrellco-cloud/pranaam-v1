// With prefers-reduced-motion: reduce, every piece of content must be visible
// in its final state: no Lenis, no pinning, no hidden or partly faded text.
import { chromium } from "playwright";
const base = process.argv[2] || "http://localhost:3000";
const browser = await chromium.launch();
let fail = 0;
for (const reduced of [true, false]) {
  for (const path of ["/", "/company", "/services"]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: reduced ? "reduce" : "no-preference" });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
    });
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const hidden = [];
      for (const el of document.querySelectorAll("main p, main h1, main h2, main h3, main li, main img, footer p")) {
        let n = el, op = 1;
        while (n && n !== document.body) { const cs = getComputedStyle(n); op *= Number(cs.opacity); if (cs.visibility === "hidden" || cs.display === "none") { op = -1; break; } n = n.parentElement; }
        const cp = getComputedStyle(el.parentElement).clipPath;
        if (op !== -1 && (op < 0.99 || (cp && cp.startsWith("inset(100%")))) hidden.push(`${el.tagName} "${(el.textContent || el.getAttribute("alt") || "").trim().slice(0, 40)}" op=${op.toFixed(2)}`);
      }
      return {
        lenis: document.documentElement.classList.contains("lenis"),
        pinned: !!document.querySelector(".pin-spacer"),
        hidden: hidden.slice(0, 6),
      };
    });
    const bad = reduced && (r.lenis || r.pinned || r.hidden.length);
    if (bad) fail++;
    console.log(`${reduced ? "reduced" : "motion "} ${path.padEnd(10)} lenis=${r.lenis} pinned=${r.pinned} partly-hidden=${r.hidden.length}${r.hidden.length ? "  " + r.hidden.join("; ") : ""}${bad ? "  FAIL" : ""}`);
    await page.close();
  }
}
await browser.close();
process.exit(fail ? 1 : 0);
