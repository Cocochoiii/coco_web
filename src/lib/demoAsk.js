/* ============================================================
   demoAsk.js — "Deciding what to decide" (coding-agents research)
   A task fans out left → right as a decision tree. Some forks are
   underspecified (pink rings). Lavender agents ASK at those forks — a pulse
   travels up to the user and back — then take the intended branch. Pink
   agents GUESS, and a wrong guess dims them all the way to the wrong leaf.
   Drag to orbit · hover a fork · click a fork to blur it (click empty space
   to re-roll which forks are vague). Pure visual, no numbers.
   ============================================================ */
import * as THREE from 'three';
import { makeStage, makeOrbit, makeSpring, makeTrail, discTexture, ringTexture } from './caseDemoCore.js';

const LEVEL_X = [-3.7, -1.25, 1.25, 3.7];
const LEVEL_N = [1, 3, 6, 12];
const LEVEL_GAP = [0, 1.55, 0.82, 0.41];
const CURVE_SEG = 28;
const ASK_MS = 1300;
const AGENTS = 14;

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

export function initAsk(canvas, opts = {}) {
  const stage = makeStage(canvas, { fov: 42, fog: 0.04, bloomStrength: 0.66 });
  const { scene, camera, reduce } = stage;
  const LAV = new THREE.Color(opts.accent || '#B9A6FF');
  const PINK = new THREE.Color('#FF9EC4');
  const WHITE = new THREE.Color('#F3EEFA');
  const DISC = discTexture();
  const RING = ringTexture();
  const disposables = [DISC, RING];
  const tmpV = new THREE.Vector3();

  camera.position.set(0, 0.35, 8.6);
  camera.lookAt(0, 0.3, 0);
  const group = new THREE.Group();
  group.position.y = -0.25;
  scene.add(group);
  const orbit = makeOrbit(canvas, { idle: reduce ? 0 : 0.0005, restX: -0.1, x0: -0.1, y0: -0.3, parallax: 0.07, breathe: 0.006, clampX: 0.6 });

  const additive = (map, color, extra = {}) => new THREE.SpriteMaterial({
    map, color: color.getHex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...extra,
  });

  /* ---------- the task tree ---------- */
  const nodes = [];
  const levels = [];
  LEVEL_N.forEach((n, li) => {
    const row = [];
    for (let i = 0; i < n; i++) {
      const y = li === 0 ? 0 : (i - (n - 1) / 2) * LEVEL_GAP[li];
      const z = li === 0 ? 0 : (Math.random() - 0.5) * 0.6;
      const pos = new THREE.Vector3(LEVEL_X[li], y, z);
      const base = li === 0 ? 0.3 : (li === LEVEL_N.length - 1 ? 0.11 : 0.15);
      const mat = additive(DISC, li === 0 ? WHITE : LAV);
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(pos); sprite.scale.setScalar(base);
      group.add(sprite); disposables.push(mat);
      const nd = {
        i: nodes.length, pos, level: li, children: [], sprite, base, boost: 0, flash: 0,
        flashCol: LAV.clone(), lift: makeSpring(0, { k: 0.14, damp: 0.72 }), fuzzy: false, correct: 0, edgeIn: null,
      };
      nodes.push(nd); row.push(nd);
    }
    levels.push(row);
  });

  const edges = [];
  for (let li = 0; li < levels.length - 1; li++) {
    const P = levels[li], C = levels[li + 1];
    C.forEach((c, j) => {
      const p = P[Math.floor((j * P.length) / C.length)];
      p.children.push(c);
      const pts = [];
      for (let s = 0; s <= CURVE_SEG; s++) {
        const t = s / CURVE_SEG, e = t * t * (3 - 2 * t);
        pts.push(new THREE.Vector3(
          THREE.MathUtils.lerp(p.pos.x, c.pos.x, t),
          THREE.MathUtils.lerp(p.pos.y, c.pos.y, e),
          THREE.MathUtils.lerp(p.pos.z, c.pos.z, e),
        ));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color: LAV.getHex(), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false });
      group.add(new THREE.Line(geo, mat)); disposables.push(geo, mat);
      const ed = { a: p, b: c, pts, mat, heatA: 0, heatG: 0 };
      edges.push(ed); c.edgeIn = ed;
    });
  }
  const root = levels[0][0];

  /* ---------- the user, and an ask-arc from every inner fork ---------- */
  const USER = new THREE.Vector3(0, 3.05, -0.5);
  const userMat = additive(DISC, WHITE);
  const user = new THREE.Sprite(userMat);
  user.position.copy(USER); user.scale.setScalar(0.42); group.add(user); disposables.push(userMat);
  const userRingMat = additive(RING, LAV, { opacity: 0.3 });
  const userRing = new THREE.Sprite(userRingMat);
  userRing.position.copy(USER); userRing.scale.setScalar(0.9); group.add(userRing); disposables.push(userRingMat);
  let userGlow = 0;

  const askArcs = new Map();
  nodes.filter((n) => n.level === 1 || n.level === 2).forEach((n) => {
    const ctrl = n.pos.clone().lerp(USER, 0.5); ctrl.y += 0.9; ctrl.z += 0.4;
    const curve = new THREE.QuadraticBezierCurve3(n.pos.clone(), ctrl, USER.clone());
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
    const mat = new THREE.LineDashedMaterial({ color: PINK.getHex(), dashSize: 0.09, gapSize: 0.08, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(geo, mat); line.computeLineDistances(); group.add(line);
    const ringMat = additive(RING, PINK, { opacity: 0 });
    const ring = new THREE.Sprite(ringMat); ring.position.copy(n.pos); ring.scale.setScalar(0.42); group.add(ring);
    disposables.push(geo, mat, ringMat);
    askArcs.set(n.i, { curve, mat, ring, ringMat, vis: 0, shock: 0 });
  });

  function setFuzzy(n, on) {
    n.fuzzy = on;
    if (on) {
      n.correct = Math.floor(Math.random() * n.children.length);
      const arc = askArcs.get(n.i); if (arc) arc.shock = 1;
    }
  }
  function rollAmbiguity() {
    nodes.forEach((n) => { n.fuzzy = false; });
    const l1 = shuffle(levels[1].slice()), l2 = shuffle(levels[2].slice());
    [l1[0], l2[0], l2[1]].forEach((n) => setFuzzy(n, true));
  }
  rollAmbiguity();

  /* ---------- agents: even = asks, odd = guesses ---------- */
  const trail = makeTrail(group, { count: AGENTS, len: 8, size: 0.1, tex: DISC });
  const agents = [];
  const t0 = performance.now();
  for (let k = 0; k < AGENTS; k++) {
    const asker = k % 2 === 0;
    // scaled below 1 so ACES tone-mapping + bloom keep the hue (lavender = asks, pink = guesses)
    const col = (asker ? LAV : PINK).clone().multiplyScalar(0.72);
    const mat = additive(DISC, col);
    const sprite = new THREE.Sprite(mat); sprite.scale.setScalar(0.17); sprite.visible = false; group.add(sprite);
    const pulseMat = additive(DISC, WHITE, { opacity: 0 });
    const pulse = new THREE.Sprite(pulseMat); pulse.scale.setScalar(0.12); group.add(pulse);
    disposables.push(mat, pulseMat);
    trail.setColor(k, col, 0);
    trail.reset(k, root.pos.x, root.pos.y, root.pos.z);
    agents.push({ asker, col, sprite, mat, pulse, pulseMat, node: root, edge: null, t: 0, speed: 0, state: 'rest', until: t0 + k * 420, wrong: false, askT0: 0 });
  }

  function placeOnEdge(a, ed, t) {
    const f = t * CURVE_SEG, i = Math.min(CURVE_SEG - 1, Math.floor(f));
    tmpV.copy(ed.pts[i]).lerp(ed.pts[i + 1], f - i);
    a.sprite.position.copy(tmpV);
  }
  function chooseChild(a, n) {
    if (n.fuzzy) {
      if (a.asker) return n.children[n.correct];
      const c = n.children[Math.floor(Math.random() * n.children.length)];
      if (c !== n.children[n.correct]) a.wrong = true;
      return c;
    }
    return n.children[Math.floor(Math.random() * n.children.length)];
  }
  function startEdge(a, child) {
    a.edge = child.edgeIn; a.t = 0; a.state = 'move';
    a.speed = 0.0011 + Math.random() * 0.0004; // per ms
  }
  function markWrong(a, k) {
    a.mat.opacity = 0.42;
    trail.setColor(k, a.col, 0.3);
  }
  function arrive(a, k, n, now) {
    a.node = n;
    if (!n.children.length) {
      n.flash = 1; n.flashCol.copy(a.wrong ? PINK : LAV);
      a.state = 'rest'; a.until = now + 420; a.sprite.visible = false;
      trail.setColor(k, a.col, 0);
      return;
    }
    if (n.fuzzy && a.asker) { a.state = 'ask'; a.askT0 = now; return; }
    const wasWrong = a.wrong;
    startEdge(a, chooseChild(a, n));
    if (a.wrong && !wasWrong) markWrong(a, k);
  }
  function respawn(a, k) {
    a.wrong = false; a.node = root; a.sprite.visible = true; a.mat.opacity = 1;
    a.sprite.scale.setScalar(0.17);
    trail.reset(k, root.pos.x, root.pos.y, root.pos.z);
    trail.setColor(k, a.col, 0.8);
    root.boost = 0.6;
    startEdge(a, chooseChild(a, root));
  }
  function tickAgent(a, k, now, dt) {
    if (a.state === 'rest') {
      if (now < a.until) return;
      respawn(a, k);
    }
    if (a.state === 'move') {
      a.t += a.speed * dt;
      const ed = a.edge;
      if (a.asker) ed.heatA = Math.min(1, ed.heatA + 0.02); else ed.heatG = Math.min(1, ed.heatG + 0.02);
      if (a.t >= 1) { placeOnEdge(a, ed, 1); arrive(a, k, ed.b, now); } else placeOnEdge(a, ed, a.t);
    } else if (a.state === 'ask') {
      const u = (now - a.askT0) / ASK_MS;
      const arc = askArcs.get(a.node.i);
      if (u >= 1 || !arc || !a.node.fuzzy) {
        a.pulseMat.opacity = 0;
        a.sprite.scale.setScalar(0.17);
        startEdge(a, chooseChild(a, a.node));
      } else {
        const s = u < 0.5 ? u * 2 : (1 - u) * 2; // up to the user, then back
        arc.curve.getPoint(s, tmpV);
        a.pulse.position.copy(tmpV);
        a.pulseMat.opacity = 0.95;
        arc.vis = 1;
        if (u > 0.42 && u < 0.58) userGlow = 1;
        a.sprite.scale.setScalar(0.17 * (1 + 0.35 * Math.sin(now * 0.02)));
      }
    }
    if (a.sprite.visible) trail.push(k, a.sprite.position.x, a.sprite.position.y, a.sprite.position.z);
  }

  // reduced motion: freeze a representative moment instead of animating
  if (reduce) {
    agents.forEach((a, k) => {
      respawn(a, k);
      let n = root;
      const depth = 1 + (k % 3);
      for (let d = 0; d < depth && n.children.length; d++) { const c = chooseChild(a, n); a.edge = c.edgeIn; n = c; }
      placeOnEdge(a, a.edge, 0.55);
      a.state = 'frozen';
      if (a.wrong) markWrong(a, k);
      trail.reset(k, a.sprite.position.x, a.sprite.position.y, a.sprite.position.z);
    });
    trail.flush();
  }

  /* ---------- pointer: hover a fork, click to blur it ---------- */
  let hoverN = null;
  const proj = new THREE.Vector3();
  function forkAt(e) {
    const r = canvas.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null, bd = 26 * 26;
    group.updateMatrixWorld();
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n.children.length) continue;
      proj.copy(n.pos).applyMatrix4(group.matrixWorld).project(camera);
      const sx = (proj.x * 0.5 + 0.5) * r.width, sy = (-proj.y * 0.5 + 0.5) * r.height;
      const d = (sx - mx) * (sx - mx) + (sy - my) * (sy - my);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  const onMove = (e) => {
    if (orbit.dragging) { hoverN = null; return; }
    hoverN = forkAt(e);
    canvas.style.cursor = hoverN && hoverN.level > 0 ? 'pointer' : '';
  };
  const onLeave = () => { hoverN = null; };
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  orbit.onTap((e) => {
    const n = forkAt(e);
    if (n && n.level > 0) setFuzzy(n, !n.fuzzy);
    else rollAmbiguity();
  });

  /* ---------- frame ---------- */
  let last = performance.now();
  stage.onFrame((now) => {
    const dt = Math.min(50, now - last); last = now;
    orbit.apply(group, now);

    if (!reduce) {
      for (let k = 0; k < agents.length; k++) tickAgent(agents[k], k, now, dt);
      trail.flush();
    }

    for (let i = 0; i < edges.length; i++) {
      const ed = edges[i];
      ed.heatA *= 0.985; ed.heatG *= 0.985;
      const heat = Math.min(1, ed.heatA + ed.heatG);
      const mix = ed.heatG / (ed.heatA + ed.heatG + 1e-6);
      ed.mat.color.copy(LAV).lerp(PINK, mix * 0.85);
      const hov = hoverN && (ed.a === hoverN || ed.b === hoverN) ? 0.35 : 0;
      ed.mat.opacity = 0.14 + 0.5 * heat + hov;
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.flash *= 0.94; n.boost *= 0.92;
      n.lift.to(n === hoverN ? 1 : 0);
      const lift = n.lift.step();
      n.sprite.scale.setScalar(n.base * (1 + 0.6 * n.boost + 0.9 * n.flash + 0.55 * lift));
      const baseCol = n.level === 0 ? WHITE : LAV;
      if (n.flash > 0.02) n.sprite.material.color.copy(baseCol).lerp(n.flashCol, Math.min(1, n.flash * 1.4));
      else n.sprite.material.color.copy(baseCol);
    }

    askArcs.forEach((arc, idx) => {
      const n = nodes[idx];
      arc.vis *= 0.95; arc.shock *= 0.94;
      const hov = n === hoverN ? 1.8 : 1;
      arc.mat.opacity = Math.min(0.9, Math.max(n.fuzzy ? 0.22 : 0, arc.vis * 0.6) * hov);
      const breathe = reduce ? 0 : Math.sin(now * 0.004 + idx);
      arc.ringMat.opacity = n.fuzzy ? (0.55 + 0.25 * breathe) : arc.shock * 0.5;
      arc.ring.scale.setScalar(0.42 + (n.fuzzy ? 0.05 * breathe : 0) + arc.shock * 0.9);
    });

    userGlow *= 0.94;
    user.scale.setScalar(0.42 * (1 + 0.5 * userGlow));
    userRingMat.opacity = 0.22 + 0.5 * userGlow;
    userRing.scale.setScalar(0.9 + 0.4 * userGlow + (reduce ? 0 : 0.06 * Math.sin(now * 0.002)));
  });
  stage.begin();

  return {
    destroy() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      orbit.destroy();
      try { trail.dispose(); } catch (e) { /* noop */ }
      disposables.forEach((d) => { try { if (d && d.dispose) d.dispose(); } catch (e) { /* noop */ } });
      stage.destroy();
    },
  };
}
