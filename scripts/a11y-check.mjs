// Automated accessibility scan (axe-core, WCAG 2.x A/AA) plus a keyboard pass.
// Usage: node scripts/a11y-check.mjs [baseUrl]
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const base = process.argv[2] || "http://localhost:3000";
const browser = await chromium.launch();
let failures = 0;

for (const vp of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  for (const path of ["/", "/company", "/services", "/privacy", "/missing-page"]) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(base + path, { waitUntil: "networkidle" });
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const v = res.violations;
    failures += v.length;
    console.log(`axe ${vp.width} ${path.padEnd(14)} ${v.length ? "FAIL" : "ok"}`);
    for (const x of v) console.log(`   - ${x.id}: ${x.help} (${x.nodes.length}) e.g. ${x.nodes[0]?.target.join(" ")}`);
    await ctx.close();
  }
}

// Keyboard: tab through the home page; every focused element must show an outline or ring.
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(base + "/", { waitUntil: "networkidle" });
const seen = [];
let noRing = [];
for (let i = 0; i < 60; i++) {
  await page.keyboard.press("Tab");
  const info = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const cs = getComputedStyle(el);
    const ring = (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none";
    const label = (el.getAttribute("aria-label") || el.textContent || el.getAttribute("name") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 40);
    return { label, ring, tag: el.tagName };
  });
  if (!info) continue;
  seen.push(info.label);
  if (!info.ring) noRing.push(`${info.tag} "${info.label}"`);
}
console.log(`\nkeyboard: ${seen.length} tab stops on home. First 12: ${seen.slice(0, 12).join(" | ")}`);
console.log(noRing.length ? `FAIL focus not visible on: ${[...new Set(noRing)].join(", ")}` : "keyboard: every focused element shows a visible focus style");
failures += noRing.length;

// Mobile menu: opens, traps focus, Escape closes and returns focus.
const m = await browser.newPage({ viewport: { width: 375, height: 812 } });
await m.goto(base + "/", { waitUntil: "networkidle" });
await m.keyboard.press("Tab"); // skip link
await m.keyboard.press("Tab"); // logo
await m.keyboard.press("Tab"); // menu
await m.keyboard.press("Enter");
await m.waitForSelector("#mobile-menu");
const inside = [];
for (let i = 0; i < 9; i++) {
  await m.keyboard.press("Tab");
  inside.push(await m.evaluate(() => !!document.activeElement?.closest("#mobile-menu")));
}
await m.keyboard.press("Escape");
await m.waitForTimeout(200);
const closed = (await m.locator("#mobile-menu").count()) === 0;
const back = await m.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
const trapOK = inside.every(Boolean);
console.log(`mobile menu: focus trapped=${trapOK}, Escape closes=${closed}, focus returns to toggle=${back === "mobile-menu"}`);
if (!trapOK || !closed || back !== "mobile-menu") failures++;

await browser.close();
console.log(failures ? `\n${failures} problem(s)` : "\nNo accessibility problems found");
process.exit(failures ? 1 : 0);
