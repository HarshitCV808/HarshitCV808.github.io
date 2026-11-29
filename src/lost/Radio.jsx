import { useEffect, useState } from 'react';
import { PORTER } from './script';
import { sfx, speak } from './sound';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The porter's radio: plays a batch of lines one after another, each typed out like a
// voice coming through static. Screen readers get each whole line once, politely.
export default function Radio({ batch, open = true, onToggle }) {
  const [queue, setQueue] = useState([]);
  const [now, setNow] = useState({ text: '', n: 0 }); // n: so the same line twice still plays twice
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState('');
  const line = now.text;

  // New lines wait their turn: nothing the porter says is ever cut off by the next thing.
  useEffect(() => { if (batch.lines.length) setQueue((q) => (batch.cut ? batch.lines : [...q, ...batch.lines].slice(-4))); }, [batch]);
  useEffect(() => {
    if (busy || !queue.length) return;
    setNow((p) => ({ text: queue[0], n: p.n + 1 }));
    setQueue((q) => q.slice(1));
    setBusy(true);
  }, [busy, queue]);

  useEffect(() => {
    if (!line) return undefined;
    let alive = true;
    const timers = [];
    sfx.radio();
    if (reduced()) setTyped(line);
    else {
      setTyped('');
      [...line].forEach((_, i) => timers.push(setTimeout(() => setTyped(line.slice(0, i + 1)), 18 + i * 26)));
    }
    // The next line comes once this one is read and spoken, whichever takes longer.
    const read = new Promise((r) => timers.push(setTimeout(r, 1500 + line.length * 50)));
    Promise.all([speak(line), read]).then(() => { if (alive) setBusy(false); });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [now, line]);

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
