import { chromium } from "playwright";
const OUT = "/private/tmp/claude-501/s/707731526724/scratchpad/rx";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto("https://www.registix.com/vendors", { waitUntil: "networkidle", timeout: 60000 });
await p.waitForTimeout(2500);
const navState = () => p.evaluate(() => { const n = document.querySelector("nav, header, [class*=nav]"); const r = n.getBoundingClientRect(); return { cls: n.className.toString().slice(0,80), top: Math.round(r.top), tr: getComputedStyle(n).transform, status: n.getAttribute("data-nav-status"), attrs: [...n.attributes].map(a=>a.name+"="+a.value.slice(0,30)).join(" ") }; });
console.log("nav@0", JSON.stringify(await navState()));
await p.mouse.wheel(0, 1600); await p.waitForTimeout(1500);
console.log("nav@down", JSON.stringify(await navState()));
await p.screenshot({ path: `${OUT}/scroll-down.png` });
await p.mouse.wheel(0, -300); await p.waitForTimeout(1500);
console.log("nav@up", JSON.stringify(await navState()));
await p.screenshot({ path: `${OUT}/scroll-up.png` });
// mid-animation captures
for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/mid-${i}.png` }); }
// find elements with transforms / clip-paths currently mid-state
const st = await p.evaluate(() => { const o = []; for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; if ((cs.clipPath !== "none") || (cs.transform !== "none" && !/matrix\(1, 0, 0, 1, 0, 0\)/.test(cs.transform))) o.push([el.tagName, el.className.toString().slice(0,60), cs.clipPath, cs.transform]); } return o.slice(0,30); });
console.log(JSON.stringify(st, null, 0));
// hover a primary button
const btn = p.locator(".btn-animate-chars").first(); await btn.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
const bb = await btn.boundingBox(); const clip = { x: bb.x - 20, y: bb.y - 20, width: bb.width + 40, height: bb.height + 40 };
await p.screenshot({ path: `${OUT}/btn-0.png`, clip }); await btn.hover(); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/btn-1.png`, clip }); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/btn-2.png`, clip });
await b.close();
