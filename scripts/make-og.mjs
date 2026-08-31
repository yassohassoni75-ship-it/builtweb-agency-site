/**
 * Generates og-image.png (1200x630) from an inline SVG.
 * Run with: node scripts/make-og.mjs
 */
import sharp from 'sharp';
import { pricing } from '../site.config.mjs';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1220"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#0b1424"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.85" cy="0.05" r="0.7">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#f97316" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>

  <!-- B. mark -->
  <g transform="translate(80,74) scale(0.78)">
    <rect width="100" height="100" rx="24" fill="#ffffff" fill-opacity="0.07"/>
    <path fill="#ffffff" fill-rule="evenodd" d="M28 22 H52 A13.5 13.5 0 0 1 52 49 A14.5 14.5 0 0 1 52 78 H28 Z M44 31 H50 A7 6.5 0 0 1 50 44 H44 Z M44 55 H51 A8 7.5 0 0 1 51 70 H44 Z"/>
    <circle cx="72" cy="71" r="7" fill="#f97316"/>
  </g>
  <text x="182" y="140" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="34" font-weight="700" fill="#ffffff">BuiltWeb<tspan fill="#f97316">.agency</tspan></text>

  <text x="80" y="290" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="70" font-weight="700" fill="#ffffff">I build your website</text>
  <text x="80" y="372" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="70" font-weight="700" fill="#ffffff">before you pay me.</text>

  <text x="80" y="448" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="30" fill="#94a3b8">Websites for contractors — Kentucky and nearby.</text>

  <rect x="80" y="496" width="330" height="66" rx="14" fill="#f97316"/>
  <text x="245" y="539" text-anchor="middle" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="27" font-weight="700" fill="#ffffff">${pricing.buildPrice} to build it</text>
  <text x="440" y="539" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="27" fill="#cbd5e1">then ${pricing.monthlyPrice}${pricing.monthlyTerm} to keep it live</text>
</svg>`;

const out = new URL('../og-image.png', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const info = await sharp(Buffer.from(svg)).png({ quality: 90 }).toFile(out);
console.log(`og-image.png  ${info.width}x${info.height}  ${Math.round(info.size / 1024)}KB`);
