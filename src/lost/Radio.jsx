import { useEffect, useRef, useState } from 'react';
import { PORTER } from './script';
import { sfx, speak } from './sound';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The porter's radio: plays a batch of lines one after another, each typed out like a
// voice coming through static. Screen readers get each whole line once, politely.
export default function Radio({ batch, open = true, onToggle }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const timers = useRef([]);
  const line = batch.lines[index] || '';

  useEffect(() => { setIndex(0); }, [batch]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!line) return undefined;
    let alive = true;
    sfx.radio();
    if (reduced()) setTyped(line);
    else {
      setTyped('');
      [...line].forEach((_, i) => timers.current.push(setTimeout(() => setTyped(line.slice(0, i + 1)), 18 + i * 26)));
    }
    // The next line comes once this one is read and spoken, whichever takes longer.
    const read = new Promise((r) => timers.current.push(setTimeout(r, 1500 + line.length * 50)));
    Promise.all([speak(line), read]).then(() => { if (alive && index < batch.lines.length - 1) setIndex((n) => n + 1); });
    return () => { alive = false; timers.current.forEach(clearTimeout); };
  }, [line, index, batch]);

  if (!line) return null;
  return (
    <section className={`radio ${open ? '' : 'is-mini'}`} aria-label="Radio">
      <div className="radio__head">
        <p className="radio__who"><span className="radio__rec" aria-hidden="true" />{PORTER}</p>
        {onToggle && (
          <button type="button" className="btn tool radio__toggle" aria-expanded={open} onClick={onToggle}>
            {open ? 'Hide' : 'Show'}<span className="sr-only"> the radio</span>
          </button>
        )}
      </div>
      {open && <p className="radio__line" aria-hidden="true">{typed}<span className="radio__caret" /></p>}
      <p className="sr-only" aria-live="polite">{line}</p>
    </section>
  );
}
