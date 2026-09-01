/**
 * Prepares the before/after showcase screenshots.
 *
 * Reads the untouched originals from source-photos/showcase/ (gitignored) and
 * writes the published copies into public/showcase/ under neutral filenames.
 * Re-runnable: it never reads its own output, so it cannot double-blur.
 *
 *   node scripts/redact-showcase.mjs
 *
 * Two treatments:
 *
 *   'light' — a gentle blur. Softens the branding without erasing it, per the
 *       owner's call that the name and phone should stay recognisable. This is
 *       cosmetic, not protective: the text is still readable.
 *
 *   'heavy' (default) — downsample, upsample, then blur. Destroys the glyphs
 *       outright; a blur on its own can leave text shape readable. Used for
 *       anything belonging to a third party, and for anything that pinpoints a
 *       location or opens a contact route.
 *
 * Every region was found by reading both screenshots top to bottom.
 * Coordinates are in the original image's pixel space.
 */
import sharp from 'sharp';

const SRC = 'source-photos/showcase/';
const OUT = 'public/showcase/';

const OUT_WIDTH = 1000; // ~1.85x the 539px desktop frame
const QUALITY = 80;
const LIGHT_SIGMA = 4;

const jobs = [
  {
    in: SRC + 'garden of edan before.webp',
    out: OUT + 'existing-site.webp',
    size: { w: 1100, h: 5467 },
    regions: [
      // --- branding: softened, stays legible ---
      { left: 415, top: 20, width: 290, height: 185, mode: 'light', note: 'logo mark + wordmark + tagline' },
      { left: 618, top: 328, width: 210, height: 40, mode: 'light', note: 'header phone' },
      { left: 338, top: 678, width: 360, height: 58, mode: 'light', note: 'name in welcome heading' },
      { left: 494, top: 1180, width: 275, height: 40, mode: 'light', note: 'name in "why choose" heading' },
      { left: 160, top: 1481, width: 158, height: 28, mode: 'light', note: 'name in closing paragraph' },
      { left: 576, top: 2334, width: 165, height: 32, mode: 'light', note: 'name in body copy' },
      { left: 474, top: 5432, width: 145, height: 32, mode: 'light', note: 'footer copyright name' },

      // --- other people, addresses and contact routes: destroyed ---
      { left: 325, top: 496, width: 110, height: 30, note: 'licence number' },
      { left: 222, top: 2742, width: 36, height: 20, note: "house number on a customer's door" },
      { left: 504, top: 2796, width: 62, height: 30, note: 'owner first name in testimonial' },
      { left: 490, top: 3037, width: 315, height: 32, note: 'customer full name + town' },
      { left: 112, top: 3413, width: 182, height: 50, note: 'street address' },
      { left: 486, top: 3433, width: 140, height: 32, note: 'contact phone' },
      { left: 418, top: 3493, width: 276, height: 34, note: 'email (contains business name)' },
      { left: 68, top: 3793, width: 982, height: 487, note: 'embedded map pinpointing the address' },
      { left: 25, top: 4415, width: 255, height: 60, note: 'truck decal + phone + sticker' },
      { left: 45, top: 4545, width: 255, height: 145, note: 'trailer decal + phone + QR code + logo mark' },
      { left: 315, top: 4805, width: 515, height: 525, note: 'full-size scannable QR code' },
    ],
  },
  {
    in: SRC + 'garden of edan after.webp',
    out: OUT + 'replacement-site.webp',
    size: { w: 1100, h: 5558 },
    regions: [
      // --- branding: softened, stays legible ---
      { left: 296, top: 500, width: 160, height: 32, mode: 'light', note: 'hero call button phone' },
      { left: 26, top: 3013, width: 250, height: 52, mode: 'light', note: 'sticky nav wordmark + tagline' },
      { left: 788, top: 3023, width: 155, height: 32, mode: 'light', note: 'sticky nav phone' },
      { left: 592, top: 4630, width: 132, height: 32, mode: 'light', note: 'CTA phone' },
      { left: 26, top: 4940, width: 250, height: 62, mode: 'light', note: 'footer wordmark + tagline' },
      { left: 386, top: 4977, width: 155, height: 34, mode: 'light', note: 'footer phone' },
      { left: 26, top: 5457, width: 295, height: 26, mode: 'light', note: 'footer copyright name' },

      // --- other people, addresses and contact routes: destroyed ---
      { left: 492, top: 3890, width: 80, height: 36, note: 'owner first name in testimonial' },
      { left: 546, top: 4160, width: 168, height: 30, note: 'customer full name' },
      { left: 386, top: 5015, width: 212, height: 30, note: 'footer email' },
      { left: 386, top: 5048, width: 245, height: 48, note: 'footer address' },
      { left: 28, top: 5110, width: 135, height: 32, note: 'licence badge' },
      { left: 872, top: 5457, width: 220, height: 26, note: 'footer licence number' },
    ],
  },
];

async function treat(src, r) {
  const base = sharp(src).extract({ left: r.left, top: r.top, width: r.width, height: r.height });
  if (r.mode === 'light') return base.blur(LIGHT_SIGMA).toBuffer();
  return base
    .resize(Math.max(2, Math.round(r.width / 14)), Math.max(2, Math.round(r.height / 14)), { fit: 'fill' })
    .resize(r.width, r.height, { fit: 'fill', kernel: 'nearest' })
    .blur(Math.max(6, Math.round(r.height / 3)))
    .toBuffer();
}

for (const job of jobs) {
  const meta = await sharp(job.in).metadata();
  if (meta.width !== job.size.w || meta.height !== job.size.h) {
    throw new Error(`${job.in}: expected ${job.size.w}x${job.size.h}, got ${meta.width}x${meta.height}`);
  }

  const overlays = [];
  for (const r of job.regions) {
    if (r.left < 0 || r.top < 0 || r.left + r.width > meta.width || r.top + r.height > meta.height) {
      throw new Error(`region out of bounds in ${job.in}: ${JSON.stringify(r)}`);
    }
    overlays.push({ input: await treat(job.in, r), left: r.left, top: r.top });
  }

  // sharp runs composite AFTER resize however the calls are chained, so the
  // overlays would land in output space. Composite at native size, then resize.
  const composited = await sharp(job.in).composite(overlays).toBuffer();
  const info = await sharp(composited).resize(OUT_WIDTH).webp({ quality: QUALITY }).toFile(job.out);

  const light = job.regions.filter((r) => r.mode === 'light').length;
  console.log(
    `${job.out}  ${meta.width}x${meta.height} -> ${info.width}x${info.height}  ` +
      `${(info.size / 1024).toFixed(1)} KB  (${job.regions.length - light} redacted, ${light} softened)`
  );
  console.log(`  intrinsic size for site.config.mjs: ${info.width} x ${info.height}`);
}
