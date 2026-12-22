import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import '../styles/step-diagram.css';

/* ============================================================
   StepDiagram — a reader-paced, step-by-step architecture diagram,
   drawn like a whiteboard sketch: marker strokes that wobble, hand
   lettering, the box in focus circled, a short side note per step,
   and the arrows in play drawn on as you step through.
     - step 0 is the whole board, readable without touching anything
     - each later step highlights only what it talks about and shows
       one résumé number in the caption
     - the reader sets the pace: step list, arrows, ← → keys, or click
       a box. No autoplay, no scroll-jacking.
   The wobble is seeded per element, so the drawing never jitters
   between renders.

   spec = {
     title, desc, note, lede,                              // lede = the idea in one sentence
     callouts: [{ at, n, text }],                           // step 0 badges + legend
     board: { w, h, groups: [{ id, label, x, y, w, h }] },   // wide layout
     tall: { w, h },                                        // optional hand-placed phone board
     nodes: [{ id, t, s, ss, at: [x, y, w, h], atTall }],   // flow order; ss/atTall = phone subtitle/position
     edges: [[fromId, toId, bend?]],                        // toId may be 'group:<id>'
     steps: [{ t, b, n, e: ['a>b'], alert, focus, groups, note: { at, text, side? }, m: { v, l } }],
   A note goes next to its box wherever it crosses nothing (side = preferred spot),
   otherwise into the margin strip along the bottom of the board.
   }
   Narrow screens drop the groups and notes and lay the boxes out as a
   2-column snake in flow order.
   ============================================================ */

const TALL = { cols: 2, w: 182, h: 56, gx: 26, gy: 42, pad: 16 };

/* ---------- a deterministic hand ---------- */
function seedOf(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let s = seed || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const f1 = (n) => n.toFixed(1);

/* one marker stroke: slight overshoot at both ends, a gentle bow, a little tremor */
function stroke(x1, y1, x2, y2, r, over = 3) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const ax = x1 - ux * over * (0.2 + r()), ay = y1 - uy * over * (0.2 + r());
  const bx = x2 + ux * over * (0.2 + r()), by = y2 + uy * over * (0.2 + r());
  const bow = (r() - 0.5) * 2 * Math.min(4.5, len * 0.025);
  const mx = (ax + bx) / 2 - uy * bow, my = (ay + by) / 2 + ux * bow;
  const j = () => (r() - 0.5) * 1.6;
  return `M${f1(ax + j())} ${f1(ay + j())} Q${f1(mx)} ${f1(my)} ${f1(bx + j())} ${f1(by + j())}`;
}
function sketchRect(x, y, w, h, seed) {
  const r = rng(seed);
  const pass = () => [
    stroke(x, y, x + w, y, r), stroke(x + w, y, x + w, y + h, r),
    stroke(x + w, y + h, x, y + h, r), stroke(x, y + h, x, y, r),
  ].join(' ');
  return [pass(), pass()];
}
/* a hand-drawn loop around something: a bit more than one turn, never closed neatly */
function sketchLoop(cx, cy, rx, ry, seed) {
  const r = rng(seed);
  const n = 16, start = r() * Math.PI * 2, turn = Math.PI * 2 * (1.1 + r() * 0.08);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const a = start + (turn * i) / n, k = 1 + (r() - 0.5) * 0.07;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)}`
      + ` ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}

/* ---------- geometry ---------- */
function clipToBox(cx, cy, tx, ty, b, gap) {
  const dx = tx - cx, dy = ty - cy;
  const sx = dx === 0 ? Infinity : (b.w / 2) / Math.abs(dx);
  const sy = dy === 0 ? Infinity : (b.h / 2) / Math.abs(dy);
  const s = Math.min(sx, sy), len = Math.hypot(dx, dy) || 1;
  return [cx + dx * s + (dx / len) * gap, cy + dy * s + (dy / len) * gap];
}
function sketchArrow(a, b, bend, seed) {
  const r = rng(seed);
  const ac = [a.x + a.w / 2, a.y + a.h / 2], bc = [b.x + b.w / 2, b.y + b.h / 2];
  const p1 = clipToBox(ac[0], ac[1], bc[0], bc[1], a, 7);
  const p2 = clipToBox(bc[0], bc[1], ac[0], ac[1], b, 9);
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy) || 1;
  const wob = (bend || 0) + (r() - 0.5) * 6;
  const c = [(p1[0] + p2[0]) / 2 - (dy / len) * wob, (p1[1] + p2[1]) / 2 + (dx / len) * wob];
  const line = `M${f1(p1[0])} ${f1(p1[1])} Q${f1(c[0])} ${f1(c[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  const tx = p2[0] - c[0], ty = p2[1] - c[1], tl = Math.hypot(tx, ty) || 1;
  const ux = tx / tl, uy = ty / tl, L = 11 + r() * 3, k = 0.46;
  const h1 = [p2[0] - L * (ux * Math.cos(k) - uy * Math.sin(k)), p2[1] - L * (ux * Math.sin(k) + uy * Math.cos(k))];
  const h2 = [p2[0] - L * (ux * Math.cos(-k) - uy * Math.sin(-k)), p2[1] - L * (ux * Math.sin(-k) + uy * Math.cos(-k))];
  const head = `M${f1(h1[0])} ${f1(h1[1])} L${f1(p2[0])} ${f1(p2[1])} L${f1(h2[0])} ${f1(h2[1])}`;
  return { line, head, p1, p2, c };
}

/* ---------- where a handwritten note can go without crossing anything ---------- */
function qPoint(p1, c, p2, t) {
  const u = 1 - t;
  return [u * u * p1[0] + 2 * u * t * c[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * c[1] + t * t * p2[1]];
}
function placeNote(text, at, B, edges, prefer) {
  const w = text.length * 7.9 + 20;
  const cand = {
    below: { x: at.x + 4, y: at.y + at.h + 24, anchor: 'start', text: `↳ ${text}` },
    right: { x: at.x + at.w + 18, y: at.y + at.h / 2 + 5, anchor: 'start', text: `← ${text}` },
    above: { x: at.x + 4, y: at.y - 12, anchor: 'start', text: `↓ ${text}` },
    left: { x: at.x - 18, y: at.y + at.h / 2 + 5, anchor: 'end', text: `${text} →` },
  };
  const boxes = Object.values(B.pos);
  const labels = Object.values(B.groups).map((g) => ({ x: g.x + 10, y: g.y + 6, w: g.label.length * 7.4 + 12, h: 26 }));
  const pts = edges.flatMap((e) => Array.from({ length: 25 }, (_, k) => qPoint(e.p1, e.c, e.p2, k / 24)));
  const hit = (r) => r.x0 < 4 || r.x1 > B.w - 4 || r.y0 < 4 || r.y1 > B.h - 4
    || boxes.concat(labels).some((q) => r.x0 < q.x + q.w + 4 && r.x1 > q.x - 4 && r.y0 < q.y + q.h + 4 && r.y1 > q.y - 4)
    || pts.some(([px, py]) => px > r.x0 - 4 && px < r.x1 + 4 && py > r.y0 - 4 && py < r.y1 + 4);
  const order = [prefer, 'below', 'right', 'above', 'left'].filter((k, n, arr) => k && arr.indexOf(k) === n);
  for (let n = 0; n < order.length; n++) {
    const c = cand[order[n]];
    const x0 = c.anchor === 'end' ? c.x - w : c.x;
    if (hit({ x0, x1: x0 + w, y0: c.y - 16, y1: c.y + 6 }) === false) return c;
  }
  // nothing clear next to the box: use the margin strip along the bottom of the board
  const g = Object.values(B.groups)[0];
  return { x: (g ? g.x : 0) + 18, y: (g ? g.y + g.h : B.h) - 14, anchor: 'start', text: `↳ ${text}` };
}

function boardLayout(spec, mode) {
  if (mode === 'wide') {
    const pos = {};
    spec.nodes.forEach((n) => { const [x, y, w, h] = n.at; pos[n.id] = { x, y, w, h }; });
    const groups = {};
    (spec.board.groups || []).forEach((g) => { groups[g.id] = g; });
    return { pos, groups, w: spec.board.w, h: spec.board.h };
  }
  // a hand-placed phone layout, when the spec provides one for every box
  if (spec.tall && spec.nodes.every((n) => n.atTall)) {
    const pos = {};
    spec.nodes.forEach((n) => { const [x, y, w, h] = n.atTall; pos[n.id] = { x, y, w, h }; });
    return { pos, groups: {}, w: spec.tall.w, h: spec.tall.h };
  }
  const g = TALL, pos = {};
  spec.nodes.forEach((n, i) => {
    const r = Math.floor(i / g.cols), c0 = i % g.cols, c = r % 2 === 0 ? c0 : g.cols - 1 - c0;
    pos[n.id] = { x: g.pad + c * (g.w + g.gx), y: g.pad + r * (g.h + g.gy), w: g.w, h: g.h };
  });
  const rows = Math.ceil(spec.nodes.length / g.cols);
  return { pos, groups: {}, w: g.pad * 2 + g.cols * g.w + (g.cols - 1) * g.gx, h: g.pad * 2 + rows * g.h + (rows - 1) * g.gy };
}

export default function StepDiagram({ spec }) {
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef(null);
  const [mode, setMode] = useState('wide');
  const [i, setI] = useState(0);

  const steps = spec.steps;
  const step = steps[i];
  const overview = i === 0;
  const last = steps.length - 1;

  useEffect(() => {
    const el = rootRef.current;
    if (el == null) return undefined;
    const pick = () => setMode(el.clientWidth < 620 ? 'tall' : 'wide');
    pick();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(pick);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const B = useMemo(() => boardLayout(spec, mode), [spec, mode]);

  // all strokes are computed once per layout; steps only restyle them
  const art = useMemo(() => {
    const boxes = {};
    spec.nodes.forEach((n) => { const p = B.pos[n.id]; boxes[n.id] = sketchRect(p.x, p.y, p.w, p.h, seedOf(`${n.id}-${mode}`)); });
    const groups = Object.values(B.groups).map((g) => ({ ...g, d: sketchRect(g.x, g.y, g.w, g.h, seedOf(`g-${g.id}`))[0] }));
    const edges = [];
    spec.edges.forEach(([a, b, bend]) => {
      const isGroup = b.startsWith('group:');
      const target = isGroup ? B.groups[b.slice(6)] : B.pos[b];
      if (target == null || B.pos[a] == null) return;  // groups exist only on the wide board
      edges.push({ id: `${a}>${b}`, ...sketchArrow(B.pos[a], target, mode === 'wide' ? bend : 0, seedOf(`${a}>${b}-${mode}`)) });
    });
    return { boxes, groups, edges };
  }, [spec, B, mode]);

  const onNodes = new Set(step.n || []);
  const onEdges = new Set(step.e || []);
  const alertNodes = new Set(step.alert || []);
  const onGroups = new Set(step.groups || []);
  const focusId = overview ? null : (step.focus || (step.n || [])[0]);
  const focusBox = focusId ? B.pos[focusId] : null;
  const focusAlert = focusId ? alertNodes.has(focusId) : false;

  const nodeState = (id) => {
    if (overview) return 'base';
    if (onNodes.has(id)) return alertNodes.has(id) ? 'alert' : 'on';
    return 'off';
  };
  const edgeState = (id) => (overview ? 'base' : (onEdges.has(id) ? 'on' : 'off'));

  const go = (k) => setI((k + steps.length) % steps.length);
  const firstStepWith = (id) => {
    const k = steps.findIndex((s, j) => j > 0 && (s.n || []).includes(id));
    return k < 0 ? 0 : k;
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
  };

  let noteEl = null;
  if (mode === 'wide' && step.note && B.pos[step.note.at]) {
    const spot = placeNote(step.note.text, B.pos[step.note.at], B, art.edges, step.note.side);
    noteEl = (
      <text key={`note-${i}`} className={`sk-note${alertNodes.has(step.note.at) ? ' sk-note--alert' : ''}`}
        x={spot.x} y={spot.y} textAnchor={spot.anchor}>
        {spot.text}
      </text>
    );
  }

  // step 0 explains itself: numbered badges on the board + a one-line legend
  const callouts = overview ? (spec.callouts || []).filter((c) => B.pos[c.at]) : [];
  let legendEls = null;
  if (mode === 'wide' && callouts.length) {
    const g = Object.values(B.groups)[0];
    let lx = (g ? g.x : 0) + 18;
    const ly = (g ? g.y + g.h : B.h) - 14;
    legendEls = callouts.map((c) => {
      const p = B.pos[c.at];
      const bx = p.x - 4, by = p.y - 4;
      const item = (
        <g key={`co-${c.n}`} className="sk-callout">
          <path className="sk-callout__ring" d={sketchLoop(bx, by, 12, 12, seedOf(`co-${c.at}`))} />
          <text className="sk-callout__n" x={bx} y={by + 5} textAnchor="middle">{c.n}</text>
          <text className="sk-callout__t" x={lx} y={ly}>{`(${c.n}) ${c.text}`}</text>
        </g>
      );
      lx += (c.text.length + 5) * 7.9 + 26;
      return item;
    });
  }

  const nextLabel = overview ? 'Start' : (i === last ? 'Start over' : 'Next');

  return (
    <div className="sd" ref={rootRef} onKeyDown={onKeyDown}>
      {spec.lede ? <p className="sd-lede">{spec.lede}</p> : null}
      <figure className={`sd-figure sd-figure--${mode}`}>
        <svg viewBox={`0 0 ${B.w} ${B.h}`} role="img" aria-labelledby={`${uid}-t ${uid}-d`}>
          <title id={`${uid}-t`}>{spec.title}</title>
          <desc id={`${uid}-d`}>{spec.desc}</desc>

          {art.groups.map((g) => (
            <g key={g.id} className={`sk-group${onGroups.has(g.id) ? ' sk-group--on' : ''}`}>
              <path d={g.d} />
              <text className="sk-group__label" x={g.x + 14} y={g.y + 24}>{g.label}</text>
            </g>
          ))}

          {art.edges.map((ed) => {
            const st = edgeState(ed.id);
            const draw = st === 'on';
            return (
              <g key={draw ? `${ed.id}-${i}` : ed.id} className={`sk-edge sk-edge--${st}`}>
                <path d={ed.line} pathLength={draw ? 1 : undefined} className={draw ? 'sk-draw' : undefined} />
                <path d={ed.head} pathLength={draw ? 1 : undefined} className={draw ? 'sk-draw sk-draw--late' : undefined} />
              </g>
            );
          })}

          {spec.nodes.map((n) => {
            const p = B.pos[n.id];
            const st = nodeState(n.id);
            const [d1, d2] = art.boxes[n.id];
            const jump = () => go(firstStepWith(n.id));
            return (
              <g key={n.id} className={`sk-node sk-node--${st}`} role="button" tabIndex={0}
                aria-label={`${n.t}: ${n.s}`} onClick={jump}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(); } }}>
                <rect className="sk-hit" x={p.x} y={p.y} width={p.w} height={p.h} />
                <g className="sk-box"><path d={d1} /><path d={d2} /></g>
                <text className="sk-node__t" x={p.x + p.w / 2} y={p.y + (mode === 'wide' ? 27 : 25)} textAnchor="middle">{n.t}</text>
                <text className="sk-node__s" x={p.x + p.w / 2} y={p.y + (mode === 'wide' ? 47 : 44)} textAnchor="middle">{mode === 'wide' ? n.s : (n.ss || n.s)}</text>
              </g>
            );
          })}

          {focusBox ? (
            <path key={`focus-${i}-${mode}`} pathLength={1}
              className={`sk-focus sk-draw${focusAlert ? ' sk-focus--alert' : ''}`}
              d={sketchLoop(focusBox.x + focusBox.w / 2, focusBox.y + focusBox.h / 2,
                focusBox.w / 2 + 16, focusBox.h / 2 + 15, seedOf(`focus-${focusId}-${mode}`))} />
          ) : null}

          {noteEl}
          {legendEls}
        </svg>
        {mode === 'tall' && callouts.length ? (
          <p className="sd-legend">{callouts.map((c) => `(${c.n}) ${c.text}`).join('   ')}</p>
        ) : null}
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
