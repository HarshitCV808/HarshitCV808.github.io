import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DitherVeil from '../rb/DitherVeil';
import Galaxy from '../rb/Galaxy';
import ParticleText from '../rb/ParticleText';
import PullCord from '../shared/PullCord';
import Notes from '../shared/Notes';
import SoundToggle from './SoundToggle';
import { guess, seedOf, rng, shown, huntLetters } from '../lost';
import { sfx, setOn } from './sound';
import './nightmare.css';

// The corridor photo is 1600 x 1067; the far end and the exit sign in 0..1 photo coordinates.
const PHOTO = { w: 1600, h: 1067 };
const VANISH = { x: 0.51, y: 0.47 };
const EXIT = { x: 0.569, y: 0.132 };
const FIGURE = { w: 700, h: 1050 }; // figure.png
const BASE_H = 1000; // the figure's drawn height before scaling
const REACH_SECONDS = 34; // seconds of darkness for it to walk the whole corridor, before speed-ups
const SPEEDUP = 0.93; // each letter found makes the walk 7% quicker

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Where a photo point lands on screen for the full-bleed "cover" fit the veil draws.
function place(view, p) {
  const s = Math.max(view.w / PHOTO.w, view.h / PHOTO.h);
  return { x: (view.w - PHOTO.w * s) / 2 + p.x * PHOTO.w * s, y: (view.h - PHOTO.h * s) / 2 + p.y * PHOTO.h * s };
}

// Hiding places for the letters, in 0..1 screen space: seeded, spread out, clear of the
// card (bottom left), the toolbar and exit sign (top), and the figure's path (centre).
function scatter(count, seed, portrait) {
  const rand = rng(seed ^ 0x5eed);
  const spots = [];
  for (let tries = 0; spots.length < count && tries < 800; tries++) {
    const x = 0.08 + rand() * 0.84;
    const y = 0.2 + rand() * (portrait ? 0.42 : 0.66);
    if (!portrait && x < 0.4 && y > 0.52) continue;
    if (Math.abs(x - 0.5) < 0.06) continue;
    if (spots.some((s) => Math.hypot(s.x - x, (s.y - y) * (portrait ? 0.6 : 1.4)) < 0.16)) continue;
    spots.push({ x, y, tilt: Math.round((rand() - 0.5) * 30) });
  }
  while (spots.length < count) spots.push({ x: 0.6 + rand() * 0.3, y: 0.25 + rand() * 0.3, tilt: 0 });
  return spots;
}

// The address that brought the visitor here. Locally, /404.html?lost=/a/b previews one.
function lostPath() {
  const { pathname, search } = window.location;
  const preview = /\/404(\.html)?$/.test(pathname) ? new URLSearchParams(search).get('lost') : null;
  return preview || pathname;
}

export default function Nightmare() {
  const path = useMemo(lostPath, []);
  const address = useMemo(() => shown(path), [path]);
  const seed = useMemo(() => seedOf(path), [path]);
  const hint = useMemo(() => guess(path), [path]);
  const letters = useMemo(() => huntLetters(path), [path]);
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);

  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  const portrait = view.h > view.w;
  const spots = useMemo(() => scatter(letters.length, seed, portrait), [letters.length, seed, portrait]);
  const radius = Math.round(Math.min(150, Math.max(84, Math.min(view.w, view.h) * 0.16)));

  const [phase, setPhase] = useState('intro'); // intro | hunt | caught | found | waking
  const [gentle, setGentle] = useState(reduced);
  const [lights, setLights] = useState(false); // play with the lights on: no dark, no figure
  const [found, setFound] = useState(() => new Set());
  const [told, setTold] = useState('');
  const [notesOpen, setNotesOpen] = useState(false);
  const [joltText, setJoltText] = useState(false);

  const veil = useRef(null);
  const words3d = useRef(null);
  const lettersEl = useRef(null);
  const figureEl = useRef(null);
  const nearEl = useRef(null);
  const goalEl = useRef(null);
  const wakeBtn = useRef(null);
  const torch = useRef({ x: window.innerWidth / 2, y: window.innerHeight * 0.55, on: false });
  const fig = useRef({ d: 0, lit: false, step: 0, warned: 0, drawn: 0 });
  const live = useRef({ phase, found, lights, gentle, view, radius });
  live.current = { phase, found, lights, gentle, view, radius };
  const typed = useRef('');

  const say = (text) => setTold(text);

  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // The torch: the pointer (a finger only while it touches), or the arrow keys.
  const setTorch = useCallback((x, y, on) => {
    const t = torch.current;
    t.x = x;
    t.y = y;
    t.on = on;
    const el = lettersEl.current;
    if (el) {
      el.style.setProperty('--tx', `${x}px`);
      el.style.setProperty('--ty', `${y}px`);
      el.style.setProperty('--r', on ? `${live.current.radius}px` : '0px');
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

  const win = useCallback(() => {
    setPhase('found');
    sfx.pickup();
    say(`You found every letter of ${address}. It was never a page. Pull the light cord to wake up.`);
  }, [address]);

  const pick = useCallback((i) => {
    const { phase: p, found: f, lights: l, view: v, radius: r } = live.current;
    if (p !== 'hunt' || f.has(i)) return;
    if (!l) {
      const s = spots[i];
      const t = torch.current;
      if (!t.on || Math.hypot(t.x - s.x * v.w, t.y - s.y * v.h) > r) return; // you can only take what you can see
    }
    const next = new Set(f);
    next.add(i);
    setFound(next);
    sfx.pickup();
    say(`Found ${letters[i].toUpperCase()}. ${next.size} of ${letters.length}.`);
    if (next.size === letters.length) win();
  }, [spots, letters, win]);

  const caught = useCallback(() => {
    live.current.phase = 'caught'; // before React re-renders, so the walk loop stops drawing at once
    setPhase('caught');
    const scare = !live.current.gentle && !reduced();
    const el = figureEl.current;
    if (scare && el) {
      // The one scare: it lunges at you, fast, then everything goes black.
      const v = live.current.view;
      const s = (v.h * 2.6) / BASE_H;
      el.style.transition = 'transform 240ms cubic-bezier(0.55, 0, 0.9, 0.3)';
      el.style.transform = `translate(${v.w / 2 - (FIGURE.w / FIGURE.h) * BASE_H * s / 2}px, ${-v.h * 0.45}px) scale(${s})`;
      sfx.sting();
    }
    setTimeout(() => setJoltText(true), scare ? 320 : 0);
    say('It reached you. You jolted awake in the same corridor, and it is back at the far end. Your letters are safe.');
    setTimeout(() => {
      fig.current.d = 0;
      fig.current.warned = 0;
      if (el) el.style.transition = '';
      setJoltText(false);
      setPhase('hunt');
    }, scare ? 2900 : 2400);
  }, []);

  // The figure: walks toward you only while your light is off it.
  useEffect(() => {
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { phase: p, found: f, lights: l, view: v, radius: r } = live.current;
      const g = fig.current;
      const vp = place(v, VANISH);
      const t = Math.pow(g.d, 1.35);
      const H = v.h * (0.1 + 1.5 * t);
      const W = (H * FIGURE.w) / FIGURE.h;
      const feet = vp.y + v.h * 0.06 + (v.h * 1.25 - vp.y) * t;
      const x = vp.x + Math.sin(now / 1900) * 5 * (1 - t);
      const tr = torch.current;
      const lit = p === 'hunt' && !l && tr.on && Math.hypot(tr.x - x, tr.y - (feet - H * 0.62)) < r + W * 0.22;
      if (lit && !g.lit) sfx.breath();
      g.lit = lit;
      if (p === 'hunt' && !l && !lit) {
        g.d = Math.min(1, g.d + dt / (REACH_SECONDS * Math.pow(SPEEDUP, f.size)));
        g.step += dt;
        if (g.step > 1.15 - 0.8 * g.d) { g.step = 0; sfx.step(g.d); }
        if (g.d > 0.55 && g.warned < 1) { g.warned = 1; say('It is getting closer.'); }
        if (g.d > 0.82 && g.warned < 2) { g.warned = 2; say('It is very close. Turn your light on it.'); }
        if (g.d >= 1) { caught(); raf = requestAnimationFrame(tick); return; } // leave the lunge alone this frame
      }
      const el = figureEl.current;
      if (el && p !== 'caught') {
        // Reduced motion: it moves in still steps instead of walking.
        if (!reduced() || now - g.drawn > 900) {
          g.drawn = now;
          el.style.transform = `translate(${x - W / 2}px, ${feet - H}px) scale(${H / BASE_H})`;
        }
        el.classList.toggle('is-lit', lit);
      }
      if (nearEl.current) nearEl.current.style.opacity = p === 'hunt' && !l ? Math.max(0, (g.d - 0.35) * 1.4).toFixed(3) : '0';
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [caught]);

  const start = (withSound, lightsOn = false) => {
    setOn(withSound);
    setLights(lightsOn);
    fig.current.d = 0;
    setPhase('hunt');
    say(lightsOn
      ? `The lights are on. Pick up the ${letters.length} letters of ${address}.`
      : `Find the ${letters.length} letters of ${address}. ${coarse ? 'Touch and drag to shine your torch.' : 'Move your cursor to shine your torch, or use the arrow keys and Enter.'}`);
    setTimeout(() => goalEl.current?.focus(), 50);
  };

  // Keyboard play: arrows move the torch, Enter picks up what it lights. Typing "wake" is a secret.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      const { phase: p, lights: l, view: v, radius: r } = live.current;
      if (e.key.length === 1) {
        typed.current = (typed.current + e.key.toLowerCase()).slice(-4);
        if (typed.current === 'wake' && p === 'hunt') { win(); return; }
      }
      if (p !== 'hunt' || l) return;
      const stepPx = Math.min(v.w, v.h) * 0.05;
      const dirs = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const t = torch.current;
      if (dirs[e.key]) {
        e.preventDefault();
        const [dx, dy] = dirs[e.key];
        const x = Math.max(0, Math.min(v.w, t.x + dx * stepPx));
        const y = Math.max(0, Math.min(v.h, t.y + dy * stepPx));
        setTorch(x, y, true);
        veil.current?.point(x, y, true);
        const near = spots.findIndex((s, i) => !live.current.found.has(i) && Math.hypot(s.x * v.w - x, s.y * v.h - y) < r);
        if (near >= 0) say(`A letter is in your light. Press Enter to pick it up.`);
      } else if ((e.key === 'Enter' || e.key === ' ') && (e.target === document.body || e.target === goalEl.current)) {
        const near = spots.findIndex((s, i) => !live.current.found.has(i) && Math.hypot(s.x * v.w - t.x, s.y * v.h - t.y) < r);
        if (near >= 0 && t.on) { e.preventDefault(); pick(near); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [spots, pick, win, setTorch]);

  useEffect(() => { if (phase === 'found') setTimeout(() => wakeBtn.current?.focus(), 400); }, [phase]);
  // Each stage's panel starts from its top (the headline), never scrolled part-way down.
  useEffect(() => { const h = document.getElementById('way-out'); if (h) h.scrollTop = 0; }, [phase]);

  const wake = useCallback(() => {
    if (live.current.phase === 'waking') return;
    setPhase('waking');
    sfx.alarm();
    say('Waking up.');
    try { sessionStorage.setItem('room404-woke', address); } catch { /* fine without it */ }
    const home = '/?woke=1';
    if (reduced()) { setTimeout(() => window.location.assign(home), 350); return; }
    veil.current?.burst(live.current.view.w / 2, live.current.view.h * 0.12);
    setTimeout(() => words3d.current?.burst(), 120);
    setTimeout(() => window.location.assign(home), 2300);
  }, [address]);

  const goBack = () => (window.history.length > 1 ? window.history.back() : window.location.assign('/'));
  const exit = place(view, EXIT);
  const dark = phase === 'hunt' || phase === 'caught';
  const brightness = lights || phase === 'found' || phase === 'waking' ? 0.22 : phase === 'intro' ? 0.02 : -0.2;
  const foundWord = letters.map((c, i) => (found.has(i) ? c : '·')).join('');

  return (
    <div className={`dream is-${phase} ${lights ? 'is-lights' : ''}`}>
      <a className="skip" href="#way-out">Skip to the way out</a>

      <div className="dream__scene" aria-hidden="true">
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
        <img ref={figureEl} className="figure" src="/img/figure.png" alt="" draggable="false" style={{ height: BASE_H }} />
        <div ref={nearEl} className="dream__near" />
        {phase === 'waking' && !reduced() && (
          <Galaxy className="dream__fall" starColors={['#f1e6d6', '#9dff7a', '#ff5c61']} starSpeed={2.4} speed={2.2}
            density={1.4} glowIntensity={0.5} mouseInteraction={false} clickWarp={false} intro transparent />
        )}
      </div>

      {/* The letters only show inside your torchlight (or all of them, with the lights on). */}
      <div ref={lettersEl} className="letters" aria-hidden={!lights}>
        {spots.map((s, i) => (
          <button key={i} type="button" className={`letter ${found.has(i) ? 'is-found' : ''}`}
            style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, '--tilt': `${s.tilt}deg` }}
            tabIndex={lights && phase === 'hunt' && !found.has(i) ? 0 : -1}
            aria-label={`Letter ${letters[i].toUpperCase()}`} onClick={() => pick(i)}
            disabled={found.has(i) || phase !== 'hunt'}>
            {letters[i]}
          </button>
        ))}
      </div>

      <a className="exit" href="/" aria-label="Exit sign: wake up at the home page" style={{ left: exit.x, top: exit.y }}>Exit</a>

      {phase === 'found' && (
        <div className="dream__cord">
          <PullCord onPull={wake} label="Pull the light cord to wake up" />
        </div>
      )}

      <main id="way-out" className="hud" tabIndex={-1}>
        {phase === 'intro' && (
          <section className="panel card" aria-labelledby="dream-title">
            <h1 id="dream-title">You’re dreaming.</h1>
            <p className="card__why">
              <span className="card__address">{address}</span> isn’t a page on this site (error 404). You fell asleep looking for it, and woke up in a dark corridor.
            </p>
            {hint && <p className="card__hint">Were you looking for the <a href={hint.path}>{hint.title}</a>?</p>}
            <p className="card__goal">
              To wake up, find the {letters.length} letters of <strong>{address}</strong> hidden in the dark.
              {coarse ? ' Touch and drag to shine your torch.' : ' Your cursor is a torch.'}
            </p>
            <p className="card__rule">Something is in the corridor with you. It only moves while your light is off it.</p>
            <div className="card__actions">
              <button type="button" className="btn btn--solid" onClick={() => start(true)}>Start with sound</button>
              <button type="button" className="btn" onClick={() => start(false)}>Start silently</button>
            </div>
            <label className="card__gentle">
              <input type="checkbox" checked={gentle} onChange={(e) => setGentle(e.target.checked)} />
              <span>Gentle mode: no scare. Without it, there is one.</span>
            </label>
            <div className="card__actions card__actions--quiet">
              <button type="button" className="btn" onClick={() => start(false, true)}>Play with the lights on</button>
              <a className="btn" href="/">Wake up at home</a>
              <button type="button" className="btn" onClick={goBack}>Go back</button>
            </div>
          </section>
        )}

        {dark && (
          <section className="panel goal" aria-labelledby="goal-title" ref={goalEl} tabIndex={-1}>
            <p className="goal__why"><span className="card__address">{address}</span> doesn’t exist (404).</p>
            <h2 id="goal-title">Find the letters</h2>
            <p className="goal__slots" aria-label={`${found.size} of ${letters.length} letters found`}>
              {letters.map((c, i) => <span key={i} className={found.has(i) ? 'is-found' : ''}>{found.has(i) ? c : ''}</span>)}
            </p>
            {!lights && <p className="goal__rule">It only moves while your light is off it.</p>}
            <div className="card__actions">
              <a className="btn" href="/">Wake up at home</a>
              <button type="button" className="btn" onClick={goBack}>Go back</button>
            </div>
          </section>
        )}

        {(phase === 'found' || phase === 'waking') && (
          <section className="panel card" aria-labelledby="dream-title">
            <div className="card__title">
              {phase === 'waking' && !reduced() && (
                <ParticleText text="Wake up." apiRef={words3d} color="#f1e6d6" highlightColor="#9dff7a"
                  fontFamily="Bodoni Moda" fontWeight={600} fontSize="inherit" intro="gather" gatherDuration={1} stagger={0}
                  clickBurst={false} pointerRepel={0} idleDrift={0} glow={false} className="card__particles" />
              )}
              <h1 id="dream-title" className={phase === 'waking' && !reduced() ? 'is-crumbling' : ''}>Wake up.</h1>
            </div>
            <p className="card__why">
              You found every letter: <strong className="card__word">{foundWord}</strong>. It was never a page, only a dream, and now you know it.
            </p>
            {hint && <p className="card__hint">You were looking for the <a href={hint.path}>{hint.title}</a>.</p>}
            <p className="card__lucid">{coarse ? 'Pull the cord hanging from the ceiling, or tap Wake up.' : 'Pull the cord hanging from the ceiling, or press Wake up.'}</p>
            <div className="card__actions">
              <button type="button" className="btn btn--go" onClick={wake} ref={wakeBtn}>Wake up</button>
              <a className="btn" href="/">Home</a>
            </div>
          </section>
        )}
        <p className="sr-only" role="status">{told}</p>
      </main>

      <div className={`jolt ${joltText ? 'is-on' : ''}`} aria-hidden="true">
        <p>You jolted awake in the same corridor.</p>
        <p className="jolt__sub">It’s back at the far end. Your letters are safe.</p>
      </div>

      <div className="dream__tools">
        <SoundToggle key={phase === 'intro' ? 'before' : 'after'} />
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
