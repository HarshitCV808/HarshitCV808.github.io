import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import DitherVeil from '../rb/DitherVeil';
import Galaxy from '../rb/Galaxy';
import ParticleText from '../rb/ParticleText';
import PullCord from '../shared/PullCord';
import Notes from '../shared/Notes';
import SoundToggle from './SoundToggle';
import { guess, seedOf, rng, segments, shown } from '../lost';
import { sfx } from './sound';
import './nightmare.css';

// The corridor photo is 1600 x 1067. Doors and the exit sign in 0..1 photo coordinates.
const PHOTO = { w: 1600, h: 1067 };
const DOORS = [
  { id: 'a', x: 0.283, y: 0.29, scale: 1 },
  { id: 'b', x: 0.717, y: 0.29, scale: 1 },
  { id: 'c', x: 0.437, y: 0.385, scale: 0.62 },
  { id: 'd', x: 0.604, y: 0.35, scale: 0.68 },
  { id: 'e', x: 0.51, y: 0.462, scale: 0.46 }, // the door at the very end
];
const EXIT = { x: 0.569, y: 0.132 };
const CHECK_AFTER = 2; // loops before the dream starts to give itself away

// Where a photo point lands on screen, for a full-bleed "cover" fit (as the veil draws it).
function place(view, p, mirrored) {
  const s = Math.max(view.w / PHOTO.w, view.h / PHOTO.h);
  const x = (view.w - PHOTO.w * s) / 2 + (mirrored ? 1 - p.x : p.x) * PHOTO.w * s;
  const y = (view.h - PHOTO.h * s) / 2 + p.y * PHOTO.h * s;
  return { x, y, s };
}

// Shuffle each word's letters with the dream's seed: "/deep/lost" -> "/peed/slot".
function dreamWords(words, rand) {
  return words.map((w) => {
    const chars = [...w];
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const out = chars.join('');
    return out === w && w.length > 1 ? chars.reverse().join('') : out;
  });
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The address that brought the visitor here. Locally, /404.html?lost=/a/b previews one.
function lostPath() {
  const { pathname, search } = window.location;
  const preview = /\/404(\.html)?$/.test(pathname) ? new URLSearchParams(search).get('lost') : null;
  return preview || pathname;
}

export default function Nightmare() {
  const path = useMemo(lostPath, []);
  const words = useMemo(() => segments(path), [path]);
  const address = useMemo(() => shown(path), [path]);
  const seed = useMemo(() => seedOf(path), [path]);
  const hint = useMemo(() => guess(path), [path]);
  const room = 400 + (seed % 100 === 4 ? 5 : seed % 100);
  const coarse = useMemo(() => window.matchMedia('(pointer: coarse)').matches, []);

  const [view, setView] = useState({ w: window.innerWidth, h: window.innerHeight });
  const [loops, setLoops] = useState(0);
  const [stage, setStage] = useState('corridor'); // corridor | lucid | waking
  const [move, setMove] = useState(''); // '' | 'leaving' | 'arriving'
  const [doorFrom, setDoorFrom] = useState({ x: 50, y: 50 });
  const [told, setTold] = useState('');
  const [reread, setReread] = useState(0);
  const [plaque, setPlaque] = useState(address);
  // Readable from the start (browse mode), so there is a first reading to compare against.
  const [plaqueSaid, setPlaqueSaid] = useState(`The plaque says ${address}.`);
  const wakeBtn = useRef(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [secret, setSecret] = useState(false);
  const veil = useRef(null);
  const words3d = useRef(null);
  const typed = useRef('');

  useEffect(() => {
    const onResize = () => setView({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const mirrored = loops % 2 === 1;
  // Plaques: room numbers plus the words the visitor typed, more scrambled each loop.
  const plaques = useMemo(() => {
    const rand = rng(seed + loops * 7919);
    const base = words.length ? words : ['404'];
    const shownWords = loops === 0 ? base : dreamWords(base, rand);
    return DOORS.map((d, i) => ({
      ...d,
      number: loops >= 3 && d.id === 'c' ? 405 : 404,
      word: shownWords[i % shownWords.length].slice(0, 14),
    }));
  }, [seed, loops, words]);

  const say = (text) => setTold(text);
  // A fresh tab has nowhere to go back to, so Back takes you home instead.
  const goBack = () => (window.history.length > 1 ? window.history.back() : window.location.assign('/'));

  const openDoor = useCallback((door, el) => {
    if (move === 'leaving' || move === 'dipping' || stage === 'waking') return; // free again as you arrive
    if (door.number === 405) {
      sfx.door();
      setSecret(true);
      try { localStorage.setItem('room404-key', '405'); } catch { /* private mode */ }
      say('Room 405 is not on any floor plan. You found it anyway, and a key with it.');
      return;
    }
    sfx.door();
    const r = el.getBoundingClientRect();
    setDoorFrom({ x: ((r.left + r.width / 2) / view.w) * 100, y: ((r.top + r.height / 2) / view.h) * 100 });
    const next = loops + 1;
    const land = () => {
      setLoops(next);
      sfx.loop();
      say(next === 1
        ? `Room ${door.number} opened onto the same corridor. Something is different.`
        : `Room ${door.number} led back here again. That is ${next} times now.`);
    };
    if (reduced()) {
      setMove('dipping');
      setTimeout(land, 110);
      setTimeout(() => setMove(''), 230);
      return;
    }
    setMove('leaving');
    setTimeout(() => { land(); setMove('arriving'); }, 420);
    setTimeout(() => setMove((m) => (m === 'arriving' ? '' : m)), 420 + 480);
  }, [move, stage, loops, view]);

  // Reality check: dream text never reads the same twice.
  const readAgain = () => {
    const rand = rng(seed + 31 + reread * 104729);
    const target = '/' + dreamWords(words.length ? words : ['404'], rand).join('/');
    setReread((n) => n + 1);
    setPlaqueSaid('');
    const settle = () => { setPlaque(target); setPlaqueSaid(`Now the plaque says ${target}.`); };
    if (reduced()) { settle(); return; }
    const chars = [...target];
    let frame = 0;
    const total = 14;
    const timer = setInterval(() => {
      frame++;
      sfx.tick();
      setPlaque(chars.map((c, i) => (c === '/' || frame > total * (i + 1) / chars.length ? c : 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)])).join(''));
      if (frame >= total) { clearInterval(timer); settle(); }
    }, 45);
  };

  useEffect(() => { if (stage === 'lucid') wakeBtn.current?.focus(); }, [stage]);

  const goLucid = () => {
    setStage('lucid');
    say('You know you are dreaming. A light cord is hanging from the ceiling.');
  };

  const wake = useCallback(() => {
    if (stage === 'waking') return;
    setStage('waking');
    sfx.alarm();
    say('Waking up.');
    try { sessionStorage.setItem('room404-woke', address); } catch { /* fine without it */ }
    const home = '/?woke=1';
    if (reduced()) { setTimeout(() => window.location.assign(home), 350); return; }
    veil.current?.burst(view.w / 2, view.h * 0.12);
    setTimeout(() => words3d.current?.burst(), 120);
    setTimeout(() => window.location.assign(home), 2300);
  }, [stage, view, address]);

  // A secret for the curious: typing "wake" anywhere skips straight to lucid.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea') || e.key.length !== 1) return;
      typed.current = (typed.current + e.key.toLowerCase()).slice(-4);
      if (typed.current === 'wake' && stage === 'corridor') goLucid();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const exit = place(view, EXIT, mirrored);
  const showCheck = stage === 'corridor' && loops >= CHECK_AFTER;
  const lucid = stage !== 'corridor';
  const sceneStyle = move === 'leaving' ? { transformOrigin: `${doorFrom.x}% ${doorFrom.y}%` } : undefined;

  return (
    <div className={`dream is-${stage}`} data-loop={Math.min(loops, 4)}>
      <a className="skip" href="#way-out">Skip to the way out</a>

      <div className={`dream__scene ${move ? `is-${move}` : ''}`} style={sceneStyle} aria-hidden="true">
        <DitherVeil
          src="/img/corridor.webp"
          revealSrc="/img/asleep.webp"
          apiRef={veil}
          mirror={mirrored}
          fit="cover"
          pattern="bayer"
          pixelSize={2}
          levels={2}
          inkColor="#12090c"
          paperColor="#f1e6d6"
          contrast={1.15 - Math.min(loops, 4) * 0.03}
          brightness={0.24 - Math.min(loops, 4) * 0.03}
          revealRadius={lucid ? 260 : 150}
          softness={0.7}
          linger={1.4}
          clickBurst={false}
          className="dream__veil"
        />
        {stage === 'waking' && !reduced() && (
          <Galaxy className="dream__fall" starColors={['#f1e6d6', '#9dff7a', '#ff5c61']} starSpeed={2.4} speed={2.2}
            density={1.4} glowIntensity={0.5} mouseInteraction={false} clickWarp={false} intro transparent />
        )}
      </div>

      {/* Doors and the exit sign sit on the photo's real doors at any screen size. */}
      <nav className="dream__doors" aria-label="Doors in the corridor">
        {plaques.map((d) => {
          const p = place(view, d, mirrored);
          if (p.x < 24 || p.x > view.w - 24 || p.y < 24) return null;
          const real = d.id === 'e' && hint;
          // Mounted on the side walls: turn each plaque toward the vanishing point.
          const side = d.id === 'e' ? 0 : (p.x < view.w / 2 ? 1 : -1);
          const style = { left: p.x, top: p.y, '--k': Math.max(0.62, d.scale * Math.min(1.25, p.s * 1.15)), '--turn': `${side * 32 * d.scale}deg` };
          if (real) {
            return (
              <a key={d.id} className="plaque plaque--real" style={style} href={hint.path}>
                <span className="plaque__label">You were looking for</span>
                <span className="plaque__number">{hint.title}</span>
              </a>
            );
          }
          return (
            <button key={d.id} type="button" className={`plaque ${d.number === 405 ? 'plaque--405' : ''}`} style={style}
              onClick={(e) => openDoor(d, e.currentTarget)} disabled={stage === 'waking'}
              aria-label={`Open Room ${d.number}, ${d.word}`}>
              <span className="plaque__number">{d.number}</span>
              <span className="plaque__label">{d.word}</span>
            </button>
          );
        })}
        <a className="exit" href="/" aria-label="Exit sign: wake up at the home page"
          style={{ left: exit.x, top: exit.y, '--k': Math.min(1.2, exit.s * 1.1) }}>
          Exit
        </a>
      </nav>

      {stage === 'lucid' && (
        <div className="dream__cord">
          <PullCord onPull={wake} label="Pull the light cord to wake up" />
        </div>
      )}

      <main id="way-out" className="hud" tabIndex={-1}>
      <section className="panel card" aria-labelledby="dream-title">
        <div className="card__title">
          {stage === 'waking' && !reduced() ? (
            <ParticleText text={lucid ? 'Wake up.' : "You're dreaming."} apiRef={words3d} color="#f1e6d6" highlightColor="#9dff7a"
              fontFamily="Bodoni Moda" fontWeight={600} fontSize="inherit" intro="gather" gatherDuration={1} stagger={0}
              clickBurst={false} pointerRepel={0} idleDrift={0} glow={false} className="card__particles" />
          ) : null}
          <h1 id="dream-title" className={stage === 'waking' && !reduced() ? 'is-crumbling' : ''}>
            {lucid ? 'Wake up.' : "You're dreaming."}
          </h1>
        </div>
        <p className="card__why">
          <span className="card__address">{address}</span> isn’t a page on this site (error 404). You fell asleep looking for it, and woke up in this corridor.
        </p>
        {hint && <p className="card__hint">Were you looking for the <a href={hint.path}>{hint.title}</a>?</p>}

        {stage === 'lucid' && (
          <p className="card__lucid">{coarse ? 'Pull the cord hanging from the ceiling, or tap Wake up below.' : 'Pull the cord hanging from the ceiling, or press Wake up below.'}</p>
        )}

        <div className="card__actions">
          {stage === 'lucid'
            ? <button type="button" className="btn btn--go" onClick={wake} ref={wakeBtn}>Wake up</button>
            : <a className="btn btn--solid" href="/">Wake up at home</a>}
          <button type="button" className="btn" onClick={goBack}>Go back</button>
          {stage === 'lucid' && <a className="btn" href="/">Home</a>}
        </div>

        {stage === 'corridor' && !showCheck && (
          <p className="card__tip">
            {coarse ? 'Or stay a while: drag a finger across the corridor, or open a door.' : 'Or stay a while: move your cursor across the corridor, or open a door.'}
          </p>
        )}
        <p className="card__told" role="status">{told}</p>
        {secret && (
          <p className="card__secret">You found Room 405. The key is yours now; the morning will remember it.</p>
        )}
      </section>
        {showCheck && (
          <section className="panel check" aria-labelledby="check-title">
            <h2 id="check-title">Read the plaque twice</h2>
            <p>Dreams can’t hold writing still. Read it again and see if it changes.</p>
            <p className="check__plaque" aria-hidden="true">{plaque}</p>
            <p className="sr-only" aria-live="polite">{plaqueSaid}</p>
            {reread === 0 ? (
              <button type="button" className="btn" onClick={readAgain}>Read it again</button>
            ) : (
              <div className="check__done">
                <p>It changed. You’re dreaming.</p>
                <div className="card__actions">
                  <button type="button" className="btn btn--go" onClick={goLucid}>I know I’m dreaming</button>
                  <button type="button" className="btn" onClick={readAgain}>Read it once more</button>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <div className="dream__tools">
        <SoundToggle />
        <button type="button" className="btn tool" aria-expanded={notesOpen} aria-controls="notes" onClick={() => setNotesOpen((o) => !o)}>
          Notes under the door
        </button>
      </div>
      <aside id="notes" className="dream__notes" hidden={!notesOpen} aria-label="Notes under the door">
        <Notes compact room={room} />
      </aside>

      <div className="dream__lids" aria-hidden="true" />
    </div>
  );
}
