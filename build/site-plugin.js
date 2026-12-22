/* ============================================================
   build/site-plugin.js — make the site readable without JavaScript.

   Chat assistants (ChatGPT, Perplexity…) and link-preview bots read the raw
   HTML and never run the React bundle, so a plain SPA looks like an empty
   <div id="root"> to them. This plugin renders the real content from
   src/data/content.js at build time:

     index.html            head tags (title, description, canonical, Open Graph,
                           JSON-LD ProfilePage) + a semantic HTML snapshot in #root
     work/<slug>.html      the same for every case study (served at /work/<slug>
                           thanks to "cleanUrls" in vercel.json)
     index.md, work/*.md   Markdown twins (linked with rel="alternate")
     llms.txt              a short index for AI tools
     sitemap.xml, robots.txt

   React replaces the snapshot on mount, so visitors with JS see the normal site.
   Everything is generated — edit content.js, never the outputs.
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import {
  SITE, PROFILE, LINKS, PROJECTS, DETAILS, EDUCATION, SKILLS, ABOUT,
} from '../src/data/content.js';

const BASE = SITE.url.replace(/\/$/, '');
const TODAY = new Date().toISOString().slice(0, 10);
const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const EXPERIENCE = ['aws-backbone', 'audi', 'mars', 'wpp'];
const RESEARCH = ['coding-agents'];
const PROJECT_SLUGS = ['rag-news'];
const bySlug = (slug) => ({ card: PROJECTS.find((p) => p.slug === slug), d: DETAILS[slug] });
/* a case with a step diagram keeps its decisions in the steps (step 0 is the overview) */
const approachOf = (d) => d.approach || (d.diagram ? d.diagram.steps.slice(1).map((x) => ({ t: x.t, b: x.b })) : []);
const approachTitle = (d) => (d.diagram ? 'How it works' : 'Approach');

/* ---------------- <head> ---------------- */
function headTags({ title, description, urlPath, mdPath, ld }) {
  const url = BASE + urlPath;
  const img = BASE + SITE.ogImage;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" type="text/markdown" href="${mdPath}" title="Markdown version of this page" />`,
    `<meta property="og:type" content="${urlPath === '/' ? 'profile' : 'article'}" />`,
    `<meta property="og:site_name" content="${esc(PROFILE.name)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${esc(`${PROFILE.name} — ${PROFILE.headline}`)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ld ? jsonld(ld) : '',
  ].filter(Boolean).join('\n  ');
}

function personLd() {
  return {
    '@type': 'Person',
    '@id': `${BASE}/#person`,
    name: PROFILE.name,
    alternateName: [PROFILE.legalName, ...PROFILE.altNames.filter((n) => n !== PROFILE.name)],
    jobTitle: PROFILE.role,
    description: PROFILE.summary,
    url: `${BASE}/`,
    email: `mailto:${LINKS.email}`,
    sameAs: [LINKS.linkedin, LINKS.github],
    alumniOf: EDUCATION.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.school })),
    knowsAbout: ['Distributed systems', 'Network infrastructure', 'Traffic engineering', 'BGP', 'Data engineering',
      'Stream processing', 'Retrieval-augmented generation', 'LLM coding agents', 'Rust', 'Python', 'Java', 'Go', 'AWS', 'Kafka'],
  };
}
const homeLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  dateModified: TODAY,
  url: `${BASE}/`,
  mainEntity: personLd(),
});
const caseLd = (card) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: PROFILE.name, item: `${BASE}/` },
    { '@type': 'ListItem', position: 2, name: card.title, item: `${BASE}/work/${card.slug}` },
  ],
});

/* ---------------- HTML snapshots ---------------- */
function contactLinks() {
  return `<nav class="pr-links" aria-label="Contact">
      <a href="${LINKS.resume}">Résumé (PDF)</a>
      <a href="mailto:${esc(LINKS.email)}">${esc(LINKS.email)}</a>
      <a href="${LINKS.linkedin}">LinkedIn</a>
      <a href="${LINKS.github}">GitHub</a>
    </nav>`;
}

function caseSummaryHtml(slug) {
  const { card, d } = bySlug(slug);
  if (!card || !d) return '';
  const items = (d.highlights || []).map((h) => `<li><b>${esc(h.metric)}</b> ${esc(h.label)} — ${esc(h.body)}</li>`).join('\n          ');
  return `<article>
        <h3><a href="/work/${slug}">${esc(card.title)}</a></h3>
        <p class="pr-meta">${esc(d.role)} · ${esc(d.period)} · ${esc(d.location)}</p>
        <p>${esc(d.overview)}</p>
        <ul>
          ${items}
        </ul>
      </article>`;
}

function homeSnapshot() {
  const section = (title, slugs) => `<section>
      <h2>${title}</h2>
      ${slugs.map(caseSummaryHtml).join('\n      ')}
    </section>`;
  const edu = EDUCATION.map((e) => `<article>
        <h3>${esc(e.school)}</h3>
        <p class="pr-meta">${esc(e.degree)} · ${esc(e.period)} · ${esc(e.location)}</p>
        <p>${esc(e.detail)}</p>
      </article>`).join('\n      ');
  const skills = SKILLS.map((s) => `<li><b>${esc(s.group)}:</b> ${esc(s.items)}</li>`).join('\n        ');
  return `<div class="prerender">
  <header class="pr-head">
    <p class="pr-kicker">Hello! I'm</p>
    <h1 class="pr-name">${esc(PROFILE.name)}</h1>
    <p class="pr-alt">${esc(PROFILE.legalName)} on my résumé · ${esc(PROFILE.role)}</p>
    <p class="pr-lede">${esc(PROFILE.headline)}. ${esc(PROFILE.heroLine)}</p>
    <p class="pr-open">● ${esc(PROFILE.status)}</p>
    ${contactLinks()}
  </header>
  <main class="pr-main">
    <section>
      <h2>About</h2>
      <p>${esc(PROFILE.summary)} I started in business and film, so I care as much about how a system reads as how it runs.</p>
      <ul>
        ${ABOUT.principles.map((x) => `<li><b>${esc(x.b)}</b> ${esc(x.t)}</li>`).join('\n        ')}
      </ul>
    </section>
    ${section('Experience', EXPERIENCE)}
    ${section('Research', RESEARCH)}
    ${section('Projects', PROJECT_SLUGS)}
    <section>
      <h2>Education</h2>
      ${edu}
    </section>
    <section>
      <h2>Skills</h2>
      <ul>
        ${skills}
      </ul>
    </section>
    <section>
      <h2>Contact</h2>
      <p>${esc(PROFILE.status)}. Graduating May 2027. Email is the fastest way to reach me.</p>
      ${contactLinks()}
    </section>
  </main>
</div>`;
}

function caseSnapshot(slug) {
  const { card, d } = bySlug(slug);
  const i = PROJECTS.findIndex((p) => p.slug === slug);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  return `<div class="prerender">
  <header class="pr-head">
    <p class="pr-kicker"><a href="/">${esc(PROFILE.name)}</a> · ${esc(card.no)}</p>
    <h1 class="pr-name">${esc(card.title)}</h1>
    <p class="pr-alt">${esc(d.role)} · ${esc(d.period)} · ${esc(d.location)}</p>
    <p class="pr-lede">${esc(d.overview)}</p>
    ${contactLinks()}
  </header>
  <main class="pr-main">
    <section>
      <h2>${approachTitle(d)}</h2>
      ${d.diagram && d.diagram.lede ? `<p>${esc(d.diagram.lede)}</p>` : ''}
      <ul>
        ${approachOf(d).map((x) => `<li><b>${esc(x.t)}.</b> ${esc(x.b)}</li>`).join('\n        ')}
      </ul>
    </section>
    <section>
      <h2>Impact</h2>
      <ul>
        ${(d.highlights || []).map((h) => `<li><b>${esc(h.metric)}</b> ${esc(h.label)} — ${esc(h.body)}</li>`).join('\n        ')}
      </ul>
    </section>
    <section>
      <h2>Stack</h2>
      <ul>
        ${(d.stack || []).map((g) => `<li><b>${esc(g.group)}:</b> ${esc(g.items.join(', '))}</li>`).join('\n        ')}
      </ul>
    </section>
    <section>
      <h2>More work</h2>
      <p><a href="/work/${prev.slug}">← ${esc(prev.title)}</a> · <a href="/work/${next.slug}">${esc(next.title)} →</a> · <a href="/">All work</a></p>
    </section>
  </main>
</div>`;
}

/* ---------------- Markdown + llms.txt ---------------- */
function caseMd(slug, level = 1) {
  const { card, d } = bySlug(slug);
  const h = '#'.repeat(level);
  return [
    `${h} ${card.title}`,
    '',
    `${d.role} · ${d.period} · ${d.location}`,
    '',
    d.overview,
    '',
    `${h}# ${approachTitle(d)}`,
    '',
    ...(d.diagram && d.diagram.lede ? [d.diagram.lede, ''] : []),
    ...approachOf(d).map((x) => `- **${x.t}.** ${x.b}`),
    '',
    `${h}# Impact`,
    '',
    ...(d.highlights || []).map((x) => `- **${x.metric}** ${x.label} — ${x.body}`),
    '',
    `${h}# Stack`,
    '',
    ...(d.stack || []).map((g) => `- ${g.group}: ${g.items.join(', ')}`),
    '',
    `HTML version: ${BASE}/work/${slug}`,
    '',
  ].join('\n');
}

function indexMd() {
  const block = (title, slugs) => [`## ${title}`, '', ...slugs.map((s) => caseMd(s, 3))].join('\n');
  return [
    `# ${PROFILE.name} (${PROFILE.legalName}) — ${PROFILE.role}`,
    '',
    `> ${PROFILE.summary}`,
    '',
    `${PROFILE.status}. Graduating May 2027. Based in ${PROFILE.location}.`,
    '',
    `- Résumé (PDF): ${BASE}${LINKS.resume}`,
    `- Email: ${LINKS.email}`,
    `- LinkedIn: ${LINKS.linkedin}`,
    `- GitHub: ${LINKS.github}`,
    '',
    block('Experience', EXPERIENCE),
    block('Research', RESEARCH),
    block('Projects', PROJECT_SLUGS),
    '## Education',
    '',
    ...EDUCATION.map((e) => `- **${e.school}** — ${e.degree}, ${e.period}. ${e.detail}`),
    '',
    '## Skills',
    '',
    ...SKILLS.map((s) => `- **${s.group}:** ${s.items}`),
    '',
  ].join('\n');
}

function llmsTxt() {
  const line = (slug) => {
    const { card } = bySlug(slug);
    return `- [${card.title}](${BASE}/work/${slug}.md): ${card.role}. ${card.blurb}`;
  };
  return [
    `# ${PROFILE.name}`,
    '',
    `> ${PROFILE.summary}`,
    '',
    `${PROFILE.name} is the name used online; the résumé reads ${PROFILE.legalName}. ${PROFILE.status}, graduating May 2027.`,
    '',
    '## Profile',
    '',
    `- [Full profile](${BASE}/index.md): experience, research, projects, education and skills in one page`,
    `- [Résumé (PDF)](${BASE}${LINKS.resume}): one-page résumé`,
    '',
    '## Case studies',
    '',
    ...[...EXPERIENCE, ...RESEARCH, ...PROJECT_SLUGS].map(line),
    '',
    '## Contact',
    '',
    `- [Email](mailto:${LINKS.email})`,
    `- [LinkedIn](${LINKS.linkedin})`,
    `- [GitHub](${LINKS.github})`,
    '',
  ].join('\n');
}

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...PROJECTS.map((p) => `/work/${p.slug}`)].map((u) => `  <url><loc>${BASE}${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`;

/* Content-Signal: search engines and AI assistants may read and cite the site
   (ai-input=yes); training on it is declined (ai-train=no). Flip if you prefer. */
const robots = () => `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

Sitemap: ${BASE}/sitemap.xml
`;

/* ---------------- page assembly ---------------- */
const HEAD_RE = /<!--site:head:start-->[\s\S]*?<!--site:head:end-->/;
const BODY_RE = /<!--site:prerender:start-->[\s\S]*?<!--site:prerender:end-->/;
const wrapHead = (s) => `<!--site:head:start-->\n  ${s}\n  <!--site:head:end-->`;
const wrapBody = (s) => `<!--site:prerender:start-->\n${s}\n<!--site:prerender:end-->`;

function homePage(html) {
  const head = headTags({
    title: `${PROFILE.name} — ${PROFILE.role} · Distributed Systems & Infrastructure`,
    description: PROFILE.metaDescription,
    urlPath: '/',
    mdPath: '/index.md',
    ld: homeLd(),
  });
  return html.replace(HEAD_RE, wrapHead(head)).replace(BODY_RE, wrapBody(homeSnapshot()));
}

function casePage(html, slug) {
  const { card } = bySlug(slug);
  const head = headTags({
    title: `${card.title} — ${PROFILE.name}`,
    description: card.blurb,
    urlPath: `/work/${slug}`,
    mdPath: `/work/${slug}.md`,
    ld: caseLd(card),
  });
  return html.replace(HEAD_RE, wrapHead(head)).replace(BODY_RE, wrapBody(caseSnapshot(slug)));
}

export default function sitePlugin() {
  let outDir = 'dist';
  return {
    name: 'coco-site-meta',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    transformIndexHtml(html) {
      if (!HEAD_RE.test(html) || !BODY_RE.test(html)) {
        throw new Error('[site-plugin] index.html is missing the <!--site:head--> / <!--site:prerender--> markers');
      }
      return homePage(html);
    },
    writeBundle() {
      const indexHtml = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      fs.mkdirSync(path.join(outDir, 'work'), { recursive: true });
      for (const p of PROJECTS) {
        if (!DETAILS[p.slug]) continue;
        fs.writeFileSync(path.join(outDir, 'work', `${p.slug}.html`), casePage(indexHtml, p.slug));
        fs.writeFileSync(path.join(outDir, 'work', `${p.slug}.md`), caseMd(p.slug));
      }
      fs.writeFileSync(path.join(outDir, 'index.md'), indexMd());
      fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt());
      fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap());
      fs.writeFileSync(path.join(outDir, 'robots.txt'), robots());
    },
  };
}
