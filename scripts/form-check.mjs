// Consult form: client validation, server states and API behaviour.
// Usage: node scripts/form-check.mjs [baseUrl] [outDir]
// Note: the in-memory rate limit allows 5 requests per IP per 10 minutes,
// so run this against a freshly started server.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || "qa-output/form";
await mkdir(out, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => results.push(`${ok ? "ok  " : "FAIL"} ${name}${detail ? "  (" + detail + ")" : ""}`);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const dl = [];
await page.exposeFunction("__dl", (e) => dl.push(e));
await page.addInitScript(() => {
  window.dataLayer = [];
  const push = window.dataLayer.push.bind(window.dataLayer);
  window.dataLayer.push = (...a) => { a.forEach((x) => window.__dl(JSON.stringify(x))); return push(...a); };
});
await page.goto(base + "/services?utm_source=test&utm_campaign=qa#consult", { waitUntil: "networkidle" });
const form = page.locator("#consult form");
const submit = form.getByRole("button", { name: "Book a freight consult" });

// 1. Empty submit
await submit.click();
await page.waitForTimeout(300);
const errs = await form.locator(".field__error").allTextContents();
const focused = await page.evaluate(() => document.activeElement?.getAttribute("name"));
check("empty: shows an error next to each required field", errs.length === 9, `${errs.length} errors`);
check("empty: plain-words message", errs.includes("Enter a delivery city."), errs.slice(0, 3).join(" / "));
check("empty: focus moves to the first error", focused === "pickupCity", `focused=${focused}`);
await page.screenshot({ path: `${out}/1-empty.png`, fullPage: false });

// 2. Invalid values
await form.getByLabel("Pickup city", { exact: true }).fill("Calgary");
await form.getByLabel("Delivery city", { exact: true }).fill("Regina");
await form.getByLabel("Service", { exact: true }).selectOption("Long haul");
await form.getByLabel("Name", { exact: true }).fill("Test Person");
await form.getByLabel("Company", { exact: true }).fill("QA Co");
await form.getByLabel("Work email", { exact: true }).fill("not-an-email");
await form.getByLabel("Phone", { exact: true }).fill("12");
await form.getByLabel("I am a", { exact: true }).selectOption("Shipper");
await submit.click();
await page.waitForTimeout(300);
const errs2 = await form.locator(".field__error").allTextContents();
const focused2 = await page.evaluate(() => document.activeElement?.getAttribute("name"));
check("invalid: email, phone and permission flagged", errs2.length === 3, errs2.join(" / "));
check("invalid: focus on first invalid (email)", focused2 === "email", `focused=${focused2}`);
check("invalid: typed values kept", (await form.getByLabel("Pickup city", { exact: true }).inputValue()) === "Calgary");
const invalidAttr = await form.getByLabel("Work email", { exact: true }).getAttribute("aria-invalid");
check("invalid: aria-invalid set", invalidAttr === "true");

// 3. Fix fields: errors clear as the visitor types
await form.getByLabel("Work email", { exact: true }).fill("test@example.com");
await page.waitForTimeout(100);
check("fix: email error clears while typing", (await form.locator(".field__error").count()) === 2);
await form.getByLabel("Phone", { exact: true }).fill("403 555 0100");
await form.getByLabel("You may contact me by email or phone about this request.").check();
await form.getByLabel("What are you moving?").fill("<script>alert(1)</script> 3 pallets");

// 4. Submit with whatever email settings the server has
const respP = page.waitForResponse((r) => r.url().endsWith("/api/consult"));
await submit.click();
const resp = await respP;
const body = await resp.json();
await page.waitForTimeout(400);
const alertText = (await page.locator("#consult [role=alert]").allTextContents()).join(" ");
const sentShown = await page.getByRole("heading", { name: "Request sent" }).count();
if (body.ok) {
  check("send: success state shown only after a real send", sentShown === 1, JSON.stringify(body));
  check("send: consult_submit pushed without personal data", dl.some((e) => e.includes("consult_submit")) && !dl.some((e) => e.includes("test@example.com")));
} else {
  check(`send failure (${body.error}): no success shown`, sentShown === 0, `HTTP ${resp.status()}`);
  check("send failure: says not sent + phone number", /not sent/.test(alertText) && /403-523-7700/.test(alertText), alertText.slice(0, 120));
  check("send failure: values kept", (await form.getByLabel("Company", { exact: true }).inputValue()) === "QA Co");
  check("send failure: no consult_submit event", !dl.some((e) => e.includes("consult_submit")));
}
await page.screenshot({ path: `${out}/4-after-submit.png`, fullPage: false });
await browser.close();

// 5. API: validation, honeypot, no-JS form post, rate limit
const post = (data, type = "json") =>
  fetch(base + "/api/consult", {
    method: "POST",
    headers: { "Content-Type": type === "json" ? "application/json" : "application/x-www-form-urlencoded", "x-forwarded-for": "10.9.9." + type.length },
    body: type === "json" ? JSON.stringify(data) : new URLSearchParams(data).toString(),
  });
const r1 = await post({ pickupCity: "" });
const j1 = await r1.json();
check("api: invalid JSON body -> 422 with field messages", r1.status === 422 && j1.fields?.deliveryCity === "Enter a delivery city.", `HTTP ${r1.status}`);
const r2 = await post({ website: "spam.example" });
check("api: honeypot filled -> accepted silently, nothing sent", r2.status === 200);
const r3 = await post({ pickupCity: "A" }, "form");
const t3 = await r3.text();
check("api: no-JS form post -> HTML page", r3.headers.get("content-type")?.includes("text/html") && t3.includes("not sent"), `HTTP ${r3.status}`);
let last = 0;
for (let i = 0; i < 6; i++) last = (await post({ pickupCity: "" })).status;
check("api: per-IP limit returns 429", last === 429, `last=${last}`);

console.log(results.join("\n"));
process.exit(results.some((r) => r.startsWith("FAIL")) ? 1 : 0);
