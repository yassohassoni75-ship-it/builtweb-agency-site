/**
 * <ScrollShot> — a fixed-height framed screenshot that scrolls itself.
 *
 * Reusable: call scrollShot(shot, frame) with any { image, label, alt, ... }.
 * The scroll duration is derived per instance so every frame moves at the
 * same pixels-per-second regardless of how tall its image is.
 */

/** travel distance in CSS px once the image is scaled to the frame width */
export function travelPx(shot, frameWidth, frameHeight) {
  const scaled = shot.height * (frameWidth / shot.width);
  return Math.max(0, scaled - frameHeight);
}

/** seconds, clamped — same speed for every image, not the same duration */
export function scrollDuration(shot, frameWidth, frame) {
  const travel = travelPx(shot, frameWidth, frame.desktopHeight);
  const raw = travel / frame.pixelsPerSecond;
  return Math.min(frame.maxDuration, Math.max(frame.minDuration, raw));
}

const esc = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function scrollShot(shot, frame, opts = {}) {
  // Build-time default so the frame behaves correctly before JS measures the
  // real width; the runtime recalculates on load and on resize.
  const assumedWidth = opts.assumedFrameWidth || 542;
  const dur = scrollDuration(shot, assumedWidth, frame).toFixed(2);

  return `        <figure class="shot" data-shot style="--shot-duration: ${dur}s">
          <figcaption class="shot-label shot-label--${esc(shot.tone)}">${esc(shot.label)}</figcaption>
          <div class="shot-frame">
            <div class="shot-chrome" aria-hidden="true">
              <span class="shot-dot"></span>
              <span class="shot-dot"></span>
              <span class="shot-dot"></span>
              <span class="shot-pill"></span>
            </div>
            <div class="shot-view" data-view>
              <img class="shot-img" data-img
                   src="${esc(shot.image)}"
                   width="${shot.width}" height="${shot.height}"
                   loading="lazy" decoding="async"
                   draggable="false"
                   alt="${esc(shot.alt)}" />
            </div>
            <span class="shot-hint" data-hint>
              <span class="hint-hover">Hover to scroll</span>
              <span class="hint-touch">Scroll to preview</span>
            </span>
          </div>
        </figure>`;
}

export function showcaseSection(showcase) {
  const frames = showcase.shots.map((s) => scrollShot(s, showcase.frame)).join('\n');
  return `  <!-- ============ SHOWCASE ============ -->
  <section class="pad" id="showcase">
    <div class="container">
      <div class="section-head reveal">
        <h2 class="section-title">${esc(showcase.heading)}</h2>
        <p>${esc(showcase.subline)}</p>
      </div>
      <div class="shot-grid reveal">
${frames}
      </div>
    </div>
  </section>`;
}
