import { useEffect, useRef, useState } from 'react';
import { PORTER } from './script';
import { sfx, speak } from './sound';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The porter's radio: plays a batch of lines one after another, each typed out like a
// voice coming through static. Screen readers get each whole line once, politely.
export default function Radio({ batch }) {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState('');
  const timers = useRef([]);
  const line = batch.lines[index] || '';

  useEffect(() => { setIndex(0); }, [batch]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!line) return;
    sfx.radio();
    speak(line);
    if (reduced()) setTyped(line);
    else {
      setTyped('');
      [...line].forEach((_, i) => timers.current.push(setTimeout(() => setTyped(line.slice(0, i + 1)), 18 + i * 26)));
    }
    if (index < batch.lines.length - 1) {
      timers.current.push(setTimeout(() => setIndex((n) => n + 1), 1800 + line.length * 60)); // long enough for the spoken voice
    }
    return () => timers.current.forEach(clearTimeout);
  }, [line, index, batch]);

  if (!line) return null;
  return (
    <section className="radio" aria-label="Radio">
      <p className="radio__who"><span className="radio__rec" aria-hidden="true" />{PORTER}</p>
      <p className="radio__line" aria-hidden="true">{typed}<span className="radio__caret" /></p>
      <p className="sr-only" aria-live="polite">{line}</p>
    </section>
  );
}
