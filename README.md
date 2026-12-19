# Coco Choi — Portfolio (React + Vite + Tailwind)

Live: https://coco-web-chi.vercel.app · Content matches the résumé `Coco_NG2027_Finalized` (Dec 2026).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs to dist/
npm run preview  # serve the production build locally
```

Requires Node.js 18+ (20+ recommended). Deployed on Vercel from `main`
(framework preset "Vite", build `npm run build`, output `dist`).

## Edit content in one place

Everything a visitor or a crawler reads comes from **`src/data/content.js`**:
profile and name, hero line, the six work cards, numbers, About facts,
chat answers, the tech graph, and every case study (overview → approach →
impact → stack). Change it there and both the React site and the generated
files below update on the next build.

| Want to change… | Edit |
| --- | --- |
| Name shown on the site (résumé name is `PROFILE.legalName`) | `PROFILE.first` / `PROFILE.last` / `PROFILE.name` |
| "Open to …" status, hero sentence, meta description | `PROFILE.status`, `PROFILE.heroLine`, `PROFILE.metaDescription` |
| Domain (canonical URL, sitemap, link previews) | `SITE.url` |
| Résumé | replace `public/resume.pdf` (keep the lowercase name — Vercel paths are case-sensitive) |
| Social preview image | `public/og.png` (1200×630) |

## What the build generates (build/site-plugin.js)

Chat assistants and link-preview bots read raw HTML and never run React, so
the build writes real content into the HTML:

- `index.html` and `work/<slug>.html` — title, description, canonical,
  Open Graph, JSON-LD, plus a semantic HTML snapshot inside `#root`
  (React replaces it on mount)
- `index.md`, `work/<slug>.md` — Markdown versions, linked with `rel="alternate"`
- `llms.txt`, `sitemap.xml`, `robots.txt`

`vercel.json` turns on clean URLs (`/work/aws-backbone` serves
`work/aws-backbone.html`), falls back to `index.html` for anything else, and
caches hashed assets for a year. Old links like `/#/work/audi` are upgraded
to `/work/audi` in `src/main.jsx`.

Note: `npm run dev` reads content.js once at start-up for the snapshot; restart
the dev server to see snapshot changes (the React UI hot-reloads as usual).

## Structure

```
index.html                 head markers + fonts + Spline runtime
build/site-plugin.js       pre-render / SEO / llms.txt / sitemap generator
vercel.json                clean URLs, SPA fallback, cache + content-type headers
src/
  main.jsx                 entry: BrowserRouter, global CSS imports
  App.jsx                  persistent chrome + routed content
  data/content.js          ← EDIT EVERYTHING HERE
  pages/Home.jsx           landing page
  pages/ProjectDetail.jsx  case study (lazy-loaded chunk)
  components/              Hero · TechStack · WhatIBuild · Numbers · Chat · About · Contact · …
  lib/                     Three.js scenes (tech graph, failover net, case demos, backdrops)
  styles/                  feature CSS (src/index.css is the original design system — untouched)
```

## Behavior notes

- **Intro splash** plays once per browser session, never on `/work/...`
  deep links, lasts ~1.7 s, and any click, key, wheel or touch skips it.
- **Chat** answers are hand-written in `content.js` and matched in the browser
  (no LLM). A question that names two specific topics ("Kafka at Audi and
  WPP?") gets a clarifying question instead of a guess.
- **Scroll progress** uses CSS scroll-driven animations where supported
  (Baseline since Oct 2026) and falls back to JS elsewhere.
- **Numbers** tiles live in `src/styles/numbers-elevated.css`; delete its import
  in `main.jsx` to return to the flat grid.
- Respects `prefers-reduced-motion` throughout. No `<StrictMode>` (several
  effects own long-lived WebGL / canvas resources).

## Tech

React 18 · Vite 5 · Tailwind CSS 3 · Three.js 0.128 · framer-motion · Lenis · Spline viewer
