import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProject, getDetail, prevNextProject, PROJECTS, SPLINE, PROFILE } from '../data/content.js';
import TechRing from '../components/TechRing.jsx';
import SplineScene from '../components/SplineScene.jsx';
import ImpactCoverflow from '../components/ImpactCoverflow.jsx';
import CaseDemo, { CASE_DEMO_SLUGS } from '../components/CaseDemo.jsx';
import CaseFX from '../components/CaseFX.jsx';
import CaseBackground from '../components/CaseBackground.jsx';
import StepDiagram from '../components/StepDiagram.jsx';
import '../styles/case-fx.css';
import '../styles/case-approach.css';
import '../styles/case-compact.css';

const EASE = [0.2, 0.7, 0.2, 1];
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const rise = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } };
const drawX = { hidden: { scaleX: 0, opacity: 0 }, show: { scaleX: 1, opacity: 1, transition: { duration: 0.6, ease: EASE } } };
const inView = { once: true, margin: '-12% 0px' };

/* per-project accent (presentational; text stays in content.js) — for the prev/next preview */
const ACCENT = {
  'aws-backbone': '#8FB4FF',
  mars: '#FF9EC4',
  'coding-agents': '#B9A6FF',
  audi: '#9EC0FF',
  wpp: '#D3B6FF',
  'rag-news': '#FFB0D0',
};
const accentOf = (slug) => ACCENT[slug] || '#B9A6FF';

/* full-bleed 3D backdrop per page (see lib/caseBackground.js):
   globe = AWS backbone · mars = socket swarm · audi = pipeline DAG ·
   wpp = identity-graph merge · agents = decision tree that asks · rag = embedding cloud */
const MOTIF = {
  'aws-backbone': 'globe',
  mars: 'mars',
  'coding-agents': 'agents',
  audi: 'audi',
  wpp: 'wpp',
  'rag-news': 'rag',
};
const motifOf = (slug) => MOTIF[slug] || 'field';

/* numbered sections — feeds both the headers and the right filament.
   Reading order a hiring manager wants: context → decisions → results → tools.
   A case with a step diagram ("How it works") folds its decisions into the
   diagram and drops the 3D demo; the others keep Approach + Demo for now. */
function sectionsFor(d, slug) {
  const list = [{ id: 'cs-overview', label: 'Overview' }];
  if (d && d.diagram) list.push({ id: 'cs-how', label: 'How it works' });
  else if (d && d.approach) list.push({ id: 'cs-approach', label: 'Approach' });
  if (d && d.highlights) list.push({ id: 'cs-impact', label: 'Impact' });
  if (d && d.stack) list.push({ id: 'cs-stack', label: 'Stack' });
  if (d && d.diagram == null && CASE_DEMO_SLUGS.has(slug)) list.push({ id: 'cs-demo', label: 'Demo' });
  return list.map((x, k) => ({ ...x, n: String(k + 1).padStart(2, '0') }));
}

function SectionHead({ children, n }) {
  return (
    <motion.h2 className="cs-h2"
      initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={inView} transition={{ duration: 0.5, ease: EASE }}>
      <motion.span className="cs-h2__rule" variants={drawX} initial="hidden" whileInView="show"
        viewport={inView} style={{ transformOrigin: 'left' }} />
      {n && <span className="cs-h2__n">{n}</span>}
      {children}
    </motion.h2>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const p = getProject(slug);
  const d = getDetail(slug);
  const ringItems = React.useMemo(
    () => (d && d.stack ? d.stack.flatMap((g) => g.items) : []),
    [slug], // d is derived from slug; rebuild the ring only when the project changes
  );
  const sections = React.useMemo(() => sectionsFor(d, slug), [slug]);
  const numOf = (id) => (sections.find((x) => x.id === id) || {}).n;

  // keep the tab title in step with the page (the pre-rendered HTML already has it)
  React.useEffect(() => {
    if (!p) return undefined;
    const prevTitle = document.title;
    document.title = `${p.title} — ${PROFILE.name}`;
    return () => { document.title = prevTitle; };
  }, [p]);

  if (!p) {
    return (
      <div>
        <main>
          <section className="section cs"><div className="wrap">
            <Link to="/" className="project-back">← Back to work</Link>
            <h1 className="cs-title">This case study has moved</h1>
            <p className="cs-overview">Here is everything that's on the site now:</p>
            <ul className="cs-approach cs-approach--links">
              {PROJECTS.map((x) => (
                <li key={x.slug} className="cs-approach__item">
                  <Link to={`/work/${x.slug}`} className="cs-approach__t">{x.title}</Link>
                  <p className="cs-approach__b">{x.role}</p>
                </li>
              ))}
            </ul>
          </div></section>
        </main>
      </div>
    );
  }

  const { prev, next } = prevNextProject(slug);
  const idx = Math.max(0, PROJECTS.findIndex((x) => x.slug === slug)) + 1;
  const idxStr = String(idx).padStart(2, '0');

  return (
    <div>
      <main>
        <article className="section cs">
          <CaseBackground motif={motifOf(slug)} accent={accentOf(slug)} />
          <div className="wrap">
            {/* decorative layer (sits behind the content) */}
            <div className="cs-glow" aria-hidden="true" />
            <CaseFX sections={sections} />
            <motion.div className="cs-index" aria-hidden="true"
              initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}>
              {idxStr}
            </motion.div>

            <Link to="/" state={{ scrollTo: '#build' }} className="project-back">← Back to work</Link>

            {/* enters naturally — a soft fade, nothing flies in. The homepage
                big-head character (SPLINE.home) sits INSIDE the hero on the right,
                ON TOP of the card — not in the page margin behind the frosted glass
                (which is what left her blurred + clipped before). */}
            <motion.header className="cs-hero"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.5, ease: EASE }}>
              <div className="cs-hero__text">
                <div className="no">{p.no}</div>
                <h1 className="cs-title">{p.title}</h1>
                <p className="cs-role">{(d && d.role) || p.role}</p>
              </div>
              <div className="cs-hero__fig" aria-hidden="true">
                <span className="cs-hero__fig-aura" aria-hidden="true" />
                <SplineScene url={SPLINE.home} className="scene" />
              </div>
            </motion.header>

            {d && (
              <motion.div className="cs-meta" variants={stagger} initial="hidden" animate="show">
                {d.period && <motion.span className="cs-tag" variants={rise}>{d.period}</motion.span>}
                {d.location && <motion.span className="cs-tag" variants={rise}>{d.location}</motion.span>}
              </motion.div>
            )}

            {d && d.overview && (
              <section className="cs-block" id="cs-overview">
                <SectionHead n={numOf('cs-overview')}>Overview</SectionHead>
                <motion.p className="cs-overview"
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={inView} transition={{ duration: 0.6, ease: EASE }}>
                  {d.overview}
                </motion.p>
              </section>
            )}

            {d && d.diagram && (
              <section className="cs-block" id="cs-how">
                <SectionHead n={numOf('cs-how')}>How it works</SectionHead>
                <StepDiagram spec={d.diagram} />
              </section>
            )}

            {d && d.diagram == null && d.approach && (
              <section className="cs-block" id="cs-approach">
                <SectionHead n={numOf('cs-approach')}>Approach</SectionHead>
                <motion.ul className="cs-approach" variants={stagger} initial="hidden" whileInView="show" viewport={inView}>
                  {d.approach.map((x) => (
                    <motion.li key={x.t} className="cs-approach__item" variants={rise}>
                      <h3 className="cs-approach__t">{x.t}</h3>
                      <p className="cs-approach__b">{x.b}</p>
                    </motion.li>
                  ))}
                </motion.ul>
              </section>
            )}

            {d && d.highlights && (
              <section className="cs-block" id="cs-impact">
                <SectionHead n={numOf('cs-impact')}>Impact</SectionHead>
                {d.diagram ? (
                  <motion.ul className="cs-strip" variants={stagger} initial="hidden" whileInView="show" viewport={inView}>
                    {d.highlights.map((h) => (
                      <motion.li key={h.metric} className="cs-strip__item" variants={rise}>
                        <span className="cs-strip__v">{h.metric}</span>
                        <span className="cs-strip__l">{h.label}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                ) : (
                  <ImpactCoverflow highlights={d.highlights} />
                )}
              </section>
            )}

            {d && d.stack && (
              <section className="cs-block" id="cs-stack">
                <SectionHead n={numOf('cs-stack')}>Stack</SectionHead>
                {d.diagram ? (
                  <dl className="cs-stacklist">
                    {d.stack.map((g) => (
                      <div key={g.group} className="cs-stacklist__row">
                        <dt>{g.group}</dt>
                        <dd>{g.items.map((it) => <span key={it} className="cs-stacklist__chip">{it}</span>)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <TechRing items={ringItems} label={`Technologies used at ${p.title}`} />
                )}
              </section>
            )}

            {d && d.diagram == null && CASE_DEMO_SLUGS.has(slug) && (
              <section className="cs-block" id="cs-demo">
                <SectionHead n={numOf('cs-demo')}>Demo</SectionHead>
                <CaseDemo slug={slug} accent={accentOf(slug)} />
              </section>
            )}

            <nav className="cs-nav">
              {prev && (
                <Link to={`/work/${prev.slug}`} className="cs-nav__link cs-nav__prev" style={{ '--accent': accentOf(prev.slug) }}>
                  <span className="cs-nav__glow" aria-hidden="true" />
                  <span className="cs-nav__accent" aria-hidden="true" />
                  <span className="cs-nav__inner">
                    <span className="cs-nav__dir"><span className="cs-nav__arrow">←</span> Previous</span>
                    <span className="cs-nav__title">{prev.title}</span>
                    <span className="cs-nav__blurb">{prev.blurb}</span>
                  </span>
                </Link>
              )}
              {next && (
                <Link to={`/work/${next.slug}`} className="cs-nav__link cs-nav__next" style={{ '--accent': accentOf(next.slug) }}>
                  <span className="cs-nav__glow" aria-hidden="true" />
                  <span className="cs-nav__accent" aria-hidden="true" />
                  <span className="cs-nav__inner">
                    <span className="cs-nav__dir">Next <span className="cs-nav__arrow">→</span></span>
                    <span className="cs-nav__title">{next.title}</span>
                    <span className="cs-nav__blurb">{next.blurb}</span>
                  </span>
                </Link>
              )}
            </nav>
          </div>
        </article>
      </main>
    </div>
  );
}
