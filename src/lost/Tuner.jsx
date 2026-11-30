import { useEffect, useRef, useState } from 'react';
import { sfx, setStatic, speak, hush } from './sound';

// Before each chapter: find his frequency. Drag the dial (or use the arrow keys) through the
// static until the needle sits on the worn mark, and he whispers something about what's next.
const MIN = 380;
const MAX = 420;

export default function Tuner({ station: STATION = 404, whisper = '', onDone }) {
  const [f, setF] = useState(() => (STATION < 400 ? 410 + Math.floor(Math.random() * 8) : 382 + Math.floor(Math.random() * 8)));
  const [heard, setHeard] = useState(false);
  const [locked, setLocked] = useState(false);
  const input = useRef(null);
  const go = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  const left = useRef(false);
  // Once only, from the whisper ending or from Skip (which also cuts the whisper short).
  const finish = () => { if (left.current) return; left.current = true; setStatic(0); hush(); done.current(); };
  const off = Math.abs(f - STATION);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { setStatic(locked ? 0 : Math.min(1, 0.25 + off / 10)); }, [off, locked]);
  useEffect(() => () => setStatic(0), []);
  useEffect(() => {
    if (off !== 0 || locked) return undefined;
    const t = setTimeout(() => { setLocked(true); sfx.radio(); }, 600);
    return () => clearTimeout(t);
  }, [off, locked]);
  // Locked on: he whispers, then the chapter begins.
  useEffect(() => {
    if (!locked) return undefined;
    go.current?.focus({ preventScroll: true }); // the dial just got disabled under the focus
    let alive = true;
    const t = setTimeout(() => {
      setHeard(true);
      const read = new Promise((r) => setTimeout(r, 1400 + whisper.length * 45));
      Promise.all([speak(whisper, { whisper: true }), read]).then(() => { if (alive) finish(); });
    }, 500);
    return () => { alive = false; clearTimeout(t); };
  }, [locked, whisper]);

  const pct = ((f - MIN) / (MAX - MIN)) * 100;
  const strength = Math.max(0, 1 - off / 8);
  return (
    <section className={`tuner ${locked ? 'is-locked' : ''}`} role="dialog" aria-modal="true" aria-labelledby="tuner-title">
      <div className="tuner__inner">
        <h2 id="tuner-title" className="tuner__title">Find his frequency</h2>
        <p className="tuner__how">He is somewhere in the static. Look for the worn mark, then drag the dial{window.matchMedia('(pointer: coarse)').matches ? '' : ' or use the arrow keys'}.</p>
        <div className="tuner__face">
          <p className="tuner__freq" aria-hidden="true">{(f / 10).toFixed(1)}</p>
          <div className="tuner__scale" aria-hidden="true">
            {Array.from({ length: (MAX - MIN) / 2 + 1 }, (_, i) => MIN + i * 2).map((v) => (
              <span key={v} className={v % 10 === 0 ? 'is-major' : ''} style={{ left: `${((v - MIN) / (MAX - MIN)) * 100}%` }}>{v % 10 === 0 ? v / 10 : ''}</span>
            ))}
            <span className="tuner__worn" style={{ left: `${((STATION - MIN) / (MAX - MIN)) * 100}%` }} />
            <span className="tuner__needle" style={{ left: `${pct}%` }} />
          </div>
          <input
            ref={input}
            className="tuner__dial"
            type="range"
            min={MIN}
            max={MAX}
            step={1}
            value={f}
            disabled={locked}
            onChange={(e) => setF(Number(e.target.value))}
            aria-label="Radio frequency"
            aria-valuetext={`${(f / 10).toFixed(1)}${off === 0 ? ', the porter’s station' : ''}`}
          />
          <p className="tuner__signal" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className={i < Math.round(strength * 8) ? 'is-on' : ''} />)}
          </p>
        </div>
        <p className="tuner__status" role="status">{locked ? `${(STATION / 10).toFixed(1)}. Someone is breathing.` : off <= 2 ? 'Almost. A voice under the static…' : ''}</p>
        {heard && <p className="tuner__whisper">“{whisper}”</p>}
        <button type="button" className="btn" ref={go} onClick={finish}>{locked ? 'Continue' : 'Skip tuning'}</button>
      </div>
    </section>
  );
}
