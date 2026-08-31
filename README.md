# BuiltWeb Agency — builtweb.agency

Portfolio and sales site for **BuiltWeb Agency** — websites for contractors in
Kentucky and nearby states.

- **Offer:** $297 one-time build + $39/month hosting & care
- **Contact:** yassine@builtweb.agency
- **Deployed to:** [builtweb.agency](https://builtweb.agency)

## How the build works

The site is a single static page. A small Node build injects values from
`site.config.mjs` into `src/index.template.html` and writes `index.html`.

```
site.config.mjs          prices, contact details, portfolio list, FAQ
src/index.template.html  markup with {{TOKENS}}
build.mjs                injects config -> index.html, generates JSON-LD
index.html               GENERATED — do not edit by hand
```

| Command | What it does |
| --- | --- |
| `npm run build` | One-off build of `index.html` |
| `npm run dev` | Build, watch for changes, serve on http://localhost:3000 |
| `npm run preview` | Build once and serve |

**Changing a price** is a one-line edit in `site.config.mjs`, then `npm run build`.

`index.html` is committed so Netlify keeps publishing from `.` with no build
command — the deploy path is unchanged.

## Assets

- `public/founder.webp` (+`@2x`) — founder photo, square, generated from
  `source-photos/` (which is gitignored)
- `og-image.png` — social share card, regenerate with `node scripts/make-og.mjs`
- `public/work/` — portfolio screenshots (see below)

### Adding portfolio screenshots

Drop files into `public/work/`, then set `image` in the `portfolio` array in
`site.config.mjs`. Any entry left as `image: null` renders a grey placeholder.
Recommended: **1600×1000 (16:10), WebP or PNG**.

## Contact form

Powered by Netlify Forms (`data-netlify="true"`). Submissions appear under
**Forms** in the Netlify dashboard — add a notification there to forward them
to yassine@builtweb.agency.
