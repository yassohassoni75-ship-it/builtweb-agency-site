/**
 * Builds the portfolio grid images.
 *
 * These render as <ScrollShot> frames — the card shows the top of the page and
 * scrolls the whole thing on hover — so the FULL page is published, not a crop.
 * The sources are ~8000px tall and 1.7MB combined; they are downscaled to
 * OUT_WIDTH, which is comfortably past retina for a ~353px card and keeps the
 * three of them to roughly a third of their original weight.
 *
 * Only the hero branding is softened, with the same light blur as the showcase.
 * Deeper occurrences (sticky nav, footer) are left alone: at card width they
 * render about 4px tall and are illegible either way.
 *
 *   node scripts/make-portfolio-shots.mjs
 */
import sharp from 'sharp';

const SRC = 'source-photos/showcase/';
const OUT = 'public/work/';

const OUT_WIDTH = 640;    // ~1.8x the largest rendered card width
const QUALITY = 72;
const LIGHT_SIGMA = 4;    // same softening as the showcase hero

// Regions are in the source image's pixel space (all three are 1100px wide).
const shots = [
  {
    in: SRC + 'Five start electrical.webp',
    out: OUT + 'electrical-frankfort.webp',
    soften: [
      { left: 26, top: 206, width: 335, height: 26, note: 'hero company name' },
      { left: 120, top: 545, width: 142, height: 30, note: 'hero phone' },
    ],
  },
  {
    in: SRC + 'Duffer construction.webp',
    out: OUT + 'general-contractor-franklin.webp',
    soften: [
      // no wordmark in the hero — the header is transparent over the photo
      { left: 84, top: 553, width: 126, height: 28, note: 'hero phone' },
    ],
  },
  {
    in: SRC + 'Cruz remodeling.webp',
    out: OUT + 'remodeling-louisville.webp',
    soften: [
      { left: 34, top: 260, width: 690, height: 132, note: 'hero wordmark, both lines' },
      { left: 82, top: 537, width: 148, height: 28, note: 'hero phone' },
    ],
  },
];

const results = [];

for (const shot of shots) {
  const meta = await sharp(shot.in).metadata();

  const overlays = [];
  for (const r of shot.soften) {
    if (r.left + r.width > meta.width || r.top + r.height > meta.height) {
      throw new Error(`soften region out of bounds in ${shot.in}: ${JSON.stringify(r)}`);
    }
    overlays.push({
      input: await sharp(shot.in).extract(r).blur(LIGHT_SIGMA).toBuffer(),
      left: r.left,
      top: r.top,
    });
  }

  // sharp runs composite AFTER resize however the calls are chained, so the
  // overlays would land in output space. Composite at native size, then resize.
  const composited = await sharp(shot.in).composite(overlays).toBuffer();
  const info = await sharp(composited).resize(OUT_WIDTH).webp({ quality: QUALITY }).toFile(shot.out);

  results.push({ out: shot.out, w: info.width, h: info.height, kb: info.size / 1024 });
  console.log(
    `${shot.out}  ${meta.width}x${meta.height} -> ${info.width}x${info.height}  ` +
      `${(info.size / 1024).toFixed(1)} KB  (${shot.soften.length} softened)`
  );
}

const total = results.reduce((s, r) => s + r.kb, 0);
console.log(`\ntotal ${total.toFixed(1)} KB`);
console.log('intrinsic sizes for site.config.mjs:');
results.forEach((r) => console.log(`  ${r.out.split('/').pop()}  ${r.w} x ${r.h}`));
