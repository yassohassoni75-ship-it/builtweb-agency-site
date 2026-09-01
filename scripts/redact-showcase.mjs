/**
 * Redacts identifying information from the showcase screenshots.
 *
 * Reads the untouched originals from source-photos/showcase/ (gitignored) and
 * writes redacted copies into public/showcase/. Re-runnable: it never reads
 * its own output, so it cannot double-blur.
 *
 *   node scripts/redact-showcase.mjs
 *
 * Every region below was found by reading both screenshots top to bottom.
 * Coordinates are in the original image's pixel space.
 */
import sharp from 'sharp';

const SRC = 'source-photos/showcase/';
const OUT = 'public/showcase/';

const jobs = [
  {
    in: SRC + 'existing-site-ORIGINAL.webp',
    out: OUT + 'existing-site.webp',
    size: { w: 980, h: 5467 },
    regions: [
      { left: 330, top: 18, width: 320, height: 188, mode: 'light', note: 'HERO logo + wordmark — softened, stays legible (owner request)' },
      { left: 548, top: 326, width: 215, height: 40, mode: 'light', note: 'HERO phone — softened, stays legible (owner request)' },
      { left: 284, top: 492, width: 146, height: 30, note: 'licence number' },
      { left: 298, top: 676, width: 335, height: 60, mode: 'light', note: 'HERO name in welcome heading — softened (owner request)' },
      { left: 438, top: 1178, width: 265, height: 42, note: 'name in "why choose" heading' },
      { left: 98, top: 1480, width: 155, height: 28, note: 'name in closing paragraph' },
      { left: 498, top: 2336, width: 185, height: 30, note: 'name in body copy' },
      { left: 426, top: 2798, width: 72, height: 28, note: 'owner first name in testimonial' },
      { left: 423, top: 3036, width: 315, height: 32, note: 'customer full name + town' },
      { left: 43, top: 3413, width: 185, height: 55, note: 'street address' },
      { left: 418, top: 3434, width: 145, height: 32, note: 'contact phone' },
      { left: 353, top: 3493, width: 275, height: 34, note: 'email (contains business name)' },
      { left: 40, top: 4398, width: 232, height: 74, note: 'truck door decal + phone + sticker' },
      { left: 50, top: 4548, width: 256, height: 132, note: 'trailer decal + phone + QR code + logo mark' },
      { left: 368, top: 5434, width: 165, height: 32, note: 'footer copyright name' },
    ],
  },
  {
    in: SRC + 'replacement-site-ORIGINAL.webp',
    out: OUT + 'replacement-site.webp',
    size: { w: 796, h: 6899 },
    regions: [
      { left: 25, top: 8, width: 255, height: 56, mode: 'light', note: 'HERO wordmark — softened, stays legible (owner request)' },
      { left: 586, top: 18, width: 158, height: 32, mode: 'light', note: 'HERO phone — softened, stays legible (owner request)' },
      { left: 327, top: 449, width: 133, height: 32, mode: 'light', note: 'HERO call button phone — softened (owner request)' },
      { left: 163, top: 654, width: 72, height: 26, note: 'licence number' },
      { left: 28, top: 5274, width: 80, height: 36, note: 'owner first name in testimonial' },
      { left: 84, top: 5505, width: 165, height: 30, note: 'customer full name' },
      { left: 434, top: 5852, width: 140, height: 36, note: 'CTA phone' },
      { left: 25, top: 6112, width: 255, height: 65, note: 'footer wordmark + tagline' },
      { left: 420, top: 6148, width: 160, height: 40, note: 'footer phone' },
      { left: 420, top: 6190, width: 218, height: 30, note: 'footer email' },
      { left: 420, top: 6222, width: 295, height: 30, note: 'footer address' },
      { left: 32, top: 6286, width: 132, height: 32, note: 'licence badge' },
      { left: 25, top: 6796, width: 298, height: 30, note: 'footer copyright name' },
      { left: 563, top: 6796, width: 225, height: 30, note: 'footer licence number' },
    ],
  },
];

// Two treatments:
//
//   'heavy' (default) — downsample, upsample, then blur. Destroys the glyphs
//       outright; a blur on its own can leave text shape readable. Used for
//       anything that identifies a person, an address or a contact route.
//
//   'light' — a gentle blur only. Softens the branding without erasing it, for
//       the hero area the owner wants to stay recognisable. Note this is
//       deliberately reversible by eye: treat it as styling, not redaction.
const LIGHT_SIGMA = 4;

async function redactRegion(src, r) {
  const base = sharp(src).extract({
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
  });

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
    overlays.push({ input: await redactRegion(job.in, r), left: r.left, top: r.top });
  }

  const info = await sharp(job.in).composite(overlays).webp({ quality: 82 }).toFile(job.out);
  console.log(
    `${job.out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB  ` +
      `(${job.regions.filter((r) => r.mode !== 'light').length} redacted, ` +
      `${job.regions.filter((r) => r.mode === 'light').length} softened)`
  );
}
