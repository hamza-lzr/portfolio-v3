# Hamza Lazaar — Portfolio v3

The third design of [the portfolio](https://github.com/hamza-lzr/portfolio), after [v2](https://github.com/hamza-lzr/portfolio-v2): same content, printed as a two-ink art book on graphite. Grey ink leads; red ink marks what is current, recovered or hovered.

## What's inside

- **Generative plates (p5.js).** Every visual is drawn from what it describes:
  - the hero prints the name in grey and red ink particles over a running candle tape;
  - Manar is an order book, Maaloumati the Java EE tangle rebuilt as ordered flows on the same Oracle base, the airport badges project a set of access rings, and the client portal a request lifecycle behind a JWT check;
  - experience is a seismograph at true time scale, the stack a live schema tied to its table, and contact sits over a halftone sea.
- **Recruiter first.** All text is real HTML (the hero name is an `h1` the particles print over), CVs download in the page's language, and every project links to its case study.
- **Light on the page.** p5 loads on demand, each sketch pauses off screen and rebuilds on resize, and reduced motion gets still frames.
- **Bilingual.** English at `/`, French at `/fr`, case studies at `/en/work/<slug>` and `/fr/work/<slug>`.
- **Kept from v2:** the nav and ⌘K command menu, the footer, the case studies and the badges demo, re-pointed to the graphite and red tokens.

## Where things are

- `app/v3/V3Home.tsx` — the homepage
- `app/v3/sketches.ts` — the p5 sketches; `app/v3/Sketch.tsx` mounts them
- `app/v3/copy.ts` — v3 homepage copy (EN/FR)
- `app/v3/v3.css` — v3 styles and the token overrides
- `app/content.ts`, `app/work-content.ts`, `app/writing-content.ts` — content shared with v1 and v2
- `scripts/cv/build.py` — generates the CVs in `public/cv/`

## Stack

Next.js (App Router) · React · TypeScript · p5.js · plain CSS · deployed on Vercel

Fonts are self-hosted: Archivo (variable, width and weight axes, Latin subset, OFL, in `app/fonts/`) and Geist Mono (from the `geist` package).

## Running locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

`NEXT_PUBLIC_SITE_URL` sets the canonical URL used in metadata and the sitemap. On Vercel it defaults to the project's production domain.
