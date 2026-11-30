import { useEffect, useRef, useState } from 'react';
import { sfx, setStatic, speak, hush, nearVoice } from './sound';

// Before each chapter: find his frequency. Turn the brass knob (drag round it, scroll, or the
// arrow keys) or step with - and +. Nothing marks his station: the signal meter fills and his
// whisper rises out of the static as you get close, and it locks on when you find him.
const MIN = 380;
const MAX = 420;
const DEG_PER_STEP = 18; // a full turn of the knob is 2.0 on the dial

export default function Tuner({ station: STATION = 404, whisper = '', onDone }) {
  const [f, setF] = useState(() => (STATION < 400 ? 410 + Math.floor(Math.random() * 8) : 382 + Math.floor(Math.random() * 8)));
  const [heard, setHeard] = useState(false);
  const [locked, setLocked] = useState(false);
  const knob = useRef(null);
  const go = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  const left = useRef(false);
  // Once only, from the whisper ending or from Skip (which also cuts the whisper short).
  const finish = () => { if (left.current) return; left.current = true; setStatic(0); nearVoice(null); hush(); done.current(); };
  const off = Math.abs(f - STATION);
  const turn = (d) => { if (!left.current && !locked) setF((v) => Math.max(MIN, Math.min(MAX, v + d))); };
  const turnRef = useRef(turn);
  turnRef.current = turn;

  useEffect(() => { knob.current?.focus({ preventScroll: true }); }, []);
  // Static all the way; his whisper rises from it within 0.6 of his station.
  useEffect(() => {
    setStatic(locked ? 0 : 0.55);
    nearVoice(locked ? null : whisper, off <= 6 ? 1 - off / 7 : 0);
  }, [off, locked, whisper]);
  useEffect(() => () => { setStatic(0); nearVoice(null); }, []);
  useEffect(() => {
    if (off !== 0 || locked) return undefined;
    const t = setTimeout(() => { setLocked(true); sfx.radio(); }, 600);
    return () => clearTimeout(t);
  }, [off, locked]);
  // Locked on: he whispers the whole line, then the chapter begins.
  useEffect(() => {
    if (!locked) return undefined;
    go.current?.focus({ preventScroll: true });
    let alive = true;
    const t = setTimeout(() => {
      setHeard(true);
      const read = new Promise((r) => setTimeout(r, 1400 + whisper.length * 45));
      Promise.all([speak(whisper, { whisper: true }), read]).then(() => { if (alive) finish(); });
    }, 500);
    return () => { alive = false; clearTimeout(t); };
  }, [locked, whisper]);

  // Drag round the knob: every 18 degrees is one step. Works the same for a finger or a mouse.
  useEffect(() => {
    const el = knob.current;
    let drag = null;
    const angle = (e) => { const r = el.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * (180 / Math.PI); };
    const down = (e) => { el.setPointerCapture(e.pointerId); drag = { a: angle(e), acc: 0 }; };
    const move = (e) => {
      if (!drag) return;
      const a = angle(e);
      let d = a - drag.a;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      drag.a = a;
      drag.acc += d;
      const steps = Math.trunc(drag.acc / DEG_PER_STEP);
      if (steps) { drag.acc -= steps * DEG_PER_STEP; turnRef.current(steps); }
    };
    const up = () => { drag = null; };
    let acc = 0;
    const wheel = (e) => { e.preventDefault(); acc += e.deltaY; while (Math.abs(acc) >= 40) { turnRef.current(acc > 0 ? -1 : 1); acc -= Math.sign(acc) * 40; } }; // trackpads send many small deltas
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
    };
  }, []);
  const keys = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (d) { e.preventDefault(); turn(d); }
  };

  const pct = ((f - MIN) / (MAX - MIN)) * 100;
  const strength = Math.max(0, 1 - off / 8);
  return (
    <section className={`tuner ${locked ? 'is-locked' : ''}`} role="dialog" aria-modal="true" aria-labelledby="tuner-title">
      <div className="tuner__inner">
        <h2 id="tuner-title" className="tuner__title">Find his frequency</h2>
        <p className="tuner__how">He is somewhere in the static. Turn the knob until the signal is full and you can hear him.</p>
        <div className="tuner__face">
          <p className="tuner__freq" aria-hidden="true">{(f / 10).toFixed(1)}</p>
          <div className="tuner__scale" aria-hidden="true">
            {Array.from({ length: (MAX - MIN) / 2 + 1 }, (_, i) => MIN + i * 2).map((v) => (
              <span key={v} className={v % 10 === 0 ? 'is-major' : ''} style={{ left: `${((v - MIN) / (MAX - MIN)) * 100}%` }}>{v % 10 === 0 ? v / 10 : ''}</span>
            ))}
            <span className="tuner__needle" style={{ left: `${pct}%` }} />
          </div>
          <p className="tuner__signal" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className={i < Math.round(strength * 8) ? 'is-on' : ''} />)}
          </p>
          <div className="tuner__controls">
            <button type="button" className="tuner__step" onClick={() => turn(-1)} disabled={locked} aria-label="Tune down">−</button>
            <div
              ref={knob}
              className="tuner__knob"
              role="slider"
              tabIndex={locked ? -1 : 0}
              aria-label="Radio frequency"
              aria-valuemin={MIN / 10}
              aria-valuemax={MAX / 10}
              aria-valuenow={f / 10}
              aria-valuetext={(f / 10).toFixed(1)}
              onKeyDown={keys}
              style={{ '--turn': `${f * DEG_PER_STEP}deg` }}
            >
              <span className="tuner__grip" aria-hidden="true" />
            </div>
            <button type="button" className="tuner__step" onClick={() => turn(1)} disabled={locked} aria-label="Tune up">+</button>
          </div>
        </div>
        <p className="tuner__status" role="status">{locked ? `${(STATION / 10).toFixed(1)}. Someone is breathing.` : off <= 2 ? 'Almost. A voice under the static…' : ''}</p>
        {heard && <p className="tuner__whisper">“{whisper}”</p>}
        <button type="button" className="btn" ref={go} onClick={finish}>{locked ? 'Continue' : 'Skip tuning'}</button>
      </div>
    </section>
  );
}
