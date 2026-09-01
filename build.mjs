/**
 * BuiltWeb Agency — build step.
 * Injects values from site.config.mjs into src/index.template.html
 * and writes index.html at the repo root.
 *
 *   npm run build     one-off build
 *   npm run dev       build, watch for changes, serve on :3000
 */
import { readFileSync, writeFileSync, watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { showcaseSection } from './scripts/scrollshot.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = join(root, 'src', 'index.template.html');
const OUT = join(root, 'index.html');

const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

const escAttr = (v) => String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function featureList(items, indent = '              ') {
  return items.map((f) => `${indent}<li>${CHECK} ${f}</li>`).join('\n');
}

const CHROME = `<div class="shot-chrome" aria-hidden="true">
              <span class="shot-dot"></span>
              <span class="shot-dot"></span>
              <span class="shot-dot"></span>
              <span class="shot-pill"></span>
            </div>`;

// Cards with a screenshot are <ScrollShot> frames: same data-* hooks as the
// showcase, so the same runtime drives hover, touch playback and drag. The
// placeholders keep the chrome bar so every card in the grid is the same shape.
function portfolioHtml(items) {
  return items
    .map((it) => {
      const isShot = Boolean(it.image);

      const body = isShot
        ? `<div class="shot-view" data-view>
              <img class="shot-img" data-img
                   src="public/work/${it.image}"
                   width="${it.width}" height="${it.height}"
                   loading="lazy" decoding="async" draggable="false"
                   alt="${it.trade}, ${it.region} — website I built" />
            </div>
            <span class="shot-hint" data-hint>
              <span class="hint-hover">Hover to scroll</span>
              <span class="hint-touch">Scroll to preview</span>
            </span>`
        : `<div class="work-ph" role="img" aria-label="Screenshot placeholder">SCREENSHOT<br />PLACEHOLDER</div>`;

      return `        <article class="work-item reveal"${isShot ? ' data-shot' : ''}>
          <div class="shot-frame work-frame">
            ${CHROME}
            ${body}
          </div>
          <div class="work-meta">
            <div class="trade">${it.trade}</div>
            <div class="region">${it.region}</div>
          </div>
        </article>`;
    })
    .join('\n');
}

function faqHtml(items) {
  return items
    .map(
      (it) => `        <details class="faq-item">
          <summary>${it.q}${CHEV}</summary>
          <div class="faq-a">${it.a}</div>
        </details>`
    )
    .join('\n');
}

function jsonLd(site, pricing, contact) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: site.name,
    url: site.url,
    email: contact.email,
    description: site.metaDescription,
    founder: { '@type': 'Person', name: site.founder },
    areaServed: { '@type': 'State', name: 'Kentucky' },
    serviceType: 'Website design and hosting for contractors',
    makesOffer: [
      {
        '@type': 'Offer',
        name: 'Website Build',
        price: pricing.buildPrice.replace(/[^0-9.]/g, ''),
        priceCurrency: 'USD',
        description: 'One-time custom website build for a contracting business.',
      },
      {
        '@type': 'Offer',
        name: 'Hosting & Care',
        priceCurrency: 'USD',
        description: 'Hosting, domain management, SSL and unlimited small edits.',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: pricing.monthlyPrice.replace(/[^0-9.]/g, ''),
          priceCurrency: 'USD',
          unitCode: 'MON',
        },
      },
    ],
  };
  return JSON.stringify(data, null, 2)
    .split('\n')
    .map((l) => '  ' + l)
    .join('\n');
}

export function build({ quiet = false } = {}) {
  const cfg = `./site.config.mjs?t=${Date.now()}`;
  return import(cfg).then(({ site, pricing, contact, portfolio, faq, showcase }) => {
    let html = readFileSync(TEMPLATE, 'utf8');

    const waMsg = encodeURIComponent(contact.whatsappMessage);
    const tokens = {
      PAGE_TITLE: 'BuiltWeb Agency — Websites for Contractors, Built Before You Pay',
      OG_TITLE: 'BuiltWeb Agency — Websites for Contractors, Built Before You Pay',
      META_DESCRIPTION: escAttr(site.metaDescription),
      SITE_URL: site.url,
      EMAIL: contact.email,
      WHATSAPP_URL: `https://wa.me/${contact.whatsappNumber}?text=${waMsg}`,
      JSON_LD: jsonLd(site, pricing, contact),
      PRICING_SUMMARY: pricing.summary,
      SAME_QUOTE: pricing.sameQuote,
      NO_HIDDEN: pricing.noHidden,
      BUILD_PRICE: pricing.buildPrice,
      BUILD_TERM: pricing.buildTerm,
      MONTHLY_PRICE: pricing.monthlyPrice,
      MONTHLY_TERM: pricing.monthlyTerm,
      BUILD_TITLE: pricing.buildTitle,
      MONTHLY_TITLE: pricing.monthlyTitle,
      BUILD_FEATURES: featureList(pricing.buildFeatures),
      MONTHLY_FEATURES: featureList(pricing.monthlyFeatures),
      PORTFOLIO: portfolioHtml(portfolio),
      FAQ: faqHtml(faq),
      SHOWCASE: showcaseSection(showcase),
    };

    for (const [key, value] of Object.entries(tokens)) {
      // function replacer: values contain "$" (e.g. $297) which would
      // otherwise be parsed as replacement patterns like $2.
      html = html.replaceAll(`{{${key}}}`, () => value);
    }

    const leftover = [...new Set(html.match(/\{\{[A-Z_]+\}\}/g) || [])];
    if (leftover.length) throw new Error(`Unreplaced tokens: ${leftover.join(', ')}`);

    writeFileSync(OUT, html);

    const warnings = [];
    if (/^1?0{10,}$/.test(contact.whatsappNumber))
      warnings.push('WhatsApp number is still the placeholder in site.config.mjs');
    const missing = portfolio.filter((p) => !p.image).length;
    if (missing) warnings.push(`${missing}/${portfolio.length} portfolio screenshots missing (grey placeholders rendered)`);

    if (!quiet) {
      console.log(`built index.html  (${(html.length / 1024).toFixed(1)} KB)`);
      warnings.forEach((w) => console.log('  warning: ' + w));
    }
    return html;
  });
}

const isWatch = process.argv.includes('--watch');
const isServe = process.argv.includes('--serve');
await build();
if (isWatch) {
  console.log('watching src/index.template.html and site.config.mjs …');
  let t;
  const rerun = () => {
    clearTimeout(t);
    t = setTimeout(() => build().catch((e) => console.error('build failed:', e.message)), 80);
  };
  watch(TEMPLATE, rerun);
  watch(join(root, 'site.config.mjs'), rerun);
}
if (isServe) {
  const { startServer } = await import('./scripts/dev-server.mjs');
  const port = Number(process.env.PORT) || 3000;
  await startServer(root, port);
  console.log(`
  ➜  local preview:  http://localhost:${port}
`);
}
