import { useEffect, useMemo, useState } from 'react';
import Day from '../shared/Day';
import Corridor3D from './Corridor3D';
import MusicToggle from './MusicToggle';
import { listNotes, sentence } from '../shared/registerStore';
import '../shared/ledger.css';
import './home.css';

// Addresses that don't exist, for getting lost on purpose: shallow, nested, and a typo.
const LOST = ['/ghost', '/deep/lost/page', '/where/did/i/park', '/regsiter', '/the-third-door'];

function readWake() {
  const params = new URLSearchParams(location.search);
  const woke = params.get('woke') === '1';
  let address = '';
  let visits = 0;
  let ending = 'take';
  let relics = 0;
  let endings = [];
  let best = 0;
  let dates = {};
  try {
    address = sessionStorage.getItem('room404-woke') || '';
    sessionStorage.removeItem('room404-woke');
    visits = Number(localStorage.getItem('room404-visits')) || 0;
    ending = localStorage.getItem('room404-ending') || 'take';
    relics = Number(localStorage.getItem('room404-relics')) || 0;
    best = Number(localStorage.getItem('room404-best')) || 0;
    const e = JSON.parse(localStorage.getItem('room404-endings') || '[]');
    endings = Array.isArray(e) ? e : [];
    const d = JSON.parse(localStorage.getItem('room404-ending-dates') || '{}');
    dates = d && typeof d === 'object' ? d : {};
  } catch { /* storage blocked: the page works without it */ }
  if (woke) history.replaceState(null, '', '/'); // keep the address bar clean
  return { woke, address: woke ? address : '', visits, ending, relics, endings, best, dates };
}

// The three ways out of Room 404. Locked ones say how to find them.
const ENDINGS = [
  { id: 'woke', name: 'Good morning', how: 'Ring the reception bell, then walk through the gate.', done: 'You walked through the gate and woke up.' },
  { id: 'stayed', name: 'On air', how: 'Ring the reception bell, then stay behind the desk.', done: 'You stayed on the radio, 40.4.' },
  { id: 'confession', name: 'The confession', how: 'Find all three things the hotel left behind (they glint), then ring the bell.', done: 'You heard who the porter really is.' },
];

// The headline tunes in letter by letter like the radio, over the space of its final text
// (so nothing around it moves). Reduced motion gets it at once.
function Tuned({ text, delay = 0 }) {
  const [shown, setShown] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text : text.replace(/\S/g, '·')));
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const glyphs = 'abcdefghijklmnopqrstuvwxyz';
    let frame = -Math.round(delay / 40);
    const id = setInterval(() => {
      frame++;
      setShown([...text].map((c, i) => (c === ' ' || frame > 4 + i * 0.9 ? c : glyphs[Math.floor(Math.random() * 26)])).join(''));
      if (frame > 4 + text.length * 0.9) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [text, delay]);
  return (
    <h1 className="tuned" aria-label={text}>
      <span className="tuned__space" aria-hidden="true">{text}</span>
      <span className="tuned__live" aria-hidden="true">{shown}</span>
    </h1>
  );
}

export default function Home() {
  const { woke, address, visits, ending, relics, endings, best, dates } = useMemo(readWake, []);
  const getLost = () => location.assign(LOST[Math.floor(Math.random() * LOST.length)]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    listNotes(12).then((r) => setNotes(r.notes)).catch(() => {});
  }, []);

  const stayed = woke && ending === 'stay';
  const title = stayed ? 'Good evening, porter.' : woke ? 'Good morning. You were dreaming.' : 'Every missing page on this site is the same dream.';
  // The epilogue depends on how the dream ended and what you found down there.
  const epilogue = !woke ? '' : stayed
    ? (relics === 3 ? 'You know whose logbook you are writing in now. He checked out the night you stayed.' : 'Somewhere below, a guest who checked in at 23:47 has finally checked out. Nobody told you his name.')
    : (relics === 3 ? 'The radio on your nightstand is only static now. You read his logbook: a guest who checked in at 23:47 has finally checked out.'
      : relics > 0 ? `The radio on your nightstand is only static now. You kept ${relics} of the 3 things the hotel left behind; the rest are still down there.`
        : 'The radio on your nightstand is only static now. The hotel left 3 things behind for you. You did not stop to look.');

  return (
    <Day here="/">
      {woke && <div className="lids" aria-hidden="true" />}
      <section className={`morning ${woke ? 'morning--woke' : ''}`}>
        {/* The fourth floor in 3D. Room 404 is at the end, ajar. */}
        <Corridor3D woke={woke} />
        <MusicToggle />
        <div className="morning__text">
          <Tuned text={title} delay={woke ? 1100 : 150} />
          {stayed ? (
            <p className="morning__lead">You stayed on in Room 404{address ? <>, the night you looked for <strong>{address}</strong></> : ''}. Every missing page on this site now crackles on your radio, 40.4.</p>
          ) : woke && address ? (
            <p className="morning__lead">You were looking for <strong>{address}</strong>. It still doesn’t exist, but the gate opened and you found your way out.</p>
          ) : (
            <p className="morning__lead">Type an address that doesn’t exist and you wake up in a pitch-black hotel with a torch, a night porter on the radio, and something at the far end that only moves when your light is off it.</p>
          )}
          {epilogue && <p className="morning__epilogue">{epilogue}</p>}
          <p className="morning__fact">It’s still a real 404: the browser gets status 404 Not Found, and the way home stays on screen the whole time.</p>
          <div className="morning__actions">
            <button type="button" className="btn btn--solid" onClick={getLost}>Get lost on purpose</button>
            <a className="btn" href="/register/">Read the guest register</a>
          </div>
          {visits > 0 && !woke && <p className="morning__key">You have been to Room 404 {visits === 1 ? 'once' : `${visits} times`}. It remembers.</p>}
          {best > 0 && <p className="morning__key">Fastest checkout: {Math.floor(best / 60)}:{String(best % 60).padStart(2, '0')}.</p>}
        </div>
      </section>

      {/* The hotel's guest book, open on the desk: the newest notes guests left for the next one. */}
      <section className="ledger" aria-labelledby="ledger-title">
        <div className="ledger__book">
          <div className="ledger__page ledger__page--left">
            <h2 id="ledger-title">The guest book</h2>
            <p>Every guest who finds the way out can leave one line for the next one who gets lost. These are the newest.</p>
            <a className="btn btn--solid" href="/register/">Sign the guest book</a>
          </div>
          <div className="ledger__page ledger__page--right">
            {notes.length ? (
              <table className="ledger__table">
                <thead><tr><th scope="col">Date</th><th scope="col">Room</th><th scope="col">Remarks</th></tr></thead>
                <tbody>
                  {notes.slice(0, 6).map((n) => (
                    <tr key={n.id}>
                      <td>{n.created_at ? new Date(n.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}</td>
                      <td>{n.room}</td>
                      <td>{sentence(n)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="ledger__empty">No one has signed it yet tonight.</p>}
          </div>
          <span className="ledger__ribbon" aria-hidden="true" />
        </div>
      </section>

      <section className="endings" aria-labelledby="endings-title">
        <h2 id="endings-title">Endings found: {ENDINGS.filter((e) => endings.includes(e.id)).length} of 3</h2>
        <ul>
          {ENDINGS.map((e) => {
            const got = endings.includes(e.id);
            return (
              <li key={e.id} className={got ? 'is-found' : ''}>
                {got
                  ? <span className="endings__stamp" aria-hidden="true">Found{dates[e.id] ? ` ${new Date(dates[e.id]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}` : ''}</span>
                  : <svg className="endings__lock" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>}
                <h3>{got ? e.name : 'Locked'}</h3>
                <p>{got ? e.done : e.how}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">How it plays</h2>
        <ol>
          <li>
            <img className="steps__still" src="/img/corridor.webp" alt="The dark fourth-floor corridor" loading="lazy" width="1600" height="1067" />
            <h3>Lights out</h3><p>Your cursor, or your finger, is the only light. Find the letters of the address you typed, hidden in the dark, while he walks toward you whenever your light is off him.</p>
          </li>
          <li>
            <img className="steps__still" src="/img/stairwell.webp" alt="The service stairwell going down" loading="lazy" width="1600" height="1065" />
            <h3>Low battery</h3><p>Your torch is dying. Find the three spare batteries that blink green on the stairs before the light goes out.</p>
          </li>
          <li>
            <img className="steps__still" src="/img/lobby.webp" alt="The hotel lobby and its front desk" loading="lazy" width="1600" height="1065" />
            <h3>Checkout</h3><p>Run the maze of dark halls with him hunting you, then ring the bell on the front desk. The gate opens onto morning, and you choose how to leave.</p>
          </li>
        </ol>
        <div className="steps__try">
          <h3>Addresses to get lost at</h3>
          <ul>
            {LOST.slice(0, 4).map((p) => <li key={p}><a href={p}>{p}</a></li>)}
          </ul>
          <p>The last one is a typo on purpose: the corridor tells you the page you meant.</p>
        </div>
      </section>
    </Day>
  );
}
