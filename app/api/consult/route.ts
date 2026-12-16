import { Resend } from "resend";
import { consultSchema, flattenErrors, leadMetaSchema, type ConsultData, type LeadMeta } from "@/lib/consult-schema";
import { escapeHtml } from "@/lib/escape";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/content/site";

type Result =
  | { ok: true }
  | { ok: false; error: "validation"; fields: Record<string, string> }
  | { ok: false; error: "not_configured" | "rate_limited" | "send_failed" | "bad_request" };

export async function POST(request: Request) {
  const isForm = (request.headers.get("content-type") ?? "").includes("application/x-www-form-urlencoded");

  // 1. Parse body (JSON from the JS form, urlencoded from the no-JS fallback)
  let body: Record<string, unknown>;
  try {
    if (isForm) {
      const fd = await request.formData();
      body = Object.fromEntries(Array.from(fd.entries()).map(([k, v]) => [k, typeof v === "string" ? v : ""]));
      body.consent = body.consent === "true" || body.consent === "on";
      body.meta = { pageUrl: "/services", referrer: request.headers.get("referer") ?? "" };
    } else {
      body = (await request.json()) as Record<string, unknown>;
    }
  } catch {
    return respond({ ok: false, error: "bad_request" }, 400, isForm);
  }

  // 2. Honeypot: bots fill the hidden field. Answer as if accepted, send nothing.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return respond({ ok: true }, 200, isForm);
  }

  // 3. Per-IP limit
  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || request.headers.get("x-real-ip") || "unknown";
  if (!rateLimit(ip, Date.now()).ok) {
    return respond({ ok: false, error: "rate_limited" }, 429, isForm);
  }

  // 4. Validate with the same schema as the client
  const parsed = consultSchema.safeParse(body);
  if (!parsed.success) {
    return respond({ ok: false, error: "validation", fields: flattenErrors(parsed.error) as Record<string, string> }, 422, isForm);
  }
  const meta = leadMetaSchema.safeParse(body.meta);
  const leadMeta: LeadMeta = meta.success ? meta.data : { landingPage: "", referrer: "", pageUrl: "", utm: {}, submittedAt: "" };
  leadMeta.submittedAt = leadMeta.submittedAt || new Date().toISOString();
  const receivedAt = new Date().toISOString();

  // 5. Email settings. Never report success when nothing was sent.
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_TO_EMAIL;
  const from = process.env.LEAD_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.error("[consult] Email not configured: set RESEND_API_KEY, LEAD_TO_EMAIL and LEAD_FROM_EMAIL.");
    return respond({ ok: false, error: "not_configured" }, 503, isForm);
  }

  try {
    const resend = new Resend(apiKey);
    const d = parsed.data;
    const { error } = await resend.emails.send({
      from,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      replyTo: d.email,
      subject: `Freight consult: ${oneLine(d.pickupCity)} to ${oneLine(d.deliveryCity)} (${d.service})`,
      html: renderHtml(d, leadMeta, receivedAt),
      text: renderText(d, leadMeta, receivedAt),
    });
    if (error) {
      console.error("[consult] Resend error:", error.name, error.message);
      return respond({ ok: false, error: "send_failed" }, 502, isForm);
    }
  } catch (err) {
    console.error("[consult] Send threw:", err instanceof Error ? err.message : err);
    return respond({ ok: false, error: "send_failed" }, 502, isForm);
  }

  return respond({ ok: true }, 200, isForm);
}

/* ---------------------------------------------------------------- */

const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 80);

function rows(d: ConsultData, m: LeadMeta, receivedAt: string): [string, string][] {
  const utm = Object.entries(m.utm ?? {})
    .map(([k, v]) => `${k}=${v}`)
    .join(", ");
  return [
    ["Pickup city", d.pickupCity],
    ["Delivery city", d.deliveryCity],
    ["Service", d.service],
    ["Ready date", d.readyDate || "Not given"],
    ["What are you moving?", d.load || "Not given"],
    ["Name", d.name],
    ["Company", d.company],
    ["Work email", d.email],
    ["Phone", d.phone],
    ["I am a", d.role],
    ["Contact permission", "Yes"],
    ["Landing page", m.landingPage || "Unknown"],
    ["Form page", m.pageUrl || "Unknown"],
    ["Referrer", m.referrer || "None"],
    ["UTM", utm || "None"],
    ["Submitted (browser)", m.submittedAt],
    ["Received (server)", receivedAt],
  ];
}

function renderHtml(d: ConsultData, m: LeadMeta, receivedAt: string) {
  const tr = rows(d, m, receivedAt)
    .map(
      ([k, v]) =>
        `<tr><th align="left" valign="top" style="padding:8px 16px 8px 0;font-weight:600;white-space:nowrap">${escapeHtml(k)}</th><td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("");
  return `<div style="font-family:Arial,sans-serif;font-size:15px;color:#140E13"><h2 style="margin:0 0 16px">New freight consult request</h2><table cellspacing="0" cellpadding="0">${tr}</table><p style="color:#665B63;margin-top:24px">Sent from the ${escapeHtml(site.name)} website. Reply to this email to answer the visitor.</p></div>`;
}

function renderText(d: ConsultData, m: LeadMeta, receivedAt: string) {
  return ["New freight consult request", "", ...rows(d, m, receivedAt).map(([k, v]) => `${k}: ${v}`)].join("\n");
}

/** JSON for the JS form; a minimal HTML page for the no-JS fallback. */
function respond(result: Result, status: number, asHtml: boolean) {
  if (!asHtml) return Response.json(result, { status });
  const sent = result.ok;
  const title = sent ? "Request sent" : "Your request was not sent";
  const line = sent
    ? "Thanks. We will contact you about this load."
    : result.error === "validation"
      ? `Some fields were missing or invalid: ${Object.values((result as { fields: Record<string, string> }).fields).join(" ")}`
      : "Something went wrong on our side.";
  const html = `<!doctype html><html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escapeHtml(title)} | ${escapeHtml(site.name)}</title><style>body{font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.25rem;color:#140E13;line-height:1.5}a{color:#7E2C67}</style></head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(line)}</p><p>${sent ? "Urgent load?" : "Please call us instead:"} <a href="${site.phone.href}">${site.phone.display}</a></p><p><a href="/services#consult">Back to the form</a></p></body></html>`;
  return new Response(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
