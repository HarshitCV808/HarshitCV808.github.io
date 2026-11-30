import { useEffect, useRef, useState } from 'react';
import { sfx } from './sound';
import { rng } from '../lost';

// The way down to the lobby: a top-down maze of dark hotel corridors seen only by torchlight.
// He hunts you through the halls. Reach the front desk (bottom right) to get to the bell.
// Laptop: arrow keys or WASD. Phone: touch and drag anywhere (a joystick appears under your finger).
const SPEED = 3.3; // cells per second
const HUNT = 2.05; // his speed, cells per second (a little slower than you)
const WAKE_AFTER = 2.5; // seconds before he starts moving
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A perfect maze (recursive backtracker) with a few extra openings so there are loops to escape
// through. walls[y][x] = { n, e, s, w } (true = wall).
function makeMaze(cols, rows, seed) {
  const rand = rng(seed);
  const walls = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ n: true, e: true, s: true, w: true })));
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false));
  const stack = [[0, 0]];
  seen[0][0] = true;
  const dirs = [[0, -1, 'n', 's'], [1, 0, 'e', 'w'], [0, 1, 's', 'n'], [-1, 0, 'w', 'e']];
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const options = dirs.filter(([dx, dy]) => seen[y + dy]?.[x + dx] === false);
    if (!options.length) { stack.pop(); continue; }
    const [dx, dy, a, b] = options[Math.floor(rand() * options.length)];
    walls[y][x][a] = false;
    walls[y + dy][x + dx][b] = false;
    seen[y + dy][x + dx] = true;
    stack.push([x + dx, y + dy]);
  }
  for (let i = 0; i < Math.round(cols * rows * 0.08); i++) {
    const x = 1 + Math.floor(rand() * (cols - 2));
    const y = 1 + Math.floor(rand() * (rows - 2));
    const [dx, dy, a, b] = dirs[Math.floor(rand() * 4)];
    walls[y][x][a] = false;
    walls[y + dy][x + dx][b] = false;
  }
  return walls;
}

// Next cell on the shortest path from (sx, sy) towards (tx, ty).
function stepToward(walls, sx, sy, tx, ty) {
  const rows = walls.length;
  const cols = walls[0].length;
  const prev = new Map();
  const key = (x, y) => y * cols + x;
  const q = [[tx, ty]];
  prev.set(key(tx, ty), null);
  while (q.length) {
    const [x, y] = q.shift();
    if (x === sx && y === sy) break;
    const w = walls[y][x];
    for (const [dx, dy, side] of [[0, -1, 'n'], [1, 0, 'e'], [0, 1, 's'], [-1, 0, 'w']]) {
      const nx = x + dx;
      const ny = y + dy;
      if (w[side] || nx < 0 || ny < 0 || nx >= cols || ny >= rows || prev.has(key(nx, ny))) continue;
      prev.set(key(nx, ny), [x, y]);
      q.push([nx, ny]);
    }
  }
  return prev.get(key(sx, sy)) || [sx, sy];
}

export default function Maze({ seed, gentle, onCaught, onSkip, onDone }) {
  const canvas = useRef(null);
  const [hint, setHint] = useState(true);
  const done = useRef(onDone);
  done.current = onDone;
  const caughtCb = useRef(onCaught);
  caughtCb.current = onCaught;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d');
    const portrait = window.innerHeight > window.innerWidth;
    const cols = portrait ? 9 : 15;
    const rows = portrait ? 13 : 9;
    const walls = makeMaze(cols, rows, seed);
    const goal = { x: cols - 1, y: rows - 1 };
    const me = { x: 0.5, y: 0.5, check: { x: 0.5, y: 0.5 } };
    const him = { x: cols - 1.5, y: 0.5, path: null };
    const keys = new Set();
    window.__room404Maze = { walls, me, goal }; // read-only view of the maze, used to record the demo video
    const stick = { on: false, x0: 0, y0: 0, dx: 0, dy: 0 };
    let cell = 40;
    let ox = 0;
    let oy = 0;
    let raf = 0;
    let last = performance.now();
    const started = last;
    let lunge = 0; // ms timestamp of the last catch
    let finished = false;
    let stepT = 0;

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = el.clientWidth;
      const h = el.clientHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(8, Math.floor(Math.min((w - 24) / cols, (h - 150) / rows)));
      ox = Math.round((w - cell * cols) / 2);
      oy = Math.round((h - cell * rows) / 2 + 30);
    };
    size();
    window.addEventListener('resize', size);

    // Collision: keep a circle of radius r inside open cells.
    const R = 0.28;
    const blocked = (x, y) => {
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) return true;
      const w = walls[cy][cx];
      const fx = x - cx;
      const fy = y - cy;
      return (w.w && fx < R) || (w.e && fx > 1 - R) || (w.n && fy < R) || (w.s && fy > 1 - R);
    };
    const junction = (cx, cy) => { const w = walls[cy][cx]; return [w.n, w.e, w.s, w.w].filter((v) => !v).length >= 3; };

    const draw = (now) => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      ctx.fillStyle = '#0b0507';
      ctx.fillRect(0, 0, W, H);
      // Carpet, then walls in bone.
      ctx.fillStyle = '#2a0d12';
      ctx.fillRect(ox, oy, cols * cell, rows * cell);
      ctx.fillStyle = '#3b141a';
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((x + y) % 2 === 0) ctx.fillRect(ox + x * cell + cell * 0.42, oy + y * cell + cell * 0.42, cell * 0.16, cell * 0.16);
      // The front desk at the end, warm.
      const gx = ox + goal.x * cell;
      const gy = oy + goal.y * cell;
      ctx.fillStyle = '#c99a55';
      ctx.fillRect(gx + cell * 0.15, gy + cell * 0.45, cell * 0.7, cell * 0.3);
      ctx.beginPath();
      ctx.arc(gx + cell * 0.5, gy + cell * 0.45, cell * 0.12, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#e9dcc4';
      ctx.lineWidth = Math.max(2, cell * 0.12);
      ctx.lineCap = 'square';
      ctx.beginPath();
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const w = walls[y][x];
        const X = ox + x * cell;
        const Y = oy + y * cell;
        if (w.n) { ctx.moveTo(X, Y); ctx.lineTo(X + cell, Y); }
        if (w.w) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + cell); }
        if (y === rows - 1 && w.s) { ctx.moveTo(X, Y + cell); ctx.lineTo(X + cell, Y + cell); }
        if (x === cols - 1 && w.e) { ctx.moveTo(X + cell, Y); ctx.lineTo(X + cell, Y + cell); }
      }
      ctx.stroke();
      // Him: a dark silhouette with two pale points.
      const hx = ox + him.x * cell;
      const hy = oy + him.y * cell;
      ctx.fillStyle = '#050203';
      ctx.beginPath();
      ctx.arc(hx, hy, cell * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(241, 230, 214, 0.7)';
      ctx.fillRect(hx - cell * 0.12, hy - cell * 0.06, cell * 0.06, cell * 0.04);
      ctx.fillRect(hx + cell * 0.06, hy - cell * 0.06, cell * 0.06, cell * 0.04);
      // You: the torch-bearer.
      const px = ox + me.x * cell;
      const py = oy + me.y * cell;
      ctx.fillStyle = '#9dff7a';
      ctx.beginPath();
      ctx.arc(px, py, cell * 0.22, 0, Math.PI * 2);
      ctx.fill();
      // The dark: everything outside your torch (and a faint glow at the desk).
      const light = cell * 2.6;
      ctx.save();
      const g = ctx.createRadialGradient(px, py, light * 0.35, px, py, light);
      g.addColorStop(0, 'rgba(11, 5, 7, 0)');
      g.addColorStop(1, 'rgba(11, 5, 7, 0.97)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.fill();
      ctx.restore();
      const dg = ctx.createRadialGradient(gx + cell / 2, gy + cell / 2, 0, gx + cell / 2, gy + cell / 2, cell * 1.4);
      dg.addColorStop(0, 'rgba(255, 214, 150, 0.55)');
      dg.addColorStop(1, 'rgba(255, 214, 150, 0)');
      ctx.fillStyle = dg;
      ctx.fillRect(gx - cell, gy - cell, cell * 3, cell * 3);
      // The nearer he is, the redder the edges.
      const d = Math.hypot(him.x - me.x, him.y - me.y);
      if (d < 4) {
        const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
        v.addColorStop(0, 'rgba(255, 92, 97, 0)');
        v.addColorStop(1, `rgba(255, 92, 97, ${((4 - d) / 4) * 0.35})`);
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, W, H);
      }
      if (!gentle && !reduced() && now - lunge < 260) { ctx.fillStyle = `rgba(241, 230, 214, ${0.8 * (1 - (now - lunge) / 260)})`; ctx.fillRect(0, 0, W, H); }
      // The joystick under the finger.
      if (stick.on) {
        ctx.strokeStyle = 'rgba(241, 230, 214, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(stick.x0, stick.y0, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(241, 230, 214, 0.5)';
        ctx.beginPath();
        ctx.arc(stick.x0 + stick.dx * 40, stick.y0 + stick.dy * 40, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // You move.
      let mx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0) + stick.dx;
      let my = (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0) + stick.dy;
      const m = Math.hypot(mx, my);
      if (m > 1) { mx /= m; my /= m; }
      if (now - lunge > 400) {
        const nx = me.x + mx * SPEED * dt;
        const ny = me.y + my * SPEED * dt;
        if (!blocked(nx, me.y)) me.x = nx;
        if (!blocked(me.x, ny)) me.y = ny;
      }
      const cx = Math.floor(me.x);
      const cy = Math.floor(me.y);
      if (junction(cx, cy) && Math.hypot(cx + 0.5 - (cols - 1.5), cy) > 3) me.check = { x: cx + 0.5, y: cy + 0.5 }; // never respawn next to him
      if (cx === goal.x && cy === goal.y && !finished) {
        finished = true;
        sfx.pickup();
        setTimeout(() => done.current(), 300);
      }
      // He hunts, along the shortest path, once he wakes.
      const t = (now - started) / 1000;
      if (t > WAKE_AFTER && !finished && now - lunge > 900) {
        const hcx = Math.floor(him.x);
        const hcy = Math.floor(him.y);
        if (!him.path || (Math.abs(him.x - (him.path[0] + 0.5)) < 0.05 && Math.abs(him.y - (him.path[1] + 0.5)) < 0.05)) {
          him.path = stepToward(walls, hcx, hcy, cx, cy);
        }
        const tx = him.path[0] + 0.5;
        const ty = him.path[1] + 0.5;
        const dx = tx - him.x;
        const dy = ty - him.y;
        const dd = Math.hypot(dx, dy);
        const sp = HUNT * (reduced() ? 0.7 : 1) * (1 + Math.min(0.25, t / 240)) * dt;
        if (dd > 0.001) { him.x += (dx / dd) * Math.min(sp, dd); him.y += (dy / dd) * Math.min(sp, dd); }
        stepT += dt;
        const dist = Math.hypot(him.x - me.x, him.y - me.y);
        if (stepT > 0.3 + dist * 0.1) { stepT = 0; if (dist < 6) sfx.step(Math.max(0, 1 - dist / 6)); }
        // Caught: a short scare, then back to the last junction you passed; he goes back to his corner.
        if (dist < 0.45) {
          lunge = now;
          if (!gentle && !reduced()) sfx.sting();
          navigator.vibrate?.(gentle ? 60 : [80, 40, 160]);
          caughtCb.current?.();
          me.x = me.check.x;
          me.y = me.check.y;
          him.x = cols - 1.5;
          him.y = 0.5;
          him.path = null;
        }
      }
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const KEY = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
    const kd = (e) => { if (e.target.closest?.('input, select, textarea')) return; const k = KEY[e.key]; if (k) { e.preventDefault(); keys.add(k); setHint(false); } };
    const ku = (e) => { const k = KEY[e.key]; if (k) keys.delete(k); };
    const pd = (e) => {
      if (e.target !== el || stick.on) return; // one finger drives the stick
      stick.id = e.pointerId;
      el.setPointerCapture(e.pointerId);
      Object.assign(stick, { on: true, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 });
      setHint(false);
    };
    const pm = (e) => {
      if (!stick.on || e.pointerId !== stick.id) return;
      const dx = e.clientX - stick.x0;
      const dy = e.clientY - stick.y0;
      const d = Math.hypot(dx, dy);
      const k = d < 8 ? 0 : Math.min(1, d / 40) / d; // a small dead zone, full speed at 40px
      stick.dx = dx * k;
      stick.dy = dy * k;
    };
    const pu = (e) => { if (e.pointerId === stick.id) Object.assign(stick, { on: false, dx: 0, dy: 0 }); };
    const blur = () => keys.clear(); // a key held while switching apps never gets its keyup
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    el.addEventListener('pointerdown', pd);
    el.addEventListener('pointermove', pm);
    el.addEventListener('pointerup', pu);
    el.addEventListener('pointercancel', pu);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
      el.removeEventListener('pointerdown', pd);
      el.removeEventListener('pointermove', pm);
      el.removeEventListener('pointerup', pu);
      el.removeEventListener('pointercancel', pu);
    };
  }, [seed, gentle]);

  return (
    <section className="maze" aria-labelledby="maze-title">
      <h2 id="maze-title" className="maze__title">Find the front desk</h2>
      <canvas ref={canvas} className="maze__map" role="img" aria-label="A dark maze of hotel corridors. You are the green light, top left; the front desk glows at the bottom right. He is hunting you." />
      {hint && <p className="maze__hint">{window.matchMedia('(pointer: coarse)').matches ? 'Touch and drag anywhere to move.' : 'Arrow keys or WASD to move.'} The desk glows at the far end.</p>}
      <button type="button" className="btn maze__skip" onClick={() => { onSkip?.(); done.current(); }}>Skip the maze</button>
    </section>
  );
}
