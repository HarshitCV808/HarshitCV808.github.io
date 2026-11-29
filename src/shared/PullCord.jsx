// Adapted from KokonutUI "Pull Cord" by @dorianbaffier (MIT, https://kokonutui.com).
// Changes for Room 404: plain CSS instead of Tailwind, a long cord hanging from the
// ceiling instead of a lamp card, and one job: pulling it (or pressing Enter) wakes you.
import { useCallback, useEffect, useRef, useState } from 'react';
import './pullcord.css';

const WIDTH = 120;
const HEIGHT = 300;
const ANCHOR = { x: WIDTH / 2, y: 0 };
const LINKS = 22;
const LINK = 9;
const STEP = 1 / 120;
const GRAVITY = 1400;
const DAMPING = 0.992;
const MAX_SPEED = 4;
const BEND_MIN = LINK * 1.9;
const BEND_STIFFNESS = 0.8;
const ITERATIONS = 14;
const CLICK_PULL = 22;
const MAX_STRETCH = 34;
const REST_EPSILON = 0.015;
const REST_STEPS = 24;

const damp = (distance, max) => max * (1 - Math.exp(-distance / max));
const haptic = () => navigator.vibrate?.(8);

function relax(chain, a, b, length, bend) {
  const { xs, ys, held } = chain;
  const aFixed = a === 0 || a === held;
  const bFixed = b === held;
  if (aFixed && bFixed) return;
  const dx = xs[b] - xs[a];
  const dy = ys[b] - ys[a];
  const dist = Math.hypot(dx, dy) || 0.0001;
  if (bend && dist >= length) return;
  const diff = ((dist - length) / dist) * (bend ? BEND_STIFFNESS : 1);
  const wa = aFixed ? 0 : bFixed ? 1 : 0.5;
  xs[a] += dx * diff * wa;
  ys[a] += dy * diff * wa;
  xs[b] -= dx * diff * (1 - wa);
  ys[b] -= dy * diff * (1 - wa);
}

function cordPath(xs, ys) {
  let d = `M${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`;
  for (let i = 1; i < xs.length - 1; i++) {
    d += ` Q${xs[i].toFixed(2)} ${ys[i].toFixed(2)} ${((xs[i] + xs[i + 1]) / 2).toFixed(2)} ${((ys[i] + ys[i + 1]) / 2).toFixed(2)}`;
  }
  const n = xs.length - 1;
  return d + ` L${xs[n].toFixed(2)} ${ys[n].toFixed(2)}`;
}

const REST = (() => {
  const xs = new Float64Array(LINKS + 1);
  const ys = new Float64Array(LINKS + 1);
  for (let i = 0; i <= LINKS; i++) {
    xs[i] = ANCHOR.x;
    ys[i] = ANCHOR.y + i * LINK;
  }
  return { xs, ys };
})();
const REST_PATH = cordPath(REST.xs, REST.ys);

export default function PullCord({ onPull, label = 'Pull the cord to wake up', className = '' }) {
  const [focused, setFocused] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const svgRef = useRef(null);
  const cordRef = useRef(null);
  const hitRef = useRef(null);
  const beadRef = useRef(null);
  const pulled = useRef(false);
  const sim = useRef({
    xs: Float64Array.from(REST.xs), ys: Float64Array.from(REST.ys),
    pxs: Float64Array.from(REST.xs), pys: Float64Array.from(REST.ys),
    raf: 0, last: 0, carry: 0, still: 0, held: -1, targetX: 0, targetY: 0, armed: true, reduceMotion: false,
  });
  const onPullRef = useRef(onPull);
  onPullRef.current = onPull;
  const fire = useCallback(() => {
    if (pulled.current) return;
    pulled.current = true;
    onPullRef.current?.();
  }, []);

  const draw = useCallback(() => {
    const { xs, ys } = sim.current;
    const d = cordPath(xs, ys);
    cordRef.current?.setAttribute('d', d);
    hitRef.current?.setAttribute('d', d);
    const n = LINKS;
    const angle = (Math.atan2(xs[n] - xs[n - 1], ys[n] - ys[n - 1]) * 180) / Math.PI;
    beadRef.current?.setAttribute('transform', `translate(${xs[n].toFixed(2)} ${ys[n].toFixed(2)}) rotate(${(-angle).toFixed(2)})`);
  }, []);

  const step = useCallback(() => {
    const s = sim.current;
    const { xs, ys, pxs, pys } = s;
    let moved = 0;
    for (let i = 1; i <= LINKS; i++) {
      if (i === s.held) continue;
      let vx = (xs[i] - pxs[i]) * DAMPING;
      let vy = (ys[i] - pys[i]) * DAMPING;
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_SPEED) { vx *= MAX_SPEED / speed; vy *= MAX_SPEED / speed; }
      pxs[i] = xs[i]; pys[i] = ys[i];
      xs[i] += vx; ys[i] += vy + GRAVITY * STEP * STEP;
      moved = Math.max(moved, Math.abs(vx) + Math.abs(vy));
    }
    if (s.held > 0) {
      const i = s.held;
      moved = Math.max(moved, Math.abs(s.targetX - xs[i]) + Math.abs(s.targetY - ys[i]));
      pxs[i] = xs[i]; pys[i] = ys[i];
      xs[i] = s.targetX; ys[i] = s.targetY;
    }
    for (let k = 0; k < ITERATIONS; k++) {
      for (let i = 0; i < LINKS; i++) relax(s, i, i + 1, LINK, false);
      for (let i = 0; i + 2 <= LINKS; i++) relax(s, i, i + 2, BEND_MIN, true);
    }
    return moved;
  }, []);

  const tick = useCallback((now) => {
    const s = sim.current;
    s.raf = 0;
    const elapsed = s.last ? Math.min((now - s.last) / 1000, 0.05) : STEP;
    s.last = now;
    s.carry += elapsed;
    let moved = 0;
    while (s.carry >= STEP) { moved = Math.max(moved, step()); s.carry -= STEP; }
    draw();
    s.still = moved < REST_EPSILON ? s.still + 1 : 0;
    if (s.held > 0 || s.still < REST_STEPS) s.raf = requestAnimationFrame(tick);
    else s.last = 0;
  }, [draw, step]);

  const wake = useCallback(() => {
    const s = sim.current;
    s.still = 0;
    if (!s.raf) s.raf = requestAnimationFrame(tick);
  }, [tick]);

  useEffect(() => {
    const s = sim.current;
    s.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!s.reduceMotion) {
      // It drops into view with a little sway, once.
      s.pxs[LINKS] = s.xs[LINKS] - 6;
      wake();
    }
    return () => cancelAnimationFrame(s.raf);
  }, [wake]);

  const localPoint = (e) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: ((e.clientX - r.left) / r.width) * WIDTH, y: ((e.clientY - r.top) / r.height) * HEIGHT };
  };

  const reach = (index, x, y) => {
    const dx = x - ANCHOR.x;
    const dy = y - ANCHOR.y;
    const dist = Math.hypot(dx, dy) || 0.0001;
    const length = index * LINK;
    if (dist <= length) return { x, y, pull: 0 };
    const allowed = length + damp(dist - length, MAX_STRETCH);
    return { x: ANCHOR.x + (dx / dist) * allowed, y: ANCHOR.y + (dy / dist) * allowed, pull: dy > 0 ? (allowed - length) * (dy / dist) : 0 };
  };

  const down = (e) => {
    const s = sim.current;
    if (s.held > 0 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const p = localPoint(e);
    let nearest = LINKS;
    let best = Infinity;
    for (let i = 1; i <= LINKS; i++) {
      const d = Math.hypot(s.xs[i] - p.x, s.ys[i] - p.y);
      if (d < best) { best = d; nearest = i; }
    }
    svgRef.current?.setPointerCapture(e.pointerId);
    s.held = nearest;
    s.targetX = s.xs[nearest];
    s.targetY = s.ys[nearest];
    setGrabbing(true);
    wake();
  };

  const move = (e) => {
    const s = sim.current;
    if (s.held < 0) return;
    const p = localPoint(e);
    const t = reach(s.held, p.x, p.y);
    s.targetX = t.x;
    s.targetY = t.y;
    // Clicks as soon as it is pulled far enough, not on release.
    if (s.armed && t.pull > CLICK_PULL) { s.armed = false; haptic(); fire(); }
    wake();
  };

  const up = () => {
    const s = sim.current;
    if (s.held < 0) return;
    s.held = -1;
    setGrabbing(false);
    if (s.reduceMotion) {
      s.xs.set(REST.xs); s.ys.set(REST.ys); s.pxs.set(REST.xs); s.pys.set(REST.ys);
      draw();
      return;
    }
    wake();
  };

  const key = () => {
    const s = sim.current;
    if (!s.reduceMotion) { s.pys[LINKS] = s.ys[LINKS] - 12; wake(); }
    fire();
  };

  return (
    <div className={`pullcord ${grabbing ? 'is-grabbing' : ''} ${className}`.trim()}>
      <svg aria-hidden="true" className="pullcord__svg" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} ref={svgRef}
        onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}>
        <path className="pullcord__cord" d={REST_PATH} ref={cordRef} fill="none" strokeLinecap="round" strokeWidth={1.6} />
        <path className="pullcord__hit" d={REST_PATH} ref={hitRef} fill="none" stroke="transparent" strokeWidth={26}
          pointerEvents="stroke" onPointerDown={down} />
        <g className="pullcord__bead" ref={beadRef} onPointerDown={down}
          transform={`translate(${ANCHOR.x} ${ANCHOR.y + LINKS * LINK})`}>
          <circle fill="transparent" r={24} />
          {focused && <rect className="pullcord__ring" height={34} rx={11} width={24} x={-12} y={-6} />}
          <rect className="pullcord__knob" height={22} rx={6} width={12} x={-6} y={1} />
        </g>
      </svg>
      <button type="button" className="pullcord__button" aria-label={label} onClick={key}
        onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))} onBlur={() => setFocused(false)} />
      <span className="pullcord__label" aria-hidden="true">{label}</span>
    </div>
  );
}
