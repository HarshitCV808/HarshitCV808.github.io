import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DitherVeil from '../rb/DitherVeil';
import Galaxy from '../rb/Galaxy';
import ParticleText from '../rb/ParticleText';
import PullCord from '../shared/PullCord';
import Notes from '../shared/Notes';
import { listNotes, sentence } from '../shared/registerStore';
import SoundToggle from './SoundToggle';
import Radio from './Radio';
import { guess, seedOf, rng, shown, huntLetters } from '../lost';
import { prologue, LETTER_LINES, CH2, CH3, CAUGHT, LIGHTS_ON } from './script';
import { sfx, setOn } from './sound';
import './nightmare.css';

// The corridor photo is 1600 x 1067; the far end and the exit sign in 0..1 photo coordinates.
const PHOTO = { w: 1600, h: 1067 };
const VANISH = { x: 0.51, y: 0.47 };
const EXIT = { x: 0.569, y: 0.132 };
const FIGURE = { w: 700, h: 1050 }; // figure.png
const BASE_H = 1000; // the figure's drawn height before scaling
const REACH_SECONDS = 46; // seconds of darkness for it to walk the whole corridor in chapter 1
const SPEEDUP = 0.94; // each letter found makes it 6% quicker
const BATTERIES = 3;
const DRAIN_SECONDS = 28; // a full torch battery
const WALK_SECONDS = 20; // seconds of light on him to reach the door in chapter 3
const TITLES = { 1: 'Lights out', 2: 'Low battery', 3: 'Checkout' };

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function place(view, p) {
  const s = Math.max(view.w / PHOTO.w, view.h / PHOTO.h);
  return { x: (view.w - PHOTO.w * s) / 2 + p.x * PHOTO.w * s, y: (view.h - PHOTO.h * s) / 2 + p.y * PHOTO.h * s };
}

// Hiding places in 0..1 screen space: seeded, spread out, clear of the card (bottom left),
// the radio (bottom right, or top on phones), the toolbar and the figure's path.
function scatter(count, seed, portrait, avoid = []) {
  const rand = rng(seed);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 1200; tries++) {
    const x = 0.08 + rand() * 0.84;
    const y = portrait ? 0.3 + rand() * 0.32 : 0.18 + rand() * 0.6;
    if (!portrait && x < 0.4 && y > 0.5) continue;
    if (!portrait && x > 0.62 && y > 0.66) continue;
    if (Math.abs(x - 0.5) < 0.06) continue;
    const near = (s) => Math.hypot(s.x - x, (s.y - y) * (portrait ? 0.6 : 1.4)) < 0.15;
    if (spots.some(near) || avoid.some(near)) continue;
    spots.push({ x, y, tilt: Math.round((rand() - 0.5) * 30) });
  }
  while (spots.length < count) spots.push({ x: 0.6 + rand() * 0.3, y: 0.25 + rand() * 0.3, tilt: 0 });
  return spots;
}

function lostPath() {
  const { pathname, search } = window.location;
  const preview = /\/404(\.html)?$/.test(pathname) ? new URLSearchParams(search).get('lost') : null;
  return preview || pathname;
}

function readVisits() {
  try { return Number(localStorage.getItem('room404-visits')) || 0; } catch { return 0; }
}

// The headline tunes in like a radio finding the station.
function useTuned(text) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (reduced()) return undefined;
    const glyphs = 'abcdefghijklmnopqrstuvwxyz';
    let frame = 0;
    const id = setInterval(() => {
      frame++;
      setOut([...text].map((c, i) => (c === ' ' || frame > 4 + i * 1.4 ? c : glyphs[Math.floor(Math.random() * 26)])).join(''));
      if (frame > 4 + text.length * 1.4) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [text]);
  return out;
}

const BatteryIcon = () => (
  <svg viewBox="0 0 32 18" width="38" height="22" aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="28" y="6" width="3" height="6" rx="1" fill="currentColor" /><rect x="4" y="4" width="20" height="10" rx="1" fill="currentColor" /></svg>
);
const KeyIcon = () => (
  <svg viewBox="0 0 48 24" width="64" height="32" aria-hidden="true"><circle cx="10" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="3" /><path d="M18 12h28M38 12v7M44 12v5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
);

export default function Nightmare() {
  const path = useMemo(lostPath, []);
  const address = useMemo(() => shown(path), [path]);
  const seed = useMemo(() => seedOf(path), [path]);
  const hint = useMemo(() => guess(path), [path]);
  const letters = useMemo(() => huntLetters(path), [path]);
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);
  const visits = useMemo(readVisits, []); // visits before this one

  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  const portrait = view.h > view.w;
  const letterSpots = useMemo(() => scatter(letters.length, seed + visits * 101, portrait), [letters.length, seed, visits, portrait]);
  const batterySpots = useMemo(() => scatter(BATTERIES, seed + 7 + visits * 101, portrait, letterSpots), [seed, visits, portrait, letterSpots]);
  const radius = Math.round(Math.min(150, Math.max(84, Math.min(view.w, view.h) * 0.16)));

  const [stage, setStage] = useState('intro'); // intro | play | twist | end | waking
  const [chapter, setChapter] = useState(1);
  const [gentle, setGentle] = useState(reduced);
  const [lights, setLights] = useState(false);
  const [found, setFound] = useState(() => new Set());
  const [charged, setCharged] = useState(() => new Set());
  const [walked, setWalked] = useState(0); // chapter 3 progress, 0..1, for the panel
  const [batch, setBatch] = useState({ lines: [] });
  const [notesOpen, setNotesOpen] = useState(false);
  const [wall, setWall] = useState([]);
  const [keyAt, setKeyAt] = useState(null);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState('');
  const headline = useTuned('You’re dreaming.');

  const veil = useRef(null);
  const words3d = useRef(null);
  const itemsEl = useRef(null);
  const sceneEl = useRef(null);
  const figureEl = useRef(null);
  const nearEl = useRef(null);
  const goalEl = useRef(null);
  const wakeBtn = useRef(null);
  const torch = useRef({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, on: false });
  const fig = useRef({ d: 0, shown: 0, lit: false, step: 0, lurch: 0, lock: false, side: 0, sideAt: 0, x: 0 });
  const power = useRef({ level: 1, dead: false, fakeout: false });
  const walk = useRef({ p: 0, half: false, near: false, shownP: 0 });
  const caughtN = useRef(0);
  const live = useRef({});
  live.current = { ...live.current, stage, chapter, found, charged, lights, gentle, view, radius };
  const typed = useRef('');

  const say = (lines) => setBatch({ lines: Array.isArray(lines) ? lines : [lines] });

  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Notes earlier guests left in the guest register, scrawled on the walls (torchlight only).
  useEffect(() => {
    listNotes(4).then((r) => setWall(r.notes.slice(0, 4))).catch(() => {});
  }, []);
  const wallSpots = useMemo(() => scatter(wall.length, seed + 31, portrait, [...letterSpots, ...batterySpots]), [wall.length, seed, portrait, letterSpots, batterySpots]);

  // The torch: the pointer (a finger only while it touches), or the arrow keys.
  const setTorch = useCallback((x, y, on) => {
    const t = torch.current;
    t.x = x;
    t.y = y;
    t.on = on;
    const el = itemsEl.current;
    if (el) {
      el.style.setProperty('--tx', `${x}px`);
      el.style.setProperty('--ty', `${y}px`);
    }
  }, []);

  useEffect(() => {
    const move = (e) => setTorch(e.clientX, e.clientY, e.pointerType === 'mouse' || e.buttons > 0);
    const down = (e) => setTorch(e.clientX, e.clientY, true);
    const up = (e) => { if (e.pointerType !== 'mouse') setTorch(e.clientX, e.clientY, false); };
    const out = (e) => { if (!e.relatedTarget) setTorch(torch.current.x, torch.current.y, false); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    window.addEventListener('pointercancel', up, { passive: true });
    window.addEventListener('pointerout', out, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('pointerout', out);
    };
  }, [setTorch]);

  const beginChapter = useCallback((n) => {
    live.current.chapter = n;
    setChapter(n);
    const g = fig.current;
    if (n === 2) {
      power.current = { level: 1, dead: false, fakeout: false };
      g.d = Math.min(g.d, 0.3);
      say(CH2.start);
    }
    if (n === 3) {
      walk.current = { p: 0, half: false, near: false, shownP: 0 };
      g.d = 0;
      g.shown = 0;
      say(CH3.start);
    }
    setStatus(`Chapter ${n} of 3: ${TITLES[n]}.`);
  }, []);

  const twist = useCallback(() => {
    if (live.current.stage !== 'play') return;
    live.current.stage = 'twist';
    setStage('twist');
    sfx.key();
    say(CH3.twist);
    const el = figureEl.current;
    if (el) {
      const r = el.getBoundingClientRect();
      setKeyAt({ x: r.left + r.width / 2, y: Math.min(window.innerHeight * 0.55, r.top + r.height * 0.56) });
    }
    setStatus('He is holding out a key. Take the key.');
  }, []);

  const takeKey = () => {
    sfx.pickup();
    try { localStorage.setItem('room404-key', '404'); } catch { /* fine */ }
    live.current.stage = 'end';
    setStage('end');
    say(CH3.end);
  };

  // You can only take what your light shows (or anything, with the lights on).
  const inLight = (s) => {
    const { lights: l, view: v, radius: r } = live.current;
    if (l) return true;
    const t = torch.current;
    return t.on && Math.hypot(t.x - s.x * v.w, t.y - s.y * v.h) <= r * (live.current.chapter === 2 ? 0.45 + 0.55 * power.current.level : 1);
  };

  const pickLetter = useCallback((i) => {
    const { stage: st, chapter: ch, found: f } = live.current;
    if (st !== 'play' || ch !== 1 || f.has(i) || !inLight(letterSpots[i])) return;
    const next = new Set(f);
    next.add(i);
    live.current.found = next;
    setFound(next);
    sfx.pickup();
    setStatus(`Found ${letters[i].toUpperCase()}. ${next.size} of ${letters.length}.`);
    if (next.size === letters.length) {
      say(LETTER_LINES[LETTER_LINES.length - 1]);
      setTimeout(() => beginChapter(2), 2600);
    } else say(LETTER_LINES[(next.size - 1) % (LETTER_LINES.length - 1)]);
  }, [letterSpots, letters, beginChapter]);

  const pickBattery = useCallback((i) => {
    const { stage: st, chapter: ch, charged: c } = live.current;
    if (st !== 'play' || ch !== 2 || c.has(i) || !inLight(batterySpots[i])) return;
    const next = new Set(c);
    next.add(i);
    live.current.charged = next;
    setCharged(next);
    sfx.pickup();
    power.current.level = Math.min(1, power.current.level + 0.6);
    setStatus(`Battery ${next.size} of ${BATTERIES}.`);
    if (next.size === BATTERIES) {
      say(CH2.done);
      setTimeout(() => beginChapter(3), 4200);
      return;
    }
    say(CH2.battery[next.size - 1]);
    // The fake-out, once: the torch dies, and when it comes back he is much closer.
    if (next.size === 1 && !live.current.lights && !power.current.fakeout) {
      power.current.fakeout = true;
      setTimeout(() => {
        if (live.current.stage !== 'play') return;
        power.current.dead = true;
        sfx.flicker();
        say(CH2.fakeout);
        setTimeout(() => {
          power.current.dead = false;
          fig.current.d = Math.min(0.72, fig.current.d + 0.3);
          fig.current.shown = fig.current.d;
          say(CH2.back);
        }, 1400);
      }, 2600);
    }
  }, [batterySpots, beginChapter]);

  // Caught: a lunge, a flash and a sting in under a second, then straight back in.
  const caught = useCallback(() => {
    const g = fig.current;
    if (g.lock) return;
    g.lock = true;
    const scare = !live.current.gentle && !reduced();
    const el = figureEl.current;
    const v = live.current.view;
    if (scare && el) {
      const s = (v.h * 2.4) / BASE_H;
      el.style.transition = 'transform 130ms cubic-bezier(0.55, 0, 0.9, 0.3)';
      el.style.transform = `translate(${v.w / 2 - ((FIGURE.w / FIGURE.h) * BASE_H * s) / 2}px, ${-v.h * 0.4}px) scale(${s})`;
      sfx.sting();
      setTimeout(() => setFlash(true), 110);
    }
    setTimeout(() => {
      setFlash(false);
      if (el) el.style.transition = '';
      g.d = live.current.chapter === 3 ? 0 : 0.12;
      g.shown = g.d;
      // Never strand anyone in the dark: waking with a jolt refills the torch.
      if (live.current.chapter === 2) { power.current.level = Math.max(power.current.level, 0.7); power.current.dead = false; }
      walk.current.p = Math.max(0, walk.current.p - 0.15);
      g.lock = false;
      say(CAUGHT[caughtN.current++ % CAUGHT.length]);
      setStatus('It reached you. You jolted awake; it is back down the hall.');
    }, scare ? 520 : 200);
  }, []);

  // One loop for the figure, the battery and the walk.
  useEffect(() => {
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { stage: st, chapter: ch, found: f, lights: l, view: v, radius: r } = live.current;
      const g = fig.current;
      const pw = power.current;
      const w = walk.current;
      const playing = st === 'play' && !g.lock;
      const vp = place(v, VANISH);

      // Torch power (chapter 2): drains, flickers when low, dead at zero.
      let reach = r;
      if (ch === 2 && st === 'play' && !l) {
        pw.level = Math.max(0, pw.level - dt / DRAIN_SECONDS);
        const flick = pw.level < 0.25 && Math.random() < (0.25 - pw.level) * 1.2;
        reach = pw.dead || pw.level <= 0 || flick ? 0 : r * (0.45 + 0.55 * pw.level);
      }
      const lightOn = torch.current.on && reach > 0;
      if (itemsEl.current) itemsEl.current.style.setProperty('--r', `${lightOn ? reach : 0}px`);
      if (st !== 'intro' && !l) veil.current?.point(torch.current.x, torch.current.y, lightOn);

      // Chapter 3: walking toward the door brings the whole corridor closer.
      const z = ch === 3 && st !== 'intro' ? 1 + w.p * 1.7 : 1;
      if (sceneEl.current) {
        sceneEl.current.style.transformOrigin = `${vp.x}px ${vp.y}px`;
        sceneEl.current.style.transform = z === 1 ? '' : `scale(${z})`;
      }

      // Where the figure is (scene coordinates), and where that lands on screen.
      if (ch === 3 && now > g.sideAt) { g.sideAt = now + 2200 + Math.random() * 1800; g.side = (Math.random() - 0.5) * 0.22; }
      g.x += ((ch === 3 ? g.side * v.w * 0.5 : 0) - g.x) * Math.min(1, dt * 1.6);
      const t = Math.pow(g.shown, 1.35);
      const H = v.h * (0.1 + 1.5 * t);
      const W = (H * FIGURE.w) / FIGURE.h;
      const feet = vp.y + v.h * 0.06 + (v.h * 1.25 - vp.y) * t;
      const cx = vp.x + g.x;
      const chest = { x: vp.x + (cx - vp.x) * z, y: vp.y + (feet - H * 0.62 - vp.y) * z };
      const tr = torch.current;
      const visible = !(l && ch !== 3) && st !== 'intro';
      const lit = playing && visible && lightOn && Math.hypot(tr.x - chest.x, tr.y - chest.y) < reach + W * 0.22 * z;
      if (lit && !g.lit) sfx.breath();
      g.lit = lit;

      if (playing && visible) {
        if (ch === 3) {
          // Light on him walks you to the door; lose him and he comes to you.
          if (lit || l) w.p = Math.min(1, w.p + (dt / WALK_SECONDS) * (l ? 1.6 : 1));
          else g.d = Math.min(1, g.d + dt / 9);
          if (w.p > 0.5 && !w.half) { w.half = true; say(CH3.halfway); }
          if (w.p > 0.85 && !w.near) { w.near = true; say(CH3.near); }
          if (Math.round(w.p * 20) !== Math.round(w.shownP * 20)) { w.shownP = w.p; setWalked(w.p); }
          if (w.p >= 1) twist();
        } else if (!lit && !l) {
          g.d = Math.min(1, g.d + dt / (REACH_SECONDS * Math.pow(SPEEDUP, f.size)));
        }
        if (!lit && !l) {
          g.step += dt;
          if (g.step > 1.1 - 0.75 * g.d) { g.step = 0; sfx.step(g.d); }
        }
        if (g.d >= (ch === 3 ? 0.75 : 1)) caught();
      }

      // Motion: far away it walks (smooth, with a step bob and sway); unseen and nearer it
      // lurches in stop-motion jumps; in the light it freezes and trembles.
      if (lit) {
        // frozen in the light
      } else if (reduced()) {
        if (now > g.lurch) { g.lurch = now + 900; g.shown = g.d; }
      } else if (g.d < 0.4) {
        g.shown += (g.d - g.shown) * Math.min(1, dt * 4);
      } else if (now > g.lurch) {
        g.lurch = now + 500 + Math.random() * 900;
        g.shown = g.d;
        figureEl.current?.animate?.([{ opacity: 0.3 }, { opacity: 0.95 }], { duration: 140 });
      }
      const el = figureEl.current;
      if (el && !g.lock) {
        const moving = !lit && playing;
        const bob = moving && g.d < 0.4 ? Math.abs(Math.sin(now / 260)) * H * 0.012 : 0;
        const sway = moving && !reduced() ? Math.sin(now / 520) * 1.2 : 0;
        const tremble = lit ? (Math.random() - 0.5) * 1.6 : 0;
        el.style.transform = `translate(${cx - W / 2 + tremble}px, ${feet - H - bob}px) rotate(${sway}deg) scale(${H / BASE_H})`;
        el.classList.toggle('is-lit', lit);
      }
      if (nearEl.current) nearEl.current.style.opacity = playing && !l ? Math.max(0, (g.d - (ch === 3 ? 0.25 : 0.35)) * 1.5).toFixed(3) : '0';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [caught, twist]);

  const start = (withSound, lightsOn = false) => {
    setOn(withSound);
    setLights(lightsOn);
    try { localStorage.setItem('room404-visits', String(visits + 1)); } catch { /* fine */ }
    fig.current.d = visits >= 2 ? 0.28 : visits === 1 ? 0.16 : 0;
    fig.current.shown = fig.current.d;
    live.current.stage = 'play';
    setStage('play');
    setChapter(1);
    say(lightsOn ? [LIGHTS_ON, ...prologue(visits + 1, address).slice(-1)] : prologue(visits + 1, address));
    setStatus(`Chapter 1 of 3: Lights out. Find the ${letters.length} letters of ${address}. ${coarse ? 'Touch and drag to shine your torch.' : 'Move your cursor to shine your torch, or use the arrow keys and Enter.'}`);
    setTimeout(() => goalEl.current?.focus(), 50);
  };

  // Keyboard: arrows move the torch, Enter picks up what it lights. Typing "wake" is a secret.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea, summary')) return;
      const { stage: st, chapter: ch, lights: l, view: v, radius: r } = live.current;
      if (e.key.length === 1) {
        typed.current = (typed.current + e.key.toLowerCase()).slice(-4);
        if (typed.current === 'wake' && st === 'play') { twist(); return; }
      }
      if (st !== 'play' || l) return;
      const stepPx = Math.min(v.w, v.h) * 0.05;
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const t = torch.current;
      const spots = ch === 1 ? letterSpots : ch === 2 ? batterySpots : [];
      const taken = ch === 1 ? live.current.found : live.current.charged;
      if (dirs[e.key]) {
        e.preventDefault();
        const [dx, dy] = dirs[e.key];
        setTorch(Math.max(0, Math.min(v.w, t.x + dx * stepPx)), Math.max(0, Math.min(v.h, t.y + dy * stepPx)), true);
        if (spots.some((s, i) => !taken.has(i) && Math.hypot(s.x * v.w - t.x, s.y * v.h - t.y) < r)) setStatus('Something is in your light. Press Enter to pick it up.');
      } else if ((e.key === 'Enter' || e.key === ' ') && (e.target === document.body || e.target === goalEl.current)) {
        const i = spots.findIndex((s, j) => !taken.has(j) && Math.hypot(s.x * v.w - t.x, s.y * v.h - t.y) < r);
        if (i >= 0 && t.on) { e.preventDefault(); (ch === 1 ? pickLetter : pickBattery)(i); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [letterSpots, batterySpots, pickLetter, pickBattery, twist, setTorch]);

  useEffect(() => { if (stage === 'end') setTimeout(() => wakeBtn.current?.focus(), 400); }, [stage]);
  useEffect(() => { const h = document.getElementById('way-out'); if (h) h.scrollTop = 0; }, [stage, chapter]);

  const wake = useCallback(() => {
    if (live.current.stage === 'waking') return;
    live.current.stage = 'waking';
    setStage('waking');
    sfx.alarm();
    try { sessionStorage.setItem('room404-woke', address); } catch { /* fine */ }
    const home = '/?woke=1';
    if (reduced()) { setTimeout(() => window.location.assign(home), 350); return; }
    veil.current?.burst(live.current.view.w / 2, live.current.view.h * 0.12);
    setTimeout(() => words3d.current?.burst(), 120);
    setTimeout(() => window.location.assign(home), 2300);
  }, [address]);

  const goBack = () => (window.history.length > 1 ? window.history.back() : window.location.assign('/'));
  const exit = place(view, EXIT);
  const vp = place(view, VANISH);
  const playing = stage === 'play';
  const brightness = lights || stage === 'end' || stage === 'waking' ? 0.22 : stage === 'intro' ? 0.02 : chapter === 3 ? -0.1 : -0.2;
  const itemsVisible = playing && chapter < 3;

  return (
    <div className={`dream is-${stage} is-ch${chapter} ${lights ? 'is-lights' : ''}`}>
      <a className="skip" href="#way-out">Skip to the way out</a>

      <div className="dream__scene" ref={sceneEl} aria-hidden="true">
        <DitherVeil
          src="/img/corridor.webp"
          apiRef={veil}
          fit="cover"
          pattern="bayer"
          pixelSize={2}
          levels={2}
          inkColor="#12090c"
          paperColor="#f1e6d6"
          contrast={1.1}
          brightness={brightness}
          revealRadius={lights ? 0 : radius}
          softness={0.75}
          linger={0.35}
          clickBurst={false}
          className="dream__veil"
        />
        {chapter === 3 && (stage === "play" || stage === "twist") && <div className="door-light" style={{ left: vp.x, top: vp.y }} />}
        <img ref={figureEl} className="figure" src="/img/figure.png" alt="" draggable="false" style={{ height: BASE_H }} />
        {stage === 'waking' && !reduced() && (
          <Galaxy className="dream__fall" starColors={['#f1e6d6', '#9dff7a', '#ff5c61']} starSpeed={2.4} speed={2.2}
            density={1.4} glowIntensity={0.5} mouseInteraction={false} clickWarp={false} intro transparent />
        )}
      </div>
      <div ref={nearEl} className="dream__near" aria-hidden="true" />
      <div className={`dream__flash ${flash ? 'is-on' : ''}`} aria-hidden="true" />

      {/* Letters, batteries and other guests' notes only show inside your torchlight. */}
      <div ref={itemsEl} className={`items ${itemsVisible ? '' : 'is-hidden'}`} aria-hidden={!lights}>
        {wall.map((n, i) => wallSpots[i] && (
          <p key={`w${n.id}`} className="scrawl" style={{ left: `${wallSpots[i].x * 100}%`, top: `${wallSpots[i].y * 100}%`, '--tilt': `${wallSpots[i].tilt / 2}deg` }}>
            {sentence(n)}
          </p>
        ))}
        {chapter === 1 && letterSpots.map((s, i) => (
          <button key={`l${i}`} type="button" className={`letter ${found.has(i) ? 'is-found' : ''}`}
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--tilt': `${s.tilt}deg` }}
            tabIndex={lights && playing && !found.has(i) ? 0 : -1}
            aria-label={`Letter ${letters[i].toUpperCase()}`} onClick={() => pickLetter(i)}
            disabled={found.has(i) || !playing}>
            {letters[i]}
          </button>
        ))}
        {chapter === 2 && batterySpots.map((s, i) => (
          <button key={`b${i}`} type="button" className={`battery ${charged.has(i) ? 'is-found' : ''}`}
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--tilt': `${s.tilt}deg` }}
            tabIndex={lights && playing && !charged.has(i) ? 0 : -1}
            aria-label="Spare battery" onClick={() => pickBattery(i)} disabled={charged.has(i) || !playing}>
            <BatteryIcon />
          </button>
        ))}
      </div>

      {stage === 'twist' && keyAt && (
        <button type="button" className="key" style={{ left: keyAt.x, top: keyAt.y }} onClick={takeKey} aria-label="Take the key to Room 404">
          <KeyIcon />
        </button>
      )}

      <a className="exit" href="/" aria-label="Exit sign: wake up at the home page" style={{ left: exit.x, top: exit.y }}>Exit</a>

      {stage === 'end' && (
        <div className="dream__cord">
          <PullCord onPull={wake} label="Pull the light cord to wake up" />
        </div>
      )}

      {stage !== 'intro' && stage !== 'waking' && <Radio batch={batch} />}

      <main id="way-out" className="hud" tabIndex={-1}>
        {stage === 'intro' && (
          <section className="panel card" aria-labelledby="dream-title">
            <h1 id="dream-title" aria-label="You’re dreaming."><span aria-hidden="true">{headline}</span></h1>
            <p className="card__why">
              <span className="card__address">{address}</span> isn’t a page on this site (error 404). You fell asleep looking for it, and woke up in a dark hotel corridor.
            </p>
            {hint && <p className="card__hint">Were you looking for the <a href={hint.path}>{hint.title}</a>?</p>}
            <p className="card__goal">
              {visits > 0 ? 'Welcome back. ' : ''}Three short chapters, about three minutes. Find the letters of <strong>{address}</strong> in the dark{coarse ? ' (touch and drag to shine your torch)' : ' (your cursor is a torch)'}, and the night porter on the radio will talk you out.
            </p>
            <p className="card__rule">Something is in the corridor with you. It only moves while your light is off it.</p>
            <div className="card__actions">
              <button type="button" className="btn btn--solid" onClick={() => start(true)}>Start with sound</button>
              <button type="button" className="btn" onClick={() => start(false)}>Start silently</button>
            </div>
            <label className="card__gentle">
              <input type="checkbox" checked={gentle} onChange={(e) => setGentle(e.target.checked)} />
              <span>Gentle mode: no scares. Without it, it lunges when it reaches you.</span>
            </label>
            <div className="card__actions card__actions--quiet">
              <button type="button" className="btn" onClick={() => start(false, true)}>Play with the lights on</button>
              <a className="btn" href="/">Wake up at home</a>
              <button type="button" className="btn" onClick={goBack}>Go back</button>
            </div>
          </section>
        )}

        {(stage === 'play' || stage === 'twist') && (
          <section className="panel goal" aria-labelledby="goal-title" ref={goalEl} tabIndex={-1}>
            <p className="goal__why"><span className="card__address">{address}</span> doesn’t exist (404).</p>
            <h2 id="goal-title"><span className="goal__ch">{chapter}/3</span> {stage === 'twist' ? 'Take the key' : TITLES[chapter]}</h2>
            {chapter === 1 && (
              <p className="goal__slots" aria-label={`${found.size} of ${letters.length} letters found`}>
                {letters.map((c, i) => <span key={i} className={found.has(i) ? 'is-found' : ''}>{found.has(i) ? c : ''}</span>)}
              </p>
            )}
            {chapter === 2 && (
              <p className="goal__cells" aria-label={`${charged.size} of ${BATTERIES} batteries found`}>
                {Array.from({ length: BATTERIES }, (_, i) => <span key={i} className={i < charged.size ? 'is-found' : ''}><BatteryIcon /></span>)}
              </p>
            )}
            {chapter === 3 && stage === 'play' && (
              <div className="goal__walk" role="progressbar" aria-label="Distance to the door" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(walked * 100)}>
                <span style={{ transform: `scaleX(${walked})` }} />
              </div>
            )}
            {stage === 'twist' && <button type="button" className="btn btn--go" onClick={takeKey}>Take the key</button>}
            {!lights && stage === 'play' && (
              <p className="goal__rule">{chapter === 3 ? 'Keep your light on him to walk.' : 'It only moves while your light is off it.'}</p>
            )}
            {lights && chapter === 3 && stage === 'play' && (
              <button type="button" className="btn" onClick={() => { walk.current.p = Math.min(1, walk.current.p + 0.25); setWalked(walk.current.p); if (walk.current.p >= 1) twist(); }}>Step forward</button>
            )}
            <div className="card__actions">
              <a className="btn" href="/">Wake up at home</a>
              <button type="button" className="btn" onClick={goBack}>Go back</button>
            </div>
          </section>
        )}

        {(stage === 'end' || stage === 'waking') && (
          <section className="panel card" aria-labelledby="dream-title">
            <div className="card__title">
              {stage === 'waking' && !reduced() && (
                <ParticleText text="Wake up." apiRef={words3d} color="#f1e6d6" highlightColor="#9dff7a"
                  fontFamily="Bodoni Moda" fontWeight={600} fontSize="inherit" intro="gather" gatherDuration={1} stagger={0}
                  clickBurst={false} pointerRepel={0} idleDrift={0} glow={false} className="card__particles" />
              )}
              <h1 id="dream-title" className={stage === 'waking' && !reduced() ? 'is-crumbling' : ''}>Wake up.</h1>
            </div>
            <p className="card__why">
              You found <strong className="card__word">{letters.join('')}</strong> and took the key he kept trying to give away. {address} was never a page, only a dream.
            </p>
            {hint && <p className="card__hint">You were looking for the <a href={hint.path}>{hint.title}</a>.</p>}
            <details className="card__leave">
              <summary>Leave a note on the wall for the next guest</summary>
              <Notes compact room={400 + (seed % 100)} limit={2} />
            </details>
            <p className="card__lucid">{coarse ? 'Pull the cord hanging from the ceiling, or tap Wake up.' : 'Pull the cord hanging from the ceiling, or press Wake up.'}</p>
            <div className="card__actions">
              <button type="button" className="btn btn--go" onClick={wake} ref={wakeBtn}>Wake up</button>
              <a className="btn" href="/">Home</a>
            </div>
          </section>
        )}
        <p className="sr-only" role="status">{status}</p>
      </main>

      <div className="dream__tools">
        <SoundToggle key={stage === 'intro' ? 'before' : 'after'} />
        <button type="button" className="btn tool" aria-expanded={notesOpen} aria-controls="notes" onClick={() => setNotesOpen((o) => !o)}>
          Notes under the door
        </button>
      </div>
      <aside id="notes" className="dream__notes" hidden={!notesOpen} aria-label="Notes under the door">
        <Notes compact room={400 + (seed % 100)} />
      </aside>

      <div className="dream__lids" aria-hidden="true" />
    </div>
  );
}
