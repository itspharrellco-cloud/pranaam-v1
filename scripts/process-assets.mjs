// Builds derived logo files from the original public/images/logo.jpg.
// The figure is CROPPED from the original file, never redrawn.
// Run after fetch-assets: node scripts/process-assets.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "public/images/logo.jpg");

// Crop window for the figure with joined hands (checked by eye against the original:
// the figure spans x 173-390, y 72-640; the first letter starts at x 527).
const crop = { left: 60, top: 65, width: 446, height: 590 };
const side = Math.max(crop.width, crop.height) + 40; // pad to a square on white

const figure = await sharp(src).extract(crop).toBuffer();
const square = await sharp({
  create: { width: side, height: side, channels: 3, background: "#ffffff" },
})
  .composite([{ input: figure, left: Math.round((side - crop.width) / 2), top: Math.round((side - crop.height) / 2) }])
  .png()
  .toBuffer();

const outputs = [
  ["public/images/logo-mark.png", 256],
  ["app/icon.png", 512],
  ["app/apple-icon.png", 180],
];
for (const [file, size] of outputs) {
  await sharp(square).resize(size, size).png().toFile(path.join(root, file));
  console.log(`ok  ${file} (${size}px)`);
}

// Open Graph image (1200x630): graded road photo + logo on a white plate over --ink.
{
  const W = 1200, H = 630;
  const photo = await sharp(path.join(root, "public/images/hero-road.jpg"))
    .resize(720, H, { fit: "cover", position: "right" })
    .modulate({ saturation: 0.82 })
    .toBuffer();
  const plateW = 520, plateH = Math.round(plateW * (713 / 2560)) + 48;
  const logo = await sharp(src).resize(plateW - 48).toBuffer();
  const plate = await sharp({ create: { width: plateW, height: plateH, channels: 3, background: "#ffffff" } })
    .composite([{ input: logo, left: 24, top: 24 }])
    .png()
    .toBuffer();
  // Chamfer the plate's bottom-right corner and add the yellow accent bar.
  const cut = 22;
  const mask = Buffer.from(`<svg width="${plateW}" height="${plateH}"><polygon points="0,0 ${plateW},0 ${plateW},${plateH - cut} ${plateW - cut},${plateH} 0,${plateH}" fill="#fff"/></svg>`);
  const plateCut = await sharp(plate).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const bar = Buffer.from(`<svg width="${W}" height="8"><rect width="${W}" height="8" fill="#EAE71D"/></svg>`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#140E13" } })
    .composite([
      { input: photo, left: W - 720, top: 0 },
      { input: plateCut, left: 64, top: Math.round((H - plateH) / 2) },
      { input: bar, left: 0, top: H - 8 },
    ])
    .jpeg({ quality: 86 })
    .toFile(path.join(root, "app/opengraph-image.jpg"));
  console.log("ok  app/opengraph-image.jpg (1200x630)");
}
