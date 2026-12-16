import { chromium } from "playwright";
import fs from "node:fs";
const OUT = "/private/tmp/claude-501/s/707731526724/scratchpad/rx";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const res = [];
p.on("response", async r => { const u = r.url(); const t = r.headers()["content-type"] || ""; if (/css|javascript/.test(t)) { try { const body = await r.text(); res.push({ u, t, len: body.length }); fs.writeFileSync(`${OUT}/${res.length}-${t.includes("css") ? "css" : "js"}.txt`, `/* ${u} */\n` + body); } catch {} } });
await p.goto("https://www.registix.com/vendors", { waitUntil: "networkidle", timeout: 60000 });
await p.waitForTimeout(2000);
fs.writeFileSync(`${OUT}/assets.json`, JSON.stringify(res, null, 1));
fs.writeFileSync(`${OUT}/page.html`, await p.content());
const info = await p.evaluate(() => ({
  globals: Object.keys(window).filter(k => /gsap|lenis|scroll|webflow|barba|swiper|splitting|splittype|framer|motion|lottie|locomotive/i.test(k)),
  html: document.documentElement.className, body: document.body.className,
  height: document.body.scrollHeight,
}));
console.log(JSON.stringify(info, null, 1));
for (let i = 0; i < 6; i++) { await p.screenshot({ path: `${OUT}/load-${i}.png` }); await p.waitForTimeout(250); }
await b.close();
