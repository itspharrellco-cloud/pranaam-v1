# Pranaam Transport website

Marketing site for Pranaam Transport Ltd (Calgary trucking and cross-dock). Three pages (Home, Company, Services and contact), a privacy draft and a 404 page. Replaces pranaamtransport.com.

Stack: Next.js 16 (App Router, Cache Components), TypeScript (strict), Tailwind CSS 4, GSAP + ScrollTrigger, Lenis, zod, Resend. Built for Vercel.

---

## Run it locally

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local     # then fill in the values (see below)
npm run dev                    # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

Checks (type check, lint, build in one go):

```bash
npm run check
```

## Environment variables

Set these in `.env.local` for local work, and in Vercel under Project → Settings → Environment Variables. Never commit real values.

| Variable | Required | What it does |
|---|---|---|
| `RESEND_API_KEY` | Yes, for the form | API key from [resend.com](https://resend.com). |
| `LEAD_TO_EMAIL` | Yes, for the form | Who receives consult requests. Several addresses can be comma-separated. |
| `LEAD_FROM_EMAIL` | Yes, for the form | Sender address on a domain verified in Resend, e.g. `Pranaam Transport website <leads@pranaamtransport.com>`. |
| `NEXT_PUBLIC_SITE_URL` | Yes | Public URL, no trailing slash. Used for canonical URLs, sitemap, Open Graph and JSON-LD. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Yes | Keep `false` until launch. While false, `robots.txt` blocks all crawlers and every page carries `noindex`, so the preview never competes with the live site. Set `true` at launch. |

`NEXT_PUBLIC_*` values are baked in at build time: redeploy after changing them.

If any of the three email variables is missing, the form tells visitors their request was **not** sent, keeps what they typed and shows the phone number. It never shows success unless Resend accepted the email.

## Deploy to Vercel

1. Push this folder to a Git repository (GitHub, GitLab or Bitbucket).
2. In Vercel, **Add New → Project**, import the repository. The framework is detected as Next.js; keep the default build settings.
3. Add the environment variables above (Production and Preview).
4. Deploy. Then add the domain under Project → Settings → Domains.
5. In Resend, verify the sending domain (DNS records) before relying on the form.
6. At launch: set `NEXT_PUBLIC_ALLOW_INDEXING=true` and `NEXT_PUBLIC_SITE_URL=https://pranaamtransport.com`, then redeploy.

## Editing content

Everything a non-developer would change lives in `content/`:

| File | What is in it |
|---|---|
| `content/site.ts` | **Company facts**: name, founding year, address, phone, WhatsApp, emails, open roles, service names, facility size. Every page reads facts from here, so a change here updates the whole site. Also holds the conditional lists (see below). |
| `content/copy.ts` | Page copy (headlines, paragraphs, lists) for each page. Facts inside the copy are pulled from `site.ts`. |
| `content/images.ts` | Every image, its alt text, its crop (`position`) and whether it is a placeholder. |

### Testimonials, certifications, fleet numbers

`content/site.ts` has three empty arrays: `testimonials`, `certifications` and `fleetNumbers`. While an array is empty its section renders nothing at all. Add entries (only with material the client supplies and approves) and the section appears:

```ts
testimonials: [{ quote: "…", name: "…", role: "…", company: "…" }],
certifications: [{ name: "…", detail: "…" }],
fleetNumbers: [{ value: "…", label: "…" }],
```

Testimonials and certifications appear on Home; fleet numbers and certifications on Company.

## Replacing placeholder photos

Most photos are Unsplash placeholders (free for commercial use, no attribution needed) until the client sends real ones. To swap one:

1. Put the new photo in `public/images/` with the **same file name** (for example `long-haul.jpg`). Landscape JPGs around 2400px wide work best.
2. In `content/images.ts`, update its `alt` text to describe the new photo, and set `placeholder: false`.
3. Adjust `position` if the subject is off-centre (it is a CSS `object-position`, e.g. `"70% 40%"`).

Width and height are read from the file automatically. All photos get the same colour grade (`--photo-grade` in `app/globals.css`) so they look like one set.

To re-download the original placeholder set: `npm run assets:fetch`. It checks every response is really an image and fails loudly if not.

### Logo

`public/images/logo.jpg` is the client's original file (2560 × 713, white background), unchanged. The compact nav mark and the favicons are **cropped** from it by `npm run assets:process`; nothing is redrawn. If the client sends a vector or transparent logo, replace `logo.jpg`, check the crop window in `scripts/process-assets.mjs`, and re-run `npm run assets:process`.

## How the form works

- One zod schema (`lib/consult-schema.ts`) validates in the browser and again in the route handler (`app/api/consult/route.ts`).
- The email goes to `LEAD_TO_EMAIL` through Resend, with the visitor's address as reply-to. All user input is HTML-escaped.
- Each lead includes the landing page, referrer, `utm_*` values and submit time, so it can be traced to an ad.
- The quick start bar on Home passes pickup, delivery and service to the form through `sessionStorage`, not the URL.
- Spam protection: a hidden honeypot field, plus a basic per-IP limit (5 requests per 10 minutes).
- Works without JavaScript too: the route handler answers a plain form post with a simple HTML page.

**Rate limit caveat:** the limit is kept in memory. On Vercel (serverless), every function instance has its own memory and instances come and go, so the limit is not reliable there. For a durable limit, use a shared store such as **Upstash Redis with `@upstash/ratelimit`** (available from the Vercel Marketplace), or Vercel's WAF rate-limiting rules on `/api/consult`.

### Analytics

The site pushes these events to `window.dataLayer` (Google Tag Manager compatible). They carry no personal data:

| Event | When | Parameters |
|---|---|---|
| `cta_click` | Any "Book a consult" link or the quick start button | `cta_location`, `page` |
| `phone_click` | Any `tel:` link | `location` |
| `whatsapp_click` | Any WhatsApp link | `location` |
| `consult_submit` | Only after the server confirms the email was sent | `service`, `role` |

No tag manager or analytics script is installed yet. Add one (and update the privacy page) when the client chooses a tool.

## Motion and accessibility

Motion vocabulary (tokens in `app/globals.css`, scroll motion in `components/motion/ScrollMotion.tsx`):

- One main curve, `--ease: cubic-bezier(0.625, 0.05, 0, 1)` (registered in GSAP as `"brand"`), with 300ms for colour, 600ms for hover movement and about 1s for entrances.
- Buttons: the letters roll up on hover (`components/ui/Roll.tsx`) and the fill pulls in from the edges. Arrows slide out and a second one slides in.
- Text links: a faint resting underline; a solid one sweeps in from the left and leaves to the right.
- Scroll: display headings rise line by line from behind a mask (GSAP SplitText, reverted afterwards). Photos open from the centre. The 20,000 sq ft figure counts up. The How it works line fills with scroll. The home hero photo drifts slightly.
- Tabs: a sliding indicator; on a change the photo wipes open and the text rises in order. The mobile menu wipes down and its links rise one by one.
- `ScrollMotion` is rendered at the end of each page, not in the layout, so it only touches markup that has already hydrated.

- All motion follows `prefers-reduced-motion: reduce`: no smooth scrolling, no entrances, no count-up and no delays; all content is shown in its final state.
- The service tabs on Home follow the WAI-ARIA tabs pattern (arrow keys, Home, End). Without JavaScript every panel is shown and the tab row is hidden.
- All content is in the server-rendered HTML. Hidden start states are set by JavaScript (`html.js` class or GSAP), never in base CSS, so the site reads fully without JavaScript.

## QA scripts

With a production server running (`npm run build && npm start`):

| Script | What it checks |
|---|---|
| `node scripts/qa.mjs` | Every page at 375, 768, 1280 and 1920px: sideways scroll, one h1, console errors. Full-page screenshots go to `qa-output/`. |
| `node scripts/flow-check.mjs` | Quick start hand-off, cross-page anchors (`/services#consult`), jump links, landing below the sticky nav. |
| `node scripts/reduced-check.mjs` | Reduced motion: no Lenis, no pinning, nothing hidden. |
| `node scripts/a11y-check.mjs` | axe-core WCAG A/AA scan of every page, keyboard focus visibility, mobile menu focus trap. |
| `node scripts/form-check.mjs` | Form: empty, invalid, server failure states, honeypot, no-JS post, rate limit. Run on a freshly started server (the rate limit counts its requests). |
| `node scripts/motion-check.mjs` | Sticky nav, service tabs by keyboard, smooth scrolling, console errors. |

Playwright's browser is needed once: `npx playwright install chromium`.

## Notes before launch

- **24/7 on the office photo.** The client's own storefront photo (Company page) shows the window sign "24/7 Availability". The site text says nothing about hours, as agreed, but the photo does. Decide whether to keep it once question 2 below is answered.
- **Privacy page** (`app/privacy/page.tsx`) is a plain-language draft. It needs client and legal review (PIPEDA / Alberta PIPA) before launch.
- **Calgary photo** (`calgary.jpg`) shows the Calgary skyline and the Bow River with the Peace Bridge. Confirm the client is happy with it.

## Ask the client before launch

1. Who receives the leads: Pranaam, PNP Group, or both?
2. The office sign says 24/7 availability, while the website says normal business hours. Which is correct, and what are the hours? Until confirmed, the site shows neither.
3. Do they run loads to the United States?
4. Real photos, fleet numbers, certifications and customer quotes.
5. A vector or transparent version of the logo.
6. Approval of the text in "The name" section on the Company page.
