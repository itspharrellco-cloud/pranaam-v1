// Downloads every image the site uses into public/images/.
// Run: node scripts/fetch-assets.mjs   (re-run safely; files are overwritten)
// Placeholders come from Unsplash (free commercial use, no attribution needed).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public", "images");
const UNSPLASH = "?w=2400&q=80&fm=jpg";

const assets = [
  ["logo.jpg", "https://img1.wsimg.com/isteam/ip/a98ea199-3e30-4c60-9e3e-903ec9194ddc/PRANAAM%20DECAL%20ver%206.jpg"],
  ["storefront.jpg", "https://img1.wsimg.com/isteam/ip/a98ea199-3e30-4c60-9e3e-903ec9194ddc/IMG_7710%201.jpg"],
  ["hero-road.jpg", "https://images.unsplash.com/photo-1786081061970-a7b1f22b5e4b" + UNSPLASH],
  ["hero-dock.jpg", "https://images.unsplash.com/photo-1780367261654-45395777b560" + UNSPLASH],
  ["long-haul.jpg", "https://images.unsplash.com/photo-1769697756411-63c1bb2d7031" + UNSPLASH],
  ["five-tonne.jpg", "https://images.unsplash.com/photo-1601467995997-ac1ae9a8fff4" + UNSPLASH],
  ["cross-dock.jpg", "https://images.unsplash.com/photo-1716191299984-a54043cac633" + UNSPLASH],
  ["storage.jpg", "https://images.unsplash.com/photo-1645736315000-6f788915923b" + UNSPLASH],
  ["workshop.jpg", "https://images.unsplash.com/photo-1708449474154-e76585464b5e" + UNSPLASH],
  ["calgary.jpg", "https://images.unsplash.com/photo-1662099782192-f7ba7bf67236" + UNSPLASH],
];

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47];
const startsWith = (buf, sig) => sig.every((b, i) => buf[i] === b);

await mkdir(outDir, { recursive: true });
const failures = [];

for (const [file, url] of assets) {
  try {
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = res.headers.get("content-type") ?? "";
    if (!type.startsWith("image/")) throw new Error(`content-type is "${type}", not an image`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 5_000) throw new Error(`only ${buf.length} bytes`);
    if (!startsWith(buf, JPEG) && !startsWith(buf, PNG)) throw new Error("file signature is not JPEG or PNG");
    await writeFile(path.join(outDir, file), buf);
    console.log(`ok    ${file.padEnd(16)} ${(buf.length / 1024).toFixed(0)} KB  ${type}`);
  } catch (err) {
    failures.push(file);
    console.error(`FAIL  ${file.padEnd(16)} ${url}\n      ${err.message}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} asset(s) failed: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("\nAll assets downloaded. Run `node scripts/process-assets.mjs` next.");
