/**
 * BuiltWeb Agency — single source of truth for pricing, contact and content.
 * Change a value here and run `npm run build` to update every place it appears.
 */

export const contact = {
  email: 'yassine@builtweb.agency',
  // TODO: replace with the real number in full international format, digits only.
  // Example: '15025550147' for +1 (502) 555-0147
  whatsappNumber: '10000000000',
  whatsappMessage: "Hi Yassine, I saw my site on builtweb.agency",
};

export const pricing = {
  buildPrice: '$297',
  buildTerm: 'one-time',
  monthlyPrice: '$39',
  monthlyTerm: '/month',

  summary:
    "$297 to build it. $39 a month to host it, keep it running, and change it whenever you need. That's the whole price.",
  sameQuote: "It's the same price I quote you on Messenger.",
  noHidden: 'No hidden fees. No long contracts. You own everything.',

  buildTitle: 'Website Build',
  buildFeatures: [
    'Custom designed around your actual business and your actual job photos',
    'Mobile-optimized on every device',
    'Click-to-call and quote form',
    'Built before you pay — you see it first',
    'You own everything, no lock-in',
  ],

  monthlyTitle: 'Hosting &amp; Care',
  monthlyFeatures: [
    'Hosting, domain management, and SSL',
    'Unlimited small edits — new photos, prices, hours',
    'Uptime monitoring',
    'Message me directly, no ticket system',
  ],
};

export const site = {
  name: 'BuiltWeb Agency',
  url: 'https://builtweb.agency',
  founder: 'Yassine',
  region: 'Kentucky and nearby',
  metaDescription:
    'I build a real working website for your contracting business before you pay anything. $297 to build, $39/month to host and maintain. Kentucky and nearby.',
};

/**
 * Recent builds. `image: null` renders a labelled grey placeholder.
 * Drop a screenshot into /public/work/ and set `image` to its filename.
 */
export const portfolio = [
  // Built sites first — real screenshots lead the grid.
  // width/height are the intrinsic size of the published file; they drive the
  // <img> attributes and the scroll-duration maths. Regenerate the images with
  // scripts/make-portfolio-shots.mjs, which prints these values.
  { trade: 'Electrical contractor',           region: 'Frankfort, KY',  image: 'electrical-frankfort.webp',           width: 640, height: 4598 },
  { trade: 'General contractor',              region: 'Franklin, KY',   image: 'general-contractor-franklin.webp',    width: 640, height: 4822 },
  { trade: 'Remodeling and roofing',          region: 'Louisville, KY', image: 'remodeling-louisville.webp',          width: 640, height: 4998 },

  { trade: 'Concrete and masonry contractor', region: 'Somerset, KY',   image: null },
  { trade: 'Custom home builder',             region: 'south central KY', image: null },
  { trade: 'Insulation contractor',           region: 'northern KY',    image: null },
  { trade: 'Painting contractor',             region: 'central KY',     image: null },
  { trade: 'Seamless gutters',                region: 'Georgetown, KY', image: null },
  { trade: 'General contracting',             region: 'eastern KY',     image: null },
];

export const faq = [
  {
    q: 'Why would you build a site before I pay you?',
    a: "Because telling you it'll look good is worth nothing and showing you is worth something. It costs me a few hours. If you say no, I've lost a few hours.",
  },
  {
    q: 'What am I actually paying for each month?',
    a: 'Hosting, your domain, SSL, and any changes you want made. New job photos, new prices, new hours — you message me, I do it. The $297 is the build. The $39 keeps it live and current.',
  },
  {
    q: 'What do I actually own?',
    a: "The code, the design, the domain. If you want to move it somewhere else or hire someone else, I'll help you do it.",
  },
  {
    q: 'Am I locked into a contract?',
    a: 'No. Cancel the monthly any time, keep the site.',
  },
  {
    q: 'Are you local to me?',
    a: "No — I work remotely, and everything happens over Messenger, WhatsApp, and email. If you'd rather sit across a table from somebody, hire local. I'd genuinely rather tell you that now.",
  },
  {
    q: "How do I pay, and how do I know you won't disappear?",
    a: "PayPal invoice. You get buyer protection, I don't — if I vanish, you dispute it and get your money back. That's deliberate. You're trusting somebody you've never met, so the payment method should protect you, not me.",
  },
  {
    q: 'How long until it&rsquo;s live?',
    a: 'The site already exists by the time you see it. Connecting your domain and going live takes a few days.',
  },
];

/**
 * Before/after showcase.
 * width/height are the real intrinsic pixel dimensions of each file — they
 * drive the <img> attributes (no layout shift) and the scroll-duration maths.
 * Filenames are deliberately neutral: the business is not named anywhere.
 */
export const showcase = {
  heading: 'This is what most contractors have.',
  subline:
    'Same business. Same photos. Same forty years of work. One of these gets the phone call.',
  frame: {
    desktopHeight: 420,
    mobileHeight: 300,
    pixelsPerSecond: 280,
    minDuration: 3,
    maxDuration: 16,
  },
  shots: [
    {
      key: 'before',
      label: 'Before',
      tone: 'muted',
      image: 'public/showcase/existing-site.webp',
      width: 980,
      height: 5467,
      alt: "A contractor's existing website",
    },
    {
      key: 'after',
      label: 'After',
      tone: 'accent',
      image: 'public/showcase/replacement-site.webp',
      width: 796,
      height: 6899,
      alt: 'The replacement site I built for the same business',
    },
  ],
};
