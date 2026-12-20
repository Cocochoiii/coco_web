import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import '../styles/step-diagram.css';

/* ============================================================
   StepDiagram — a reader-paced, step-by-step architecture diagram.
   Why this shape (see the design notes in README):
     - step 0 is the whole picture, readable without touching anything
     - every later step highlights only what it talks about, moves data only
       along the connections in play, and shows one résumé number
     - the reader sets the pace: step list, arrows, ← → keys, or click a box.
       No autoplay and no scroll-jacking.
   Layout is computed from the node order, so specs carry no coordinates:
   a "snake" grid (left→right, then right→left) — 4 columns on wide
   screens, 2 on narrow ones.
   spec = {
     title, desc, note, cols,
     nodes: [{ id, t, s, detached }],           // in flow order
     edges: [[fromId, toId], ...],              // consecutive in flow order
     steps: [{ t, b, n: [ids], e: ['a>b'], alert: [ids], m: { v, l } }],
   }                                            // steps[0] = overview
   ============================================================ */

/* Layout geometry (SVG units). Wide: 4-column snake with title + subtitle.
   Narrow (phones): 2-column snake, titles only, so the whole diagram and the
   caption fit on one screen together. */
const GEOMETRY = {
  wide: { cols: 4, w: 168, h: 64, gx: 48, gy: 64, pad: 24 },
  tall: { cols: 2, w: 180, h: 48, gx: 24, gy: 36, pad: 12 },
};

function computeLayout(nodes, mode, wideCols) {
  const g = GEOMETRY[mode];
  const cols = mode === 'wide' ? (wideCols || g.cols) : g.cols;
  const pos = {};
  nodes.forEach((n, i) => {
    const r = Math.floor(i / cols);
    const c0 = i % cols;
    const c = r % 2 === 0 ? c0 : cols - 1 - c0;
    pos[n.id] = { x: g.pad + c * (g.w + g.gx), y: g.pad + r * (g.h + g.gy), w: g.w, h: g.h };
  });
  const rows = Math.ceil(nodes.length / cols);
  return {
    pos,
    w: g.pad * 2 + cols * g.w + (cols - 1) * g.gx,
    h: g.pad * 2 + rows * g.h + (rows - 1) * g.gy,
  };
}

/* straight connector between two boxes that share a row or a column;
   an L-shaped one otherwise. Stops short of both boxes for the arrowhead. */
function edgePath(a, b) {
  const gap = 6;
  if (Math.abs(a.y - b.y) < 1) {
    const y = a.y + a.h / 2;
    return b.x > a.x
      ? `M${a.x + a.w + gap} ${y} H${b.x - gap}`
      : `M${a.x - gap} ${y} H${b.x + b.w + gap}`;
  }
  if (Math.abs(a.x - b.x) < 1) {
    const x = a.x + a.w / 2;
    return b.y > a.y
      ? `M${x} ${a.y + a.h + gap} V${b.y - gap}`
      : `M${x} ${a.y - gap} V${b.y + b.h + gap}`;
  }
  const midY = b.y > a.y ? a.y + a.h + (b.y - a.y - a.h) / 2 : b.y + b.h + (a.y - b.y - b.h) / 2;
  const ax = a.x + a.w / 2;
  const bx = b.x + b.w / 2;
  return b.y > a.y
    ? `M${ax} ${a.y + a.h + gap} V${midY} H${bx} V${b.y - gap}`
    : `M${ax} ${a.y - gap} V${midY} H${bx} V${b.y + b.h + gap}`;
}

export default function StepDiagram({ spec }) {
  const uid = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const rootRef = useRef(null);
  const [mode, setMode] = useState('wide');
  const [i, setI] = useState(0);

  const steps = spec.steps;
  const step = steps[i];
  const overview = i === 0;

  // pick the layout from the component's own width, not the viewport
  useEffect(() => {
    const el = rootRef.current;
    if (el == null) return undefined;
    const pick = () => setMode(el.clientWidth < 560 ? 'tall' : 'wide');
    pick();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(pick);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = useMemo(() => computeLayout(spec.nodes, mode, spec.cols), [spec, mode]);
  const edges = useMemo(
    () => spec.edges.map(([a, b]) => ({ id: `${a}>${b}`, d: edgePath(L.pos[a], L.pos[b]) })),
    [spec, L],
  );

  const onNodes = new Set(step.n || []);
  const onEdges = new Set(step.e || []);
  const alertNodes = new Set(step.alert || []);
  const nodeState = (id) => {
    if (overview) return 'base';
    if (onNodes.has(id)) return alertNodes.has(id) ? 'alert' : 'on';
    return 'off';
  };
  const edgeState = (id) => {
    if (overview) return 'base';
    return onEdges.has(id) ? 'on' : 'off';
  };

  const go = (k) => setI((k + steps.length) % steps.length);
  const firstStepWith = (id) => {
    const k = steps.findIndex((s, j) => j > 0 && (s.n || []).includes(id));
    return k < 0 ? 0 : k;
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };

  const last = steps.length - 1;
  const nextLabel = overview ? 'Start' : (i === last ? 'Start over' : 'Next');

  return (
    <div className="sd" ref={rootRef} onKeyDown={onKeyDown}>
      <figure className={`sd-figure sd-figure--${mode}`}>
        <svg viewBox={`0 0 ${L.w} ${L.h}`} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>{spec.title}</title>
          <desc id={`${uid}-d`}>{spec.desc}</desc>
          <defs>
            {['base', 'on', 'off'].map((k) => (
              <marker key={k} id={`${uid}-a-${k}`} viewBox="0 0 10 10" refX="9" refY="5"
                markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" className={`sd-arrowhead sd-arrowhead--${k}`} />
              </marker>
            ))}
          </defs>

          {edges.map((ed) => {
            const st = edgeState(ed.id);
            return (
              <g key={ed.id} className={`sd-edge sd-edge--${st}`}>
                <path d={ed.d} markerEnd={`url(#${uid}-a-${st})`} />
                {st === 'on' && reduce !== true ? (
                  <circle r="3.4" className="sd-packet">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path={ed.d} />
                  </circle>
                ) : null}
              </g>
            );
          })}

          {spec.nodes.map((n) => {
            const p = L.pos[n.id];
            const st = nodeState(n.id);
            const jump = () => go(firstStepWith(n.id));
            return (
              <g key={n.id}
                className={`sd-node sd-node--${st}${n.detached ? ' sd-node--detached' : ''}`}
                role="button" tabIndex={0} aria-label={`${n.t}: ${n.s}`}
                onClick={jump}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } }}>
                <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="10" />
                {mode === 'wide' ? (
                  <>
                    <text className="sd-node__t" x={p.x + p.w / 2} y={p.y + 27} textAnchor="middle">{n.t}</text>
                    <text className="sd-node__s" x={p.x + p.w / 2} y={p.y + 46} textAnchor="middle">{n.s}</text>
                  </>
                ) : (
                  <text className="sd-node__t" x={p.x + p.w / 2} y={p.y + p.h / 2 + 6} textAnchor="middle">{n.t}</text>
                )}
              </g>
            );
          })}
        </svg>
        {spec.note ? <figcaption className="sd-note">{spec.note}</figcaption> : null}
      </figure>

      <div className="sd-panel">
        <ol className="sd-steps" aria-label="Steps">
          {steps.map((s, k) => (
            <li key={s.t}>
              <button type="button" className={`sd-step${k === i ? ' is-on' : ''}`}
                aria-current={k === i ? 'step' : undefined} aria-label={s.t} onClick={() => go(k)}>
                <span className="sd-step__n">{String(k).padStart(2, '0')}</span>
                <span className="sd-step__t">{s.t}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="sd-caption">
          <div aria-live="polite" aria-atomic="true">
            <p className="sd-caption__k">{overview ? 'Overview' : `Step ${i} of ${last}`}</p>
            <h3 className="sd-caption__t">{step.t}</h3>
            <p className="sd-caption__b">{step.b}</p>
            {step.m ? (
              <p className="sd-metric">
                <span className="sd-metric__v">{step.m.v}</span>
                <span className="sd-metric__l">{step.m.l}</span>
              </p>
            ) : null}
          </div>
          <div className="sd-nav">
            <button type="button" className="sd-btn" onClick={() => go(i - 1)} aria-label="Previous step">←</button>
            <button type="button" className="sd-btn sd-btn--next" onClick={() => go(i + 1)}>
              {nextLabel} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
