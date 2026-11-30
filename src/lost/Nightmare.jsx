import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DitherVeil from '../rb/DitherVeil';
import ParticleText from '../rb/ParticleText';
import PullCord from '../shared/PullCord';
import Notes from '../shared/Notes';
import { listNotes, sentence } from '../shared/registerStore';
import SoundToggle from './SoundToggle';
import Radio from './Radio';
import ChapterCard from './ChapterCard';
import Tuner from './Tuner';
import Maze from './Maze';
import { LANGS, pickLang } from './lang';
import Dissolve from './Dissolve';
import Tunnel from '../shared/Tunnel';
import { guess, seedOf, rng, shown, huntLetters } from '../lost';
import { LOCATIONS, LOBBY, STATIONS, WHISPERS, MISSING, chapterCard, LETTER_LINES, CH2, CH3, RELICS, relicHint, OTHER_DOORS, CAUGHT } from './script';
import { sfx, setOn, hush, playMusic, setStatic } from './sound';
import './nightmare.css';

const FIGURE = { w: 700, h: 1050 }; // figure.webp
const BASE_H = 1000; // the figure's drawn height before scaling
const REACH_SECONDS = 46; // seconds of darkness for it to walk the whole way in chapter 1
const SPEEDUP = 0.94; // each letter found makes it 6% quicker
const BATTERIES = 3;
const DRAIN_SECONDS = 28; // a full torch battery
const BELL_HINT_SECONDS = 35; // after this long in the lobby the bell starts to glint
const LOOK_ZOOM = 1.35; // rooms are shown larger than the screen, so you look around them
const LOOK_SPEED = 0.55; // screen widths per second

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hiding places in 0..1 room space: seeded, spread out, away from the figure's path down the middle.
function scatter(count, seed, portrait, avoid = []) {
  const rand = rng(seed);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 1500; tries++) {
    const x = 0.05 + rand() * 0.9;
    const y = portrait ? 0.32 + rand() * 0.34 : 0.22 + rand() * 0.56;
    if (Math.abs(x - 0.5) < 0.07) continue;
    if (!portrait && y > 0.6 && Math.abs(x - 0.5) > 0.14) continue; // the bottom corners sit under the goal panel and the radio
    const near = (s) => Math.hypot(s.x - x, (s.y - y) * (portrait ? 0.6 : 1.4)) < 0.14;
    if (spots.some(near) || avoid.some(near)) continue;
    spots.push({ x, y, tilt: Math.round((rand() - 0.5) * 30) });
  }
  while (spots.length < count) spots.push({ x: 0.15 + rand() * 0.7, y: 0.3 + rand() * 0.3, tilt: 0 });
  return spots;
}

function lostPath() {
  const { pathname, search } = window.location;
  const preview = /\/404(\.html)?$/.test(pathname) ? new URLSearchParams(search).get('lost') : null;
  return preview || pathname;
}

// Addresses this browser got lost at before (newest first), for the other doors on the corridor.
function readLost() {
  try { const a = JSON.parse(localStorage.getItem('room404-lost')); return Array.isArray(a) ? a : []; } catch { return []; }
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

const BatteryIcon = ({ size = 38 }) => (
  <svg viewBox="0 0 32 18" width={size} height={(size * 18) / 32} aria-hidden="true"><rect x="1" y="1" width="26" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="28" y="6" width="3" height="6" rx="1" fill="currentColor" /><rect x="4" y="4" width="20" height="10" rx="1" fill="currentColor" /></svg>
);
const BellIcon = () => (
  <svg viewBox="0 0 48 36" width="62" height="46" aria-hidden="true">
    <path d="M8 28a16 16 0 0 1 32 0z" fill="currentColor" opacity="0.92" />
    <rect x="4" y="28" width="40" height="4" rx="1.5" fill="currentColor" />
    <rect x="22" y="7" width="4" height="5" rx="1" fill="currentColor" />
    <circle cx="24" cy="6" r="3" fill="currentColor" />
    <path d="M15 22a10 10 0 0 1 7-8" stroke="#fff8e6" strokeWidth="1.6" fill="none" opacity="0.7" strokeLinecap="round" />
  </svg>
);
const RelicIcon = ({ n }) => (
  <svg viewBox="0 0 40 30" width="46" height="34" aria-hidden="true">
    {n === 1 && <><rect x="3" y="5" width="34" height="21" rx="2.5" fill="none" stroke="currentColor" strokeWidth="2" /><rect x="7" y="10" width="12" height="3" fill="currentColor" /><path d="M7 18h20" stroke="currentColor" strokeWidth="2" /></>}
    {n === 2 && <path d="M6 4h28v18l-4 3-4-3-4 3-4-3-4 3-4-3-4 3zM11 10h18M11 15h12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />}
    {n === 3 && <><path d="M4 6h15v19H4zM21 6h15v19H21z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M8 11h7M8 15h7M25 11h7M25 15h5" stroke="currentColor" strokeWidth="1.6" /></>}
  </svg>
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
  const batterySpots = useMemo(() => scatter(BATTERIES, seed + 7 + visits * 101, portrait), [seed, visits, portrait]);
  const relicSpots = useMemo(() => ({
    1: scatter(1, seed + 13, portrait, letterSpots)[0],
    2: scatter(1, seed + 17, portrait, batterySpots)[0],
    3: scatter(1, seed + 19, portrait, [{ x: 0.14, y: 0.42 }])[0], // clear of the lobby poster
  }), [seed, portrait, letterSpots, batterySpots]);
  // The lobby photo is cover-fitted and centred; place the desk props in its own pixels.
  const lobby = useMemo(() => {
    const k = Math.max(view.w / LOBBY.w, view.h / LOBBY.h);
    const ox = (view.w - LOBBY.w * k) / 2;
    const oy = (view.h - LOBBY.h * k) / 2;
    const X = (x) => ox + x * k;
    const Y = (y) => oy + y * k;
    const H = LOBBY.shadow.h * k;
    return {
      gate: { left: X(LOBBY.deskL), top: Y(LOBBY.gateTop), width: (LOBBY.deskR - LOBBY.deskL) * k, height: (LOBBY.deskTop - LOBBY.gateTop) * k },
      desk: Y(LOBBY.deskTop),
      bell: { x: X(LOBBY.bell.x), y: Y(LOBBY.bell.y), size: Math.max(34, 44 * k) },
      shadow: { left: X(LOBBY.shadow.x) - (H * FIGURE.w) / FIGURE.h / 2, top: Y(LOBBY.deskTop) - H * 0.6, width: (H * FIGURE.w) / FIGURE.h, height: H * 0.6, H },
    };
  }, [view]);
  const radius = Math.round(Math.min(150, Math.max(84, Math.min(view.w, view.h) * 0.16)));

  const [stage, setStage] = useState('intro'); // intro | card | play | twist | end | waking
  const [chapter, setChapter] = useState(1);
  const [gentle, setGentle] = useState(reduced);
  const [lights, setLights] = useState(false);
  const [found, setFound] = useState(() => new Set());
  const [charged, setCharged] = useState(() => new Set());
  const [relics, setRelics] = useState(() => new Set());
  const [memo, setMemo] = useState(null);
  const [goalOpen, setGoalOpen] = useState(() => !window.matchMedia('(pointer: coarse) and (max-width: 760px)').matches); // phones: a slim bar
  const [ending, setEnding] = useState(null); // take | stay
  const [dissolve, setDissolve] = useState(null);
  const [choiceShown, setChoiceShown] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [gone, setGone] = useState(false); // he has come apart
  const [bellGlint, setBellGlint] = useState(false);
  const [gestureHint, setGestureHint] = useState(false);
  const [lite, setLite] = useState(false);
  const [took, setTook] = useState(null);
  const [shared, setShared] = useState('');
  const liteRef = useRef(false);
  const [posters, setPosters] = useState(() => new Set()); // missing posters seen by torchlight
  const [posterOpen, setPosterOpen] = useState(null);
  const [lang, setLang] = useState(pickLang);
  const T = LANGS[lang];
  const [freq, setFreq] = useState(404); // the radio, in tenths: 404 is the porter's station
  const [travelTo, setTravelTo] = useState(null);
  const [radioOpen, setRadioOpen] = useState(true);
  const [zoomShown, setZoomShown] = useState(LOOK_ZOOM);
  const [batch, setBatch] = useState({ lines: [] });
  const [notesOpen, setNotesOpen] = useState(false);
  const [wall, setWall] = useState([]);
  const [flash, setFlash] = useState(false);
  const [status, setStatus] = useState('');
  const headline = useTuned('You’re dreaming.');
  const loc = LOCATIONS[chapter];

  const veil = useRef(null);
  const words3d = useRef(null);
  const cameraEl = useRef(null);
  const itemsEl = useRef(null);
  const figureEl = useRef(null);
  const shadowEl = useRef(null); // the still figure behind the lobby desk
  const nearEl = useRef(null);
  const edgeL = useRef(null);
  const edgeR = useRef(null);
  const goalEl = useRef(null);
  const wakeBtn = useRef(null);
  const torch = useRef({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, on: false });
  const fig = useRef({ d: 0, shown: 0, lit: false, step: 0, lurch: 0, lock: false, side: 0, sideAt: 0, x: 0 });
  const power = useRef({ level: 1, dead: false, fakeout: false });
  const cam = useRef({ tx: 0, ty: 0, z: LOOK_ZOOM, step: 0, left: false, right: false, fwd: false, back: false });
  const caughtN = useRef(0);
  const live = useRef({});
  live.current = { ...live.current, stage, chapter, found, charged, relics, lights, gentle, view, radius, ending, relicSpots, posters, letterSpots, batterySpots };
  const typed = useRef('');

  // cut: drop lines still waiting (the current one still finishes), for moments that change the story.
  const say = (lines, cut = false) => setBatch({ lines: Array.isArray(lines) ? lines : [lines], cut });

  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Notes earlier guests left in the guest register, scrawled on the walls (torchlight only).
  useEffect(() => {
    listNotes(4).then((r) => setWall(r.notes.slice(0, 4))).catch(() => {});
  }, []);
  const doors = useMemo(() => {
    const seen = readLost().filter((a) => a !== address);
    return [...new Set([...seen, ...OTHER_DOORS])].slice(0, 3).map((a, i) => ({ n: 401 + i, a }));
  }, [address]);
  const wallSpots = useMemo(() => scatter(wall.length, seed + 31, portrait, [...letterSpots, ...batterySpots]), [wall.length, seed, portrait, letterSpots, batterySpots]);
  // The missing poster: on a wall away from everything else (in the lobby, beside the desk).
  const posterSpot = useMemo(() => (chapter === 3
    ? { x: 0.14, y: 0.42, tilt: -4 }
    : scatter(1, seed + 53 + chapter, portrait, [...letterSpots, ...batterySpots, ...wallSpots, relicSpots[chapter]])[0]), [chapter, seed, portrait, letterSpots, batterySpots, wallSpots, relicSpots]);
  const doorSpots = useMemo(() => scatter(3, seed + 41, portrait, [...letterSpots, ...wallSpots, relicSpots[1], posterSpot]), [seed, portrait, letterSpots, wallSpots, relicSpots, posterSpot]);

  // Room space <-> screen space through the camera (look, step, walk).
  const origin = () => {
    const v = live.current.view;
    const L = LOCATIONS[live.current.chapter];
    return { ox: L.vanish.x * v.w, oy: L.vanish.y * v.h };
  };
  const toScreen = (lx, ly) => {
    const c = cam.current;
    const { ox, oy } = origin();
    return { x: ox + (lx - ox) * c.z + c.tx, y: oy + (ly - oy) * c.z + c.ty };
  };
  const toRoom = (sx, sy) => {
    const c = cam.current;
    const { ox, oy } = origin();
    return { x: ox + (sx - c.tx - ox) / c.z, y: oy + (sy - c.ty - oy) / c.z };
  };

  // The torch: the pointer (a finger only while it touches), or the arrow keys.
  const setTorch = useCallback((x, y, on) => {
    const t = torch.current;
    t.x = x;
    t.y = y;
    t.on = on;
    // Move the light now, not on the next frame, so it sits exactly under the pointer.
    if (!live.current.lights && t.lit) { const p = toRoom(x, y); veil.current?.point(p.x, p.y, on); }
  }, []);

  useEffect(() => {
    // Phones: one finger is the torch; two fingers drag to look around and pinch to step;
    // a drag that starts at the very edge of the screen looks around too.
    const touches = new Map();
    let pan = null; // { x, d } for two fingers, or { x, edge: true } for an edge swipe
    const span = () => { const [a, b] = [...touches.values()]; return { x: (a.x + b.x) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) }; };
    const look = (dx, dd = 0) => {
      const c = cam.current;
      c.tx += dx;
      c.step = Math.max(0, Math.min(1, c.step + dd / 260));
    };
    const move = (e) => {
      if (e.pointerType === 'touch' && touches.has(e.pointerId)) {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pan && touches.size >= 2) { const m = span(); if (live.current.stage === 'play') look(m.x - pan.x, m.d - pan.d); pan = m; return; }
        if (pan?.edge) { look(e.clientX - pan.x); pan.x = e.clientX; return; }
      }
      setTorch(e.clientX, e.clientY, e.pointerType === 'mouse' || e.buttons > 0);
    };
    const down = (e) => {
      if (e.pointerType === 'touch') {
        touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (touches.size >= 2) { if (touches.size === 2) pan = span(); setTorch(torch.current.x, torch.current.y, false); return; }
        if (live.current.stage === 'play' && (e.clientX < 24 || e.clientX > window.innerWidth - 24)) { pan = { x: e.clientX, edge: true }; return; }
      }
      setTorch(e.clientX, e.clientY, true);
    };
    const up = (e) => {
      touches.delete(e.pointerId);
      if (touches.size >= 2) pan = span(); // a finger lifted from three: re-pair without a jump
      else if (!pan?.edge) pan = null;
      if (!touches.size) pan = null;
      if (e.pointerType !== 'mouse') { setTorch(e.clientX, e.clientY, false); torch.current.offAt = performance.now(); }
    };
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

  const openCard = useCallback((n) => {
    live.current.chapter = n;
    live.current.stage = 'card';
    setChapter(n);
    setStage('card');
    setBatch({ lines: [] });
    const c = cam.current;
    c.tx = 0; c.ty = 0; c.step = 0;
    c.left = c.right = c.fwd = c.back = false; // a held button may have unmounted mid-press
    setFreq(404); // each place starts on the station
    setPosterOpen(null);
    setMemo(null);
    setStatus(`Chapter ${n} of 3: ${LOCATIONS[n].title}. ${LOCATIONS[n].place}.`);
  }, []);

  // Before each chapter you tune the radio to his frequency.
  const openTune = useCallback((n) => {
    if (live.current.lights) { openCard(n); return; }
    live.current.chapter = n;
    live.current.stage = 'tune';
    setChapter(n);
    setStage('tune');
    setBatch({ lines: [] });
    setPosterOpen(null);
    setMemo(null);
  }, [openCard]);

  // Between places you fall through a tunnel; the next tuning opens underneath it.
  const travel = useCallback((n) => {
    if (reduced()) { openTune(n); return; }
    live.current.stage = 'travel';
    setStage('travel');
    setTravelTo(n);
    setTimeout(() => { if (live.current.stage === 'travel') openTune(n); }, 1900);
  }, [openTune]);

  const playChapter = useCallback(() => {
    const n = live.current.chapter;
    const g = fig.current;
    if (n === 1) {
      g.d = visits >= 2 ? 0.28 : visits === 1 ? 0.16 : 0;
    } else if (n === 2) {
      power.current = { level: 1, dead: false, fakeout: false };
      g.d = 0.1;
    } else {
      // The halls down to the lobby first: a maze with him in it.
      if (!live.current.mazeDone) { live.current.stage = 'maze'; setStage('maze'); return; }
      g.d = 0.08;
      // Still looking after a while: the bell starts to glint, and the porter says so.
      setTimeout(() => { if (live.current.stage === 'play' && live.current.chapter === 3) { setBellGlint(true); say(CH3.hint); } }, BELL_HINT_SECONDS * 1000);
    }
    g.shown = g.d;
    live.current.stage = 'play';
    setStage('play');
    // The porter says roughly where this place's story object is.
    const spot = live.current.relicSpots?.[n];
    if (spot && !live.current.relics.has(n) && !live.current.lights) setTimeout(() => { if (live.current.stage === 'play') say(relicHint(n, spot.x, spot.y)); }, 2500);
    setTimeout(() => goalEl.current?.focus({ preventScroll: true }), 50);
    // Phones, first time only: how the fingers work.
    try {
      if (coarse && !localStorage.getItem('room404-gestures')) {
        localStorage.setItem('room404-gestures', '1');
        setGestureHint(true);
        setTimeout(() => setGestureHint(false), 6000);
      }
    } catch { /* fine */ }
  }, [visits, coarse]);

  // The bell rings: he opens the gate behind the desk, comes apart into embers in front of
  // it, and you choose.
  const twist = useCallback(() => {
    if (live.current.stage !== 'play') return;
    live.current.stage = 'twist';
    setStage('twist');
    Object.assign(cam.current, { left: false, right: false, fwd: false, back: false });
    setFreq(404);
    setPosterOpen(null);
    setMemo(null);
    sfx.bell();
    navigator.vibrate?.([30, 60, 30]);
    say([...CH3.twist, ...(live.current.relics.size === 3 ? CH3.secret : []), CH3.choice], true);
    setStatus('You rang the bell. He opens the gate behind the desk.');
    const quick = reduced();
    setTimeout(() => { setGateOpen(true); sfx.door(); }, quick ? 0 : 1200);
    setTimeout(() => {
      const el = live.current.chapter === 3 ? shadowEl.current : figureEl.current;
      const r = el?.getBoundingClientRect();
      const clip = live.current.chapter === 3 ? shadowEl.current?.parentElement?.getBoundingClientRect().bottom : undefined;
      if (!quick && r && r.width > 0) setDissolve({ left: r.left, top: r.top, width: r.width, height: r.height, el, clip });
      setGone(true);
    }, quick ? 0 : 3200);
    setTimeout(() => {
      setChoiceShown(true);
      setStatus('The gate is open. Walk through the gate and wake up, or stay behind the desk.');
    }, quick ? 0 : 6100); // after he has fully come apart
  }, []);

  const endWith = (how) => {
    if (live.current.stage !== 'twist') return;
    sfx.pickup();
    live.current.ending = how;
    // Your time, from Start to the choice; the best one is kept in this browser.
    const took = Math.round((performance.now() - (live.current.startedAt || performance.now())) / 1000);
    setTook(took);
    try { const best = Number(localStorage.getItem('room404-best')) || 0; if (!live.current.skipped && (!best || took < best)) localStorage.setItem('room404-best', String(took)); } catch { /* fine */ }
    setEnding(how);
    live.current.stage = 'end';
    setStage('end');
    say(how === 'take' ? CH3.end : CH3.stay, true);
  };
  const walkThrough = () => endWith('take');
  const share = async () => {
    const text = live.current.ending === 'stay' ? 'I stayed behind the desk in Room 404 and became the night porter.' : 'I rang the bell and walked through the gate of Room 404.';
    const url = `${window.location.origin}/ghost`;
    try {
      if (navigator.share) await navigator.share({ title: 'Room 404', text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); setShared('Copied. Paste it anywhere.'); }
    } catch (err) { if (err?.name !== 'AbortError') setShared(`${text} ${url}`); } // no share sheet or clipboard: show it to copy by hand
  };
  const stay = () => endWith('stay');

  // You can only take what your light shows.
  const inLight = (el) => {
    const { lights: l, radius: r, chapter: ch } = live.current;
    if (l) return true;
    const t = torch.current;
    if (!el || (!t.on && performance.now() - (t.offAt || 0) > 400)) return false; // a tap lifts the finger just before its click
    if (ch === 2 && (power.current.dead || power.current.level <= 0)) return false;
    const b = el.getBoundingClientRect();
    return Math.hypot(t.x - (b.left + b.width / 2), t.y - (b.top + b.height / 2)) <= r * (ch === 2 ? 0.45 + 0.55 * power.current.level : 1) + 10;
  };

  const pickLetter = useCallback((i, el) => {
    const { stage: st, chapter: ch, found: f } = live.current;
    if (st !== 'play' || ch !== 1 || f.has(i) || !inLight(el)) return;
    const next = new Set(f);
    next.add(i);
    live.current.found = next;
    setFound(next);
    sfx.pickup();
    setStatus(`Found ${letters[i].toUpperCase()}. ${next.size} of ${letters.length}.`);
    if (next.size === letters.length) {
      say(LETTER_LINES[LETTER_LINES.length - 1]);
      setTimeout(() => { if (live.current.stage === 'play' && live.current.chapter === 1) travel(2); }, 2400);
    } else say(LETTER_LINES[(next.size - 1) % (LETTER_LINES.length - 1)]);
  }, [letters, travel]);

  const pickBattery = useCallback((i, el) => {
    const { stage: st, chapter: ch, charged: c } = live.current;
    if (st !== 'play' || ch !== 2 || c.has(i) || !inLight(el)) return;
    const next = new Set(c);
    next.add(i);
    live.current.charged = next;
    setCharged(next);
    sfx.pickup();
    power.current.level = Math.min(1, power.current.level + 0.6);
    setStatus(`Battery ${next.size} of ${BATTERIES}.`);
    if (next.size === BATTERIES) {
      say(CH2.done);
      setTimeout(() => { if (live.current.stage === 'play' && live.current.chapter === 2) travel(3); }, 2600);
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
  }, [travel]);

  const ringBell = useCallback((el) => {
    const { stage: st, chapter: ch } = live.current;
    if (st !== 'play' || ch !== 3 || !inLight(el)) return;
    twist();
  }, [twist]);

  const openPoster = useCallback((el) => {
    const { stage: st, chapter: ch } = live.current;
    if (st !== 'play' || !inLight(el)) return;
    sfx.pickup();
    const next = new Set(live.current.posters); next.add(ch);
    live.current.posters = next;
    setPosters(next);
    setPosterOpen(MISSING[ch]);
  }, []);

  const pickRelic = useCallback((n, el) => {
    const { stage: st, chapter: ch, relics: rs } = live.current;
    if (st !== 'play' || ch !== n || rs.has(n) || !inLight(el)) return;
    const next = new Set(rs);
    next.add(n);
    live.current.relics = next;
    setRelics(next);
    sfx.pickup();
    setMemo(RELICS[n]);
    setStatus(`${RELICS[n].name}: ${RELICS[n].text}`);
  }, []);

  // Caught: a lunge, a flash and a sting in under a second, then straight back in.
  const caught = useCallback(() => {
    const g = fig.current;
    if (g.lock) return;
    g.lock = true;
    const scare = !live.current.gentle && !reduced();
    const el = figureEl.current;
    const v = live.current.view;
    navigator.vibrate?.(scare ? [80, 40, 160] : 60);
    if (scare && el) {
      const room = toRoom(v.w / 2, -v.h * 0.4);
      const s = (v.h * 2.4) / BASE_H / cam.current.z;
      el.style.transition = 'transform 130ms cubic-bezier(0.55, 0, 0.9, 0.3)';
      el.style.transform = `translate(${room.x - ((FIGURE.w / FIGURE.h) * BASE_H * s) / 2}px, ${room.y}px) scale(${s})`;
      sfx.sting();
      setTimeout(() => setFlash(true), 110);
    }
    setTimeout(() => {
      setFlash(false);
      if (el) el.style.transition = '';
      g.d = 0.12;
      g.shown = g.d;
      // Never strand anyone in the dark: waking with a jolt refills the torch.
      if (live.current.chapter === 2) { power.current.level = Math.max(power.current.level, 0.7); power.current.dead = false; }
      g.lock = false;
      say(CAUGHT[caughtN.current++ % CAUGHT.length]);
      setStatus('It reached you. You jolted awake; it is back where it started.');
    }, scare ? 520 : 200);
  }, []);

  // One loop for the camera, the torch, the figure and the battery.
  useEffect(() => {
    let raf;
    let last = performance.now();
    let zoomSeen = LOOK_ZOOM;
    // Lite mode: if frames run slow for about two seconds of play, render the room at one device pixel.
    let slow = 0;
    const tick = (now) => {
      const raw = now - last;
      const dt = Math.min(0.05, raw / 1000);
      last = now;
      if (!liteRef.current && live.current.stage === 'play' && !document.hidden) {
        slow = raw > 34 && raw < 500 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 60) { liteRef.current = true; setLite(true); }
      }
      const { stage: st, chapter: ch, found: f, lights: l, view: v, radius: r } = live.current;
      const L = LOCATIONS[ch];
      const g = fig.current;
      const pw = power.current;
      const c = cam.current;
      const playing = st === 'play' && !g.lock;
      const tr = torch.current;

      // Camera: look left/right (screen edges, A/D, buttons), step in/out (W/S, buttons).
      if (playing) {
        const edge = !coarse && tr.on ? (tr.x < v.w * 0.08 ? 1 : tr.x > v.w * 0.92 ? -1 : 0) : 0;
        const dir = (c.left ? 1 : 0) - (c.right ? 1 : 0) + edge;
        c.tx += dir * LOOK_SPEED * v.w * dt;
        c.step = Math.max(0, Math.min(1, c.step + ((c.fwd ? 1 : 0) - (c.back ? 1 : 0)) * dt * 0.9));
      }
      c.z = LOOK_ZOOM * (1 + c.step * 0.5);
      const ox = L.vanish.x * v.w;
      const oy = L.vanish.y * v.h;
      // Never show past the photo's edges.
      c.tx = Math.max((v.w - ox) * (1 - c.z), Math.min(ox * (c.z - 1), c.tx));
      c.ty = Math.max((v.h - oy) * (1 - c.z), Math.min(oy * (c.z - 1), c.ty));
      if (cameraEl.current) {
        cameraEl.current.style.transformOrigin = `${ox}px ${oy}px`;
        cameraEl.current.style.transform = `translate(${c.tx}px, ${c.ty}px) scale(${c.z})`;
      }
      if (Math.abs(c.z - zoomSeen) > 0.08) { zoomSeen = c.z; setZoomShown(c.z); }

      // Torch power (chapter 2): drains, flickers when low, dead at zero.
      let reach = r;
      if (ch === 2 && st === 'play' && !l) {
        pw.level = Math.max(0, pw.level - dt / DRAIN_SECONDS);
        const flick = pw.level < 0.25 && Math.random() < (0.25 - pw.level) * 1.2;
        reach = pw.dead || pw.level <= 0 || flick ? 0 : r * (0.45 + 0.55 * pw.level);
      }
      const lightOn = tr.on && reach > 0 && st !== 'card';
      tr.lit = lightOn;
      const room = toRoom(tr.x, tr.y);
      if (itemsEl.current) {
        itemsEl.current.style.setProperty('--tx', `${room.x}px`);
        itemsEl.current.style.setProperty('--ty', `${room.y}px`);
        itemsEl.current.style.setProperty('--r', `${lightOn ? reach / c.z : 0}px`);
      }
      if (!l) veil.current?.point(room.x, room.y, lightOn); // the start screen too: the torch is the first thing you try

      // The figure, in room space.
      if (ch === 3 && now > g.sideAt) { g.sideAt = now + 2200 + Math.random() * 1800; g.side = (Math.random() - 0.5) * 0.22; }
      g.x += ((ch === 3 ? g.side * v.w * 0.5 : 0) - g.x) * Math.min(1, dt * 1.6);
      const t = Math.pow(g.shown, 1.35);
      const H = (v.h * (0.1 + 1.5 * t)) / LOOK_ZOOM; // the camera zoom already makes him bigger
      const W = (H * FIGURE.w) / FIGURE.h;
      const feet = L.floor * v.h + (v.h * 1.25 - L.floor * v.h) * t;
      const cx = ox + g.x;
      const chest = toScreen(cx, feet - H * 0.62);
      const visible = !l && st !== 'intro' && st !== 'card' && ch !== 3; // in the lobby he stands still behind the desk
      const lit = playing && visible && lightOn && Math.hypot(tr.x - chest.x, tr.y - chest.y) < reach + W * 0.22 * c.z;
      if (lit && !g.lit) sfx.breath();
      g.lit = lit;

      if (playing && visible) {
        if (!lit && !l) {
          // In the lobby he is a little quicker: he knows you are after the bell.
          g.d = Math.min(1, g.d + dt / (REACH_SECONDS * (ch === 3 ? 0.85 : Math.pow(SPEEDUP, f.size))));
        }
        if (!lit && !l) {
          g.step += dt;
          if (g.step > 1.1 - 0.75 * g.d) { g.step = 0; sfx.step(g.d); }
        }
        if (g.d >= 1) caught();
      }
      // After the bell: he turns and walks back to the desk to open the gate.
      const goingBack = st === 'twist' && !g.lock;
      if (goingBack) g.d = Math.max(0.04, g.d - dt * 0.3);

      // Motion: far away it walks (smooth, with a step bob and sway); unseen and nearer it
      // lurches in stop-motion jumps; in the light it freezes and trembles.
      if (lit) {
        // frozen in the light
      } else if (goingBack) {
        g.shown += (g.d - g.shown) * Math.min(1, dt * 3);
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
        const moving = (!lit && playing) || goingBack;
        const bob = moving && (g.d < 0.4 || goingBack) ? Math.abs(Math.sin(now / 260)) * H * 0.012 : 0;
        const sway = moving && !reduced() ? Math.sin(now / 520) * 1.2 : 0;
        const tremble = lit ? (Math.random() - 0.5) * 1.6 : 0;
        el.style.transform = `translate(${cx - W / 2 + tremble}px, ${feet - H - bob}px) rotate(${sway}deg) scale(${H / BASE_H})`;
        el.classList.toggle('is-lit', lit);
      }
      // Something you still need is off-screen: a green arrow glows at that edge.
      if (edgeL.current && edgeR.current) {
        let left = false;
        let right = false;
        if (playing && (ch === 1 || ch === 2)) {
          const spots = ch === 1 ? live.current.letterSpots : live.current.batterySpots;
          const got = ch === 1 ? f : live.current.charged;
          spots?.forEach((sp, i) => {
            if (got.has(i)) return;
            const x = toScreen(sp.x * v.w, sp.y * v.h).x;
            if (x < 8) left = true;
            if (x > v.w - 8) right = true;
          });
        }
        edgeL.current.classList.toggle('is-on', left);
        edgeR.current.classList.toggle('is-on', right);
      }
      if (nearEl.current) nearEl.current.style.opacity = playing && !l ? Math.max(0, (g.d - 0.35) * 1.5).toFixed(3) : '0';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [caught, twist, coarse]);

  const start = (withSound) => {
    live.current.startedAt = performance.now();
    setOn(withSound);
    try {
      localStorage.setItem('room404-visits', String(visits + 1));
      localStorage.setItem('room404-lost', JSON.stringify([address, ...readLost().filter((a) => a !== address)].slice(0, 6)));
    } catch { /* fine */ }
    openTune(1);
  };

  // Keyboard: arrows move the torch, Enter picks up; A/D look, W/S step. Typing "wake" is a secret.
  useEffect(() => {
    const moveKeys = { a: 'left', d: 'right', w: 'fwd', s: 'back' };
    const onKey = (e) => {
      if (e.key === 'Escape') { setPosterOpen(null); setMemo(null); }
      if (e.target.closest?.('input, select, textarea, summary')) return;
      const { stage: st, lights: l, view: v, radius: r } = live.current;
      const k = e.key.toLowerCase();
      if (e.key.length === 1) {
        typed.current = (typed.current + k).slice(-4);
        if (typed.current === 'wake' && st === 'play') { twist(); return; }
      }
      if (st !== 'play') return;
      if (k === '[' || k === ']') { setFreq((f) => Math.max(380, Math.min(420, f + (k === ']' ? 1 : -1)))); return; }
      if (moveKeys[k]) { cam.current[moveKeys[k]] = true; return; }
      if (l) return;
      const stepPx = Math.min(v.w, v.h) * 0.05;
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const t = torch.current;
      const inReach = inLight; // the same rule as a click
      if (dirs[e.key]) {
        e.preventDefault();
        // Moving the torch takes focus back from any button, so Enter picks up again.
        if (e.target.closest?.('a, button, input, select, textarea, summary')) goalEl.current?.focus({ preventScroll: true });
        const [dx, dy] = dirs[e.key];
        setTorch(Math.max(0, Math.min(v.w, t.x + dx * stepPx)), Math.max(0, Math.min(v.h, t.y + dy * stepPx)), true);
        if ([...document.querySelectorAll('.items button:not(:disabled)')].some(inReach)) setStatus('Something is in your light. Press Enter to pick it up.');
      } else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('a, button, input, select, textarea, summary')) {
        const b = [...document.querySelectorAll('.items button:not(:disabled):not(.is-read)')].find(inReach);
        if (b && t.on) { e.preventDefault(); b.click(); }
      }
    };
    const onUp = (e) => { const k = moveKeys[e.key.toLowerCase()]; if (k) cam.current[k] = false; };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onUp); };
  }, [twist, setTorch]);

  useEffect(() => { if (stage === 'end') setTimeout(() => wakeBtn.current?.focus(), 400); }, [stage]);
  // Carrier drift: now and then the station slides off 40.4 and static creeps in until
  // you nudge the radio back (the buttons on the radio, or [ and ]).
  useEffect(() => {
    if (stage !== 'play' || lights) return undefined;
    let drift = null;
    const wander = setInterval(() => {
      if (drift || Math.random() < 0.5) return;
      const dir = Math.random() < 0.5 ? -1 : 1;
      let steps = 2 + Math.floor(Math.random() * 3);
      drift = setInterval(() => {
        setFreq((f) => f + dir);
        if (--steps <= 0) { clearInterval(drift); drift = null; }
      }, 1400);
    }, 22000);
    return () => { clearInterval(wander); if (drift) clearInterval(drift); };
  }, [stage, lights]);
  useEffect(() => { if (stage !== 'tune') setStatic(stage === 'play' || stage === 'twist' ? Math.min(1, Math.abs(freq - 404) / 4) : 0); }, [freq, stage]);

  // Each place has its own music; it fades away as you wake.
  useEffect(() => {
    if (stage === 'intro') return;
    playMusic(stage === 'waking' ? null : `/music/${['corridor', 'stairwell', 'lobby'][chapter - 1]}.m4a`);
  }, [stage, chapter]);
  useEffect(() => { const h = document.getElementById('way-out'); if (h) h.scrollTop = 0; }, [stage, chapter]);

  const wake = useCallback(() => {
    if (live.current.stage === 'waking') return;
    live.current.stage = 'waking';
    setStage('waking');
    hush();
    sfx.alarm();
    try {
      sessionStorage.setItem('room404-woke', address);
      localStorage.setItem('room404-ending', live.current.ending || 'take');
      localStorage.setItem('room404-relics', String(live.current.relics.size));
      const prev = JSON.parse(localStorage.getItem('room404-endings') || '[]');
      const got = new Set(Array.isArray(prev) ? prev : []);
      got.add(live.current.ending === 'stay' ? 'stayed' : 'woke');
      if (live.current.relics.size === 3) got.add('confession');
      localStorage.setItem('room404-endings', JSON.stringify([...got]));
      // When each ending was first found, for the stamps on the home page.
      const when = JSON.parse(localStorage.getItem('room404-ending-dates') || '{}') || {};
      for (const id of got) if (!when[id]) when[id] = new Date().toISOString();
      localStorage.setItem('room404-ending-dates', JSON.stringify(when));
    } catch { /* fine */ }
    const home = '/?woke=1';
    if (reduced()) { setTimeout(() => window.location.assign(home), 350); return; }
    const v = live.current.view;
    const p = toRoom(v.w / 2, v.h * 0.12);
    veil.current?.burst(p.x, p.y);
    setTimeout(() => words3d.current?.burst(), 120);
    setTimeout(() => window.location.assign(home), 2800);
  }, [address]);


  // Back only goes back to a page on this site; from a fresh tab or another site it goes home.
  const goBack = () => {
    let fromHere = false;
    try { fromHere = new URL(document.referrer).origin === window.location.origin; } catch { /* no referrer */ }
    if (fromHere && window.history.length > 1) window.history.back();
    else window.location.assign('/');
  };
  const playing = stage === 'play';
  const brightness = lights || stage === 'end' || stage === 'waking' ? 0.22 : stage === 'intro' ? 0.02 : loc.bright;
  const endTitle = ending === 'stay' ? 'On air.' : 'Wake up.';
  const endAction = ending === 'stay' ? 'Go on air' : 'Wake up';
  const cardLines = useMemo(() => chapterCard(chapter, visits + 1, address), [chapter, visits, address]);

  return (
    <div className={`dream is-${stage} is-ch${chapter} ${lights ? 'is-lights' : ''} ${gone ? 'is-gone' : ''}`}>
      <a className="skip" href="#way-out">Skip to the way out</a>

      {/* The camera: everything in the room moves together when you look or step. */}
      <div className="camera" ref={cameraEl}>
        <div className="dream__scene" aria-hidden="true">
          <DitherVeil
            key={`${loc.src}${lite ? '-lite' : ''}`}
            maxDpr={lite ? 1 : undefined}
            src={loc.src}
            apiRef={veil}
            fit="cover"
            pattern="bayer"
            pixelSize={2}
            levels={2}
            inkColor="#12090c"
            paperColor="#f1e6d6"
            contrast={1.1}
            brightness={brightness}
            revealRadius={lights ? 0 : Math.round(radius / zoomShown)}
            softness={0.75}
            linger={0.12}
            follow={0}
            clickBurst={false}
            className="dream__veil"
          />
          {chapter === 3 && stage !== 'card' && stage !== 'travel' && stage !== 'tune' && (
            <>
              {/* The brass lift gate behind the front desk, morning behind it; the bell opens it. */}
              <div className={`gate ${gateOpen ? 'is-open' : ''}`} style={lobby.gate}>
                <span className="gate__light" />
                <span className="gate__lattice" />
              </div>
              {/* He stands still between the gate and the desk; the desk hides him below the waist. */}
              {!lights && (
                <div className="desk-shadow" style={{ left: lobby.shadow.left, top: lobby.shadow.top, width: lobby.shadow.width, height: lobby.shadow.height }}>
                  <img ref={shadowEl} src="/img/figure.webp" alt="" draggable="false" style={{ height: lobby.shadow.H }} />
                </div>
              )}
              <div className={`gate-spill ${gateOpen ? 'is-open' : ''}`} style={{ left: lobby.gate.left - lobby.gate.width * 0.2, top: lobby.desk, width: lobby.gate.width * 1.4, height: view.h - lobby.desk }} />
            </>
          )}
          {chapter === 3 && playing && bellGlint && !lights && <span className="glint glint--bell" style={{ left: lobby.bell.x, top: lobby.bell.y - 10 }} />}
          <img ref={figureEl} className="figure" src="/img/figure.webp" alt="" draggable="false" style={{ height: BASE_H }} />
          {playing && !lights && relicSpots[chapter] && !relics.has(chapter) && (
            <span className="glint" style={{ left: `${relicSpots[chapter].x * 100}%`, top: `${relicSpots[chapter].y * 100}%` }} />
          )}
          {chapter === 1 && playing && !lights && letterSpots.map((sp, i) => !found.has(i) && (
            // Every 10 seconds each hidden letter gives itself away with a brief glow.
            <span key={`g${i}`} className="glint glint--letter" style={{ left: `${sp.x * 100}%`, top: `${sp.y * 100}%`, '--d': `${(i * 10) / letterSpots.length}s` }} />
          ))}
          {chapter === 2 && playing && !lights && (
            <div className="beacons">
              {batterySpots.map((s, i) => !charged.has(i) && <span key={i} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--d': `${i * 0.8}s` }} />)}
            </div>
          )}
        </div>

        {/* Letters, batteries, story objects and other guests' notes only show inside your torchlight. */}
        <div ref={itemsEl} className={`items ${playing ? '' : 'is-hidden'}`} aria-hidden={!lights}>
          {chapter === 1 && wall.map((n, i) => wallSpots[i] && (
            <p key={`w${n.id}`} className="scrawl" style={{ left: `${wallSpots[i].x * 100}%`, top: `${wallSpots[i].y * 100}%`, '--tilt': `${wallSpots[i].tilt / 2}deg` }}>
              {sentence(n)}
            </p>
          ))}
          {MISSING[chapter] && posterSpot && (
            <button type="button" className={`poster-note ${posters.has(chapter) ? 'is-read' : ''}`}
              style={{ left: `${posterSpot.x * 100}%`, top: `${posterSpot.y * 100}%`, '--tilt': `${posterSpot.tilt / 2}deg` }}
              tabIndex={lights && playing ? 0 : -1} aria-label={`A missing poster: ${MISSING[chapter].name}`}
              onClick={(e) => openPoster(e.currentTarget)} disabled={!playing}>
              <span aria-hidden="true">Missing</span>
            </button>
          )}
          {chapter === 1 && doors.map((d, i) => doorSpots[i] && (
            <p key={`d${d.n}`} className="plaque" style={{ left: `${doorSpots[i].x * 100}%`, top: `${doorSpots[i].y * 100}%` }}>
              <span className="plaque__n">{d.n}</span><span className="plaque__a">{d.a}</span>
            </p>
          ))}
          {chapter === 1 && letterSpots.map((s, i) => (
            <button key={`l${i}`} type="button" className={`letter ${found.has(i) ? 'is-found' : ''}`}
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--tilt': `${s.tilt}deg` }}
              tabIndex={lights && playing && !found.has(i) ? 0 : -1}
              aria-label={`Letter ${letters[i].toUpperCase()}`} onClick={(e) => pickLetter(i, e.currentTarget)}
              disabled={found.has(i) || !playing}>
              {letters[i]}
            </button>
          ))}
          {chapter === 2 && batterySpots.map((s, i) => (
            <button key={`b${i}`} type="button" className={`battery ${charged.has(i) ? 'is-found' : ''}`}
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--tilt': `${s.tilt}deg` }}
              tabIndex={lights && playing && !charged.has(i) ? 0 : -1}
              aria-label="Spare battery" onClick={(e) => pickBattery(i, e.currentTarget)} disabled={charged.has(i) || !playing}>
              <BatteryIcon size={52} />
            </button>
          ))}
          {chapter === 3 && (
            <button type="button" className="bell" style={{ left: lobby.bell.x, top: lobby.bell.y, '--size': `${lobby.bell.size}px` }}
              tabIndex={lights && playing ? 0 : -1} aria-label="Reception bell: ring it" onClick={(e) => ringBell(e.currentTarget)} disabled={!playing}>
              <BellIcon />
            </button>
          )}
          {relicSpots[chapter] && (
            <button type="button" className={`relic ${relics.has(chapter) ? 'is-found' : ''}`}
              style={{ left: `${relicSpots[chapter].x * 100}%`, top: `${relicSpots[chapter].y * 100}%`, '--tilt': `${relicSpots[chapter].tilt}deg` }}
              tabIndex={lights && playing && !relics.has(chapter) ? 0 : -1}
              aria-label={RELICS[chapter].name} onClick={(e) => pickRelic(chapter, e.currentTarget)} disabled={relics.has(chapter) || !playing}>
              <RelicIcon n={chapter} />
            </button>
          )}
        </div>
      </div>

      <div ref={nearEl} className="dream__near" aria-hidden="true" />
      <span ref={edgeL} className="edge edge--left" aria-hidden="true">‹</span>
      <span ref={edgeR} className="edge edge--right" aria-hidden="true">›</span>
      <div className={`dream__flash ${flash ? 'is-on' : ''}`} aria-hidden="true" />

      {dissolve && <Dissolve img={dissolve.el} rect={dissolve} clip={dissolve.clip} onDone={() => setDissolve(null)} />}
      {stage === 'twist' && choiceShown && (
        <section className="choice" aria-labelledby="choice-title">
          <h2 id="choice-title" className="sr-only">Choose an ending</h2>
          <button type="button" className="choice__go" onClick={walkThrough} autoFocus>
            <strong>Walk through the gate</strong><span>Wake up at home. He can rest.</span>
          </button>
          <button type="button" className="choice__go choice__go--stay" onClick={stay}>
            <strong>Stay behind the desk</strong><span>Become the next night porter on 40.4.</span>
          </button>
        </section>
      )}
      {travelTo && <Tunnel key={travelTo} tint={travelTo === 3 ? 'red' : 'green'} duration={2600} onDone={() => setTravelTo(null)} />}
      {stage === 'waking' && !reduced() && <Tunnel tint="bone" duration={2500} delay={350} />}

      <a className="exit" href="/" aria-label={T.exitLabel} lang={lang}>{T.exit}</a>

      {gestureHint && playing && (
        <p className="gestures" role="status" onClick={() => setGestureHint(false)}>
          <span>One finger is your torch.</span><span>Two fingers drag to look around, pinch to step.</span>
        </p>
      )}

      {posterOpen && (
        <section className="poster" role="dialog" aria-modal="true" aria-labelledby="poster-title">
          <p className="poster__head" id="poster-title">Missing</p>
          <img src={posterOpen.src} alt={`Photo of ${posterOpen.name}`} width="360" height="480" />
          <p className="poster__name">{posterOpen.name}</p>
          <p className="poster__seen">Last seen looking for /404 at 23:47. If found, ring the bell.</p>
          <button type="button" className="btn" onClick={() => setPosterOpen(null)} autoFocus>Pin it back</button>
        </section>
      )}

      {memo && (
        <section className="memo" role="dialog" aria-modal="true" aria-labelledby="memo-title">
          <p className="memo__found">Found</p>
          <h2 id="memo-title">{memo.name}</h2>
          <p>{memo.text}</p>
          <button type="button" className="btn" onClick={() => setMemo(null)} autoFocus>Keep it</button>
        </section>
      )}

      {stage === 'end' && (
        <div className="dream__cord">
          <PullCord onPull={wake} label={ending === 'stay' ? 'Pull the light cord to go on air' : 'Pull the light cord to wake up'} />
        </div>
      )}

      {stage === 'maze' && <Maze seed={seed} gentle={gentle} onSkip={() => { live.current.skipped = true; }} onDone={() => { if (live.current.mazeDone) return; live.current.mazeDone = true; playChapter(); }} />}
      {stage === 'tune' && <Tuner key={chapter} station={STATIONS[chapter]} whisper={WHISPERS[chapter]} onDone={() => openCard(chapter)} />}
      {stage === 'card' && (
        <ChapterCard key={chapter} n={chapter} title={loc.title} place={loc.place} lines={cardLines} onDone={playChapter} />
      )}

      {(stage === 'play' || stage === 'twist' || stage === 'end') && <Radio batch={batch} open={radioOpen} onToggle={() => setRadioOpen((o) => !o)} freq={freq} onTune={(d) => setFreq((f) => Math.max(380, Math.min(420, f + d)))} />}

      <main id="way-out" className="hud" tabIndex={-1}>
        {stage === 'intro' && (
          <section className="panel card" aria-labelledby="dream-title">
            <h1 id="dream-title" aria-label="You’re dreaming."><span className="tuned" aria-hidden="true"><span className="tuned__space">You’re dreaming.</span><span className="tuned__live">{headline}</span></span></h1>
            <div className="card__langs" role="group" aria-label="Language for the way home">
              {Object.entries(LANGS).map(([id, l]) => (
                <button key={id} type="button" lang={id} className="card__lang" aria-pressed={lang === id}
                  onClick={() => { setLang(id); try { localStorage.setItem('room404-lang', id); } catch { /* fine */ } }}>{l.name}</button>
              ))}
            </div>
            <p className="card__why">
              <span lang={lang}>{T.why(address)}</span>
            </p>
            {T.note && <p className="card__note" lang={lang}>{T.note}</p>}
            {hint && <p className="card__hint">Were you looking for the <a href={hint.path}>{hint.title}</a>?</p>}
            <p className="card__goal">
              {visits > 0 ? 'Welcome back. ' : ''}Three places, about four minutes: a corridor, a stairwell, the lobby. A night porter on the radio talks you out. Your {coarse ? 'finger' : 'cursor'} is a torch. Look around with {coarse ? 'two fingers, and pinch to step' : 'the screen edges or A and D, and step with W and S'}.
            </p>
            <p className="card__rule">Something is in the hotel with you. It only moves while your light is off it.</p>
            <div className="card__actions">
              <button type="button" className="btn btn--solid" onClick={() => start(true)}>Start with sound</button>
              <button type="button" className="btn" onClick={() => start(false)}>Start silently</button>
            </div>
            <label className="card__gentle">
              <input type="checkbox" checked={gentle} onChange={(e) => setGentle(e.target.checked)} />
              <span>Gentle mode: no scares. Without it, it lunges when it reaches you.</span>
            </label>
            <div className="card__actions card__actions--quiet">
              <a className="btn" href="/" lang={lang}>{T.home}</a>
              <button type="button" className="btn" onClick={goBack} lang={lang}>{T.back}</button>
            </div>
          </section>
        )}

        {(stage === 'play' || stage === 'twist') && (
          <section className={`panel goal ${goalOpen ? '' : 'is-mini'}`} aria-labelledby="goal-title" ref={goalEl} tabIndex={-1}>
            <div className="goal__head">
              <h2 id="goal-title"><span className="goal__ch">{chapter}/3</span> {stage === 'twist' ? 'Choose' : loc.title}</h2>
              <button type="button" className="btn tool goal__toggle" aria-expanded={goalOpen} onClick={() => setGoalOpen((o) => !o)}>
                {goalOpen ? 'Hide' : 'Show'}<span className="sr-only"> the goal panel</span>
              </button>
            </div>
            <p className="goal__why" lang={lang}><span className="card__address">{address}</span> {T.missing}</p>
            <p className="goal__place">{loc.place}</p>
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
            {stage === 'play' && <p className="goal__relics">Story objects: {relics.size} of 3{relics.size === 3 ? '. He will tell you the truth at the desk.' : ''}</p>}
            {!lights && stage === 'play' && (
              <p className="goal__rule">
                {chapter === 3 ? 'He stands still behind the desk. Find the bell on the desk and ring it.' : chapter === 2 ? 'Batteries blink green in the dark. Look around.' : 'It only moves while your light is off it.'}
              </p>
            )}
            <div className="card__actions">
              <a className="btn" href="/" lang={lang}>{T.home}</a>
              <button type="button" className="btn" onClick={goBack} lang={lang}>{T.back}</button>
            </div>
          </section>
        )}

        {(stage === 'end' || stage === 'waking') && (
          <section className="panel card" aria-labelledby="dream-title">
            <div className="card__title">
              {stage === 'waking' && !reduced() && (
                <ParticleText text={endTitle} apiRef={words3d} color="#f1e6d6" highlightColor="#9dff7a"
                  fontFamily="IM Fell English" fontWeight={400} fontSize="inherit" intro="gather" gatherDuration={1} stagger={0}
                  clickBurst={false} pointerRepel={0} idleDrift={0} glow={false} className="card__particles" />
              )}
              <h1 id="dream-title" className={stage === 'waking' && !reduced() ? 'is-crumbling' : ''}>{endTitle}</h1>
            </div>
            {ending === 'stay' ? (
              <p className="card__why">
                You found <strong className="card__word">{letters.join('')}</strong>, made it down to the lobby, rang the bell, and stayed behind the desk. You are the night porter now, on 40.4. Somewhere, someone just typed an address that does not exist, and your radio crackles.
              </p>
            ) : (
              <p className="card__why">
                You found <strong className="card__word">{letters.join('')}</strong>, made it down to the lobby and rang the bell, and he opened the gate for you. {address} was never a page, only a dream.
              </p>
            )}
            {hint && <p className="card__hint">You were looking for the <a href={hint.path}>{hint.title}</a>.</p>}
            <p className="card__relics">You found {relics.size} of 3 things the hotel left behind, and {posters.size} of 3 missing posters.{took ? ` Your time: ${Math.floor(took / 60)}:${String(took % 60).padStart(2, '0')}.` : ''}</p>
            <div className="card__actions">
              <button type="button" className="btn" onClick={share}>Share your ending</button>
              <p className="card__shared" role="status">{shared}</p>
            </div>
            <details className="card__leave">
              <summary>Leave a note on the wall for the next guest</summary>
              <Notes compact room={400 + (seed % 100)} limit={2} />
            </details>
            <p className="card__lucid">Pull the cord hanging from the ceiling, or {coarse ? 'tap' : 'press'} {endAction}.</p>
            <div className="card__actions">
              <button type="button" className="btn btn--go" onClick={wake} ref={wakeBtn}>{endAction}</button>
              <a className="btn" href="/">Home</a>
            </div>
          </section>
        )}
        <p className="sr-only" role="status">{status}</p>
      </main>

      <div className="dream__tools">
        <SoundToggle key={stage === 'intro' ? 'before' : 'after'} />
        <button type="button" className="btn tool" aria-expanded={notesOpen} aria-controls="notes" onClick={() => setNotesOpen((o) => !o)}>
          Notes<span className="tool__more"> under the door</span>
        </button>
      </div>
      <aside id="notes" className="dream__notes" hidden={!notesOpen} aria-label="Notes under the door">
        <Notes compact room={400 + (seed % 100)} />
      </aside>

      <div className="dream__lids" aria-hidden="true" />
    </div>
  );
}
