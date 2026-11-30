import { useEffect, useRef, useState } from 'react';
import { sfx, setStatic } from './sound';

// Tune in: before the porter can speak you have to find his station. Drag the dial (or use
// the arrow keys) through the static until the needle sits on 40.4, worn smooth from use.
const MIN = 380;
const MAX = 420;
const STATION = 404;

export default function Tuner({ onDone }) {
  const [f, setF] = useState(() => (Math.random() < 0.5 ? 384 + Math.floor(Math.random() * 8) : 410 + Math.floor(Math.random() * 8)));
  const [locked, setLocked] = useState(false);
  const input = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  const off = Math.abs(f - STATION);

  useEffect(() => { input.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { setStatic(locked ? 0 : Math.min(1, 0.25 + off / 10)); }, [off, locked]);
  useEffect(() => () => setStatic(0), []);
  useEffect(() => {
    if (off !== 0 || locked) return undefined;
    const t = setTimeout(() => { setLocked(true); sfx.radio(); }, 600);
    return () => clearTimeout(t);
  }, [off, locked]);
  useEffect(() => {
    if (!locked) return undefined;
    const t = setTimeout(() => done.current(), 900);
    return () => clearTimeout(t);
  }, [locked]);

  const pct = ((f - MIN) / (MAX - MIN)) * 100;
  const strength = Math.max(0, 1 - off / 8);
  return (
    <section className={`tuner ${locked ? 'is-locked' : ''}`} role="dialog" aria-modal="true" aria-labelledby="tuner-title">
      <div className="tuner__inner">
        <h2 id="tuner-title" className="tuner__title">Tune in to 40.4</h2>
        <p className="tuner__how">Somewhere in the static, the night porter is still on air. Drag the dial, or use the arrow keys.</p>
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
        <p className="tuner__status" role="status">{locked ? 'Signal found. 40.4.' : off <= 2 ? 'Almost. A voice under the static…' : ''}</p>
        <button type="button" className="btn" disabled={locked} onClick={() => { setStatic(0); done.current(); }}>Skip tuning</button>
      </div>
    </section>
  );
}
