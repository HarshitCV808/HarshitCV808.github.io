import { useEffect, useRef, useState } from 'react';
import { PORTER, lineText, lineSay } from './script';
import { sfx, speak, hush, idle } from './sound';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// A full-screen card between chapters: where you are, and the porter's monologue typed
// large, line by line (spoken too, if sound is on). Continue, Enter or Space moves on.
export default function ChapterCard({ n, title, place, lines, onDone }) {
  const [shown, setShown] = useState(0); // lines fully typed
  const [ready, setReady] = useState(false); // waits for the radio's last line to finish
  useEffect(() => { let alive = true; idle().then(() => alive && setReady(true)); return () => { alive = false; }; }, []);
  const [typed, setTyped] = useState('');
  const go = useRef(null);
  const done = shown >= lines.length;

  useEffect(() => {
    if (done) { go.current?.focus({ preventScroll: true }); return undefined; }
    if (!ready) return undefined;
    const line = lineText(lines[shown]);
    let alive = true;
    sfx.radio();
    const timers = reduced() ? [] : [...line].map((_, i) => setTimeout(() => setTyped(line.slice(0, i + 1)), 20 + i * 24));
    if (reduced()) setTyped(line);
    const read = new Promise((r) => timers.push(setTimeout(r, 900 + line.length * 58)));
    Promise.all([speak(lineSay(lines[shown])), read]).then(() => { if (alive) { setShown((k) => k + 1); setTyped(''); } });
    return () => { alive = false; timers.forEach(clearTimeout); };
  }, [shown, lines, done, ready]);

  const finish = () => { hush(); onDone(); };
  useEffect(() => {
    const key = (e) => {
      if (e.repeat || (e.target.closest?.('a, button, input, select, textarea, summary') && e.target !== go.current)) return; // Exit, Sound: let them work
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  return (
    <section className="chapter" role="dialog" aria-modal="true" aria-labelledby="chapter-title">
      <div className="chapter__inner">
        <h2 id="chapter-title" className="chapter__title"><span className="chapter__n">{n}/3</span> {title}</h2>
        <p className="chapter__place">{place}</p>
        <div className="chapter__radio">
          <p className="chapter__who"><span className="radio__rec" aria-hidden="true" />{PORTER}</p>
          {lines.slice(0, shown).map((l) => <p key={lineText(l)} className="chapter__line">{lineText(l)}</p>)}
          {!done && <p className="chapter__line" aria-hidden="true">{typed}<span className="radio__caret" /></p>}
          <p className="sr-only" aria-live="polite">{lines.slice(0, shown).map(lineText).join(' ')}</p>
        </div>
        <button type="button" ref={go} className={`btn ${done ? 'btn--go' : ''}`} onClick={finish}>
          {done ? (n === 3 ? 'Walk to the desk' : n === 2 ? 'Go down the stairs' : 'Turn on your torch') : 'Skip'}
        </button>
      </div>
    </section>
  );
}
