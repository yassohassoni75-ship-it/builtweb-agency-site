/**
 * Builds the portfolio grid thumbnails.
 *
 * The sources are full-page captures (1100 x ~8000). The grid only ever shows
 * a 16:10 card, so we crop the hero and downscale — publishing the full page
 * would add ~1.7MB for images displayed at ~350px wide.
 *
 * Business name, phone and location are softened with a light blur (owner's
 * call: recognisable, not erased). Anything belonging to a third party —
 * customer names, other companies — sits below the crop and is never
 * published at all.
 *
 *   node scripts/make-portfolio-shots.mjs
 */
import sharp from 'sharp';

const SRC = 'source-photos/showcase/';
const OUT = 'public/work/';

const OUT_WIDTH = 900;              // ~2x the largest rendered card width
const ASPECT = 10 / 16;             // matches .work-thumb aspect-ratio
const LIGHT_SIGMA = 4;              // same softening as the showcase hero

const shots = [
  {
    in: SRC + 'Five start electrical.webp',
    out: OUT + 'electrical-frankfort.webp',
    cropWidth: 1100,
    soften: [
      { left: 26, top: 206, width: 335, height: 26, note: 'company name eyebrow' },
      { left: 120, top: 545, width: 142, height: 30, note: 'phone in call button' },
      { left: 26, top: 678, width: 430, height: 10, note: 'street address clipped by the crop edge' },
    ],
  },
  {
    in: SRC + 'Duffer construction.webp',
    out: OUT + 'general-contractor-franklin.webp',
    cropWidth: 1100,
    soften: [
      // no wordmark falls inside this crop — only the phone needs softening
      { left: 84, top: 553, width: 126, height: 28, note: 'phone in call button' },
    ],
  },
  {
    in: SRC + 'Cruz remodeling.webp',
    out: OUT + 'remodeling-louisville.webp',
    cropWidth: 1100,
    soften: [
      { left: 34, top: 260, width: 690, height: 132, note: 'company wordmark, both lines' },
      { left: 82, top: 537, width: 148, height: 28, note: 'phone in call button' },
    ],
  },
];

for (const shot of shots) {
  const meta = await sharp(shot.in).metadata();
  const cropHeight = Math.round(shot.cropWidth * ASPECT);

  if (meta.width !== shot.cropWidth) {
    throw new Error(`${shot.in}: expected width ${shot.cropWidth}, got ${meta.width}`);
  }
  if (meta.height < cropHeight) {
    throw new Error(`${shot.in}: too short to crop ${cropHeight}px`);
  }

  const overlays = [];
  for (const r of shot.soften) {
    if (r.left + r.width > shot.cropWidth || r.top + r.height > cropHeight) {
      throw new Error(`soften region outside the crop in ${shot.in}: ${JSON.stringify(r)}`);
    }
    overlays.push({
      input: await sharp(shot.in).extract(r).blur(LIGHT_SIGMA).toBuffer(),
      left: r.left,
      top: r.top,
    });
  }

  // sharp runs composite AFTER resize no matter how the calls are chained, so
  // overlay coordinates would land in output space rather than source space.
  // Composite at native size first, then resize in a second pass.
  const composited = await sharp(shot.in)
    .extract({ left: 0, top: 0, width: shot.cropWidth, height: cropHeight })
    .composite(overlays)
    .toBuffer();

  const info = await sharp(composited).resize(OUT_WIDTH).webp({ quality: 80 }).toFile(shot.out);

  console.log(
    `${shot.out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(1)} KB  ` +
      `(${shot.soften.length} softened)`
  );
}
